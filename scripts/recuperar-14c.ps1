[CmdletBinding()]
param([Parameter(Mandatory)][string]$DumpRepresentativo)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/prod-postgres.ps1"

if (Get-ChildItem Env: | Where-Object Name -Match '^PG') { throw 'Use um terminal sem variaveis PG predefinidas.' }
$raiz = Join-Path $env:LOCALAPPDATA 'LEX'
$cluster = Join-Path $raiz 'postgres-restore-14c'
$inicial = Join-Path $raiz 'backups-prod/lex_prod_20261201_003336_1aad0fad3059441b9cbe0c48c9389685.dump'
$representativo = (Get-Item -LiteralPath $DumpRepresentativo).FullName
$esperado = Get-Content -LiteralPath "$PSScriptRoot/../target/LEX-14C-38fd4038-f22.json" -Raw | ConvertFrom-Json
$empresas = @($esperado.integrity | Group-Object company | ForEach-Object { $_.Group[-1] })
if ($esperado.outcome -cne 'passou' -or $empresas.Count -ne 11 -or
    @($empresas | ForEach-Object confirmations).Count -ne 64) {
    throw 'A referencia contábil da rodada aprovada nao foi localizada.'
}
if (Test-Path -LiteralPath $cluster) { throw 'Diretorio de recuperacao preexistente preservado.' }
if (Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18080,18082,55480,55482,55484) {
    throw 'Encerre a homologacao e confira as portas antes do provisionamento.'
}
for ($pasta = Get-Item -LiteralPath $raiz; $null -ne $pasta; $pasta = $pasta.Parent) {
    if ($pasta.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Caminho redirecionado.' }
}
if ((Get-FileHash -LiteralPath $inicial).Hash -cne '19DD7E90136EBA87D1EA917B6B6FB01A910B10A5F1BF62F7CFBEB008A35E971F') {
    throw 'Backup inicial com hash divergente.'
}
$restore = Get-FerramentaPostgres18 'pg_restore'
$initdb = Get-FerramentaPostgres18 'initdb'
$ctl = Get-FerramentaPostgres18 'pg_ctl'
$psql = Get-FerramentaPostgres18 'psql'
$indice = & $restore --list $representativo
if ($LASTEXITCODE -ne 0 -or -not ($indice -match '^;\s+dbname: lex_homolog\s*$')) {
    throw 'O dump representativo precisa ser um arquivo customizado de lex_homolog.'
}
$hashRepresentativo = (Get-FileHash -LiteralPath $representativo).Hash
"SHA-256 representativo: $hashRepresentativo"

$operador = [Security.Principal.WindowsIdentity]::GetCurrent().User
$acl = [Security.AccessControl.DirectorySecurity]::new()
$acl.SetAccessRuleProtection($true, $false)
$acl.SetOwner($operador)
foreach ($sid in @($operador, [Security.Principal.SecurityIdentifier]::new('S-1-5-18'),
        [Security.Principal.SecurityIdentifier]::new('S-1-5-32-544'))) {
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new(
        $sid, 'FullControl', 'ContainerInherit,ObjectInherit', 'None', 'Allow'))
}
New-Item -ItemType Directory -Path $cluster | Out-Null
Set-Acl -LiteralPath $cluster -AclObject $acl
$aclEfetiva = Get-Acl -LiteralPath $cluster
$permitidos = @($operador.Value, 'S-1-5-18', 'S-1-5-32-544')
if (($aclEfetiva.GetOwner([Security.Principal.SecurityIdentifier])).Value -ne $operador.Value -or
    ($aclEfetiva.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier]) |
        Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -notin $permitidos })) {
    throw 'ACL do cluster divergente.'
}

'Defina uma senha nova para lex_restore_admin.'
& $initdb -D $cluster -U lex_restore_admin -A scram-sha-256 -W -E UTF8
if ($LASTEXITCODE) { throw 'initdb falhou. Preserve o diretorio.' }
& $ctl -D $cluster -l "$cluster/server.log" -o '-h 127.0.0.1 -p 55484 -c cluster_name=lex_restore_14c' -w start
if ($LASTEXITCODE) { throw 'pg_ctl falhou. Preserve o diretorio.' }
$listener = @(Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ 55484)
$status = & $ctl -D $cluster status
if ($LASTEXITCODE -or $listener.Count -ne 1 -or $listener[0].LocalAddress -ne '127.0.0.1' -or
    ($status -join ' ') -notmatch "\b$($listener[0].OwningProcess)\b") { throw 'Listener divergente.' }

$destino = @('-h', '127.0.0.1', '-p', '55484', '-w')
function Invoke-RestoreSql([string]$banco, [string]$sql, [string]$usuario = 'lex_restore_admin') {
    $saida = & $psql @destino -X -At -v ON_ERROR_STOP=1 -d $banco -U $usuario -c $sql
    if ($LASTEXITCODE) { throw "Falha SQL em $banco." }
    $saida
}

function Assert-RestoreDatabase([string]$banco) {
    $identity = Invoke-RestoreSql $banco "SELECT current_database(), session_user, host(inet_server_addr()), inet_server_port(), current_setting('cluster_name'), current_setting('listen_addresses'), current_setting('data_directory'), current_setting('server_version_num')::int / 10000"
    if ($identity.Replace('\','/') -ne "$banco|lex_restore_admin|127.0.0.1|55484|lex_restore_14c|127.0.0.1|$($cluster.Replace('\','/'))|18") {
        throw 'Identidade do banco de recuperacao divergente.'
    }
}

$senha = Read-Host 'Redigite a senha de lex_restore_admin' -AsSecureString
$resultados = @()
try {
    if (-not $senha.Length) { throw 'Senha vazia.' }
    $env:PGPASSWORD = [pscredential]::new('lex_restore_admin', $senha).GetNetworkCredential().Password
    Assert-RestoreDatabase 'postgres'
    $livre = Invoke-RestoreSql 'postgres' "SELECT NOT EXISTS(SELECT FROM pg_database WHERE datname IN ('lex_prod','lex_homolog','lex_dev','lex_test','lex_restore_inicial_14c','lex_restore_representativa_14c'))"
    if ($livre -cne 't') { throw 'Bancos preexistentes preservados.' }
    $arquivos = [ordered]@{lex_restore_inicial_14c = $inicial; lex_restore_representativa_14c = $representativo}
    foreach ($banco in $arquivos.Keys) {
        Invoke-RestoreSql 'postgres' "CREATE DATABASE $banco TEMPLATE template0" | Out-Null
        Assert-RestoreDatabase $banco
        if ((Invoke-RestoreSql $banco "SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public'") -ne '0') {
            throw 'O destino precisa estar vazio.'
        }
        $marco = Get-Date
        if ($banco -eq 'lex_restore_representativa_14c' -and
            (Get-FileHash -LiteralPath $arquivos[$banco]).Hash -cne $hashRepresentativo) {
            throw 'O dump representativo mudou durante a preparacao.'
        }
        & $restore @destino -U lex_restore_admin -d $banco --exit-on-error --no-owner --no-privileges $arquivos[$banco]
        if ($LASTEXITCODE) { throw "Restauracao incompleta em $banco. Preserve para diagnostico." }
        $duracao = ((Get-Date) - $marco).TotalSeconds
        $controle = Invoke-RestoreSql $banco "SELECT (SELECT count(*)=15 AND bool_and(success) AND max(version::int)=15 FROM public.flyway_schema_history), (SELECT count(*) FROM pg_constraint WHERE contype='f' AND connamespace='public'::regnamespace), (SELECT count(*) FROM pg_constraint WHERE contype='f' AND connamespace='public'::regnamespace AND NOT convalidated)"
        $partes = $controle -split '\|'
        if ($partes.Count -ne 3 -or $partes[0] -ne 't' -or [int]$partes[1] -lt 1 -or $partes[2] -ne '0') {
            throw "Versao Flyway ou FKs divergentes em $banco."
        }
        "$banco restaurado em $([math]::Round($duracao,2)) s. V15; FKs validadas: $($partes[1])."
        $contagens = Invoke-RestoreSql $banco 'SELECT (SELECT count(*) FROM public.lancamento_contabil), (SELECT count(*) FROM public.partida_contabil), (SELECT count(*) FROM public.auditoria_evento)'
        $resultados += [pscustomobject]@{
            banco = $banco
            segundos = [math]::Round($duracao, 2)
            flyway = 15
            fks = [int]$partes[1]
            lancamentosPartidasAuditoria = $contagens
        }
    }

    $banco = 'lex_restore_representativa_14c'
    $ids = @($empresas | ForEach-Object { "'$([guid]$_.company)'::uuid" }) -join ','
    $checagem = @"
SELECT l.empresa_id,l.id,l.numero,l.status, count(p.id),
       coalesce(sum(p.valor*100) FILTER (WHERE p.tipo='DEBITO'),0)::bigint,
       coalesce(sum(p.valor*100) FILTER (WHERE p.tipo='CREDITO'),0)::bigint
FROM public.lancamento_contabil l
LEFT JOIN public.partida_contabil p ON p.lancamento_id=l.id
WHERE l.empresa_id IN ($ids)
GROUP BY l.empresa_id,l.id,l.numero,l.status
ORDER BY l.empresa_id,l.id
"@
    $linhasEsperadas = @($empresas | ForEach-Object {
        $empresa = [guid]$_.company
        $_.confirmations | ForEach-Object { "$empresa|$([guid]$_.id)|$($_.numero)|CONFIRMADO|2|$($_.cents)|$($_.cents)" }
    }) | Sort-Object
    $obtidas = @(Invoke-RestoreSql $banco $checagem) | Sort-Object
    if (Compare-Object $linhasEsperadas $obtidas) { throw 'Valores ou identificadores restaurados divergentes.' }
    $idsLancamentos = @($empresas | ForEach-Object confirmations | ForEach-Object { "'$([guid]$_.id)'::uuid" }) -join ','
    $auditados = Invoke-RestoreSql $banco "SELECT count(*), count(DISTINCT entidade_id) FROM public.auditoria_evento WHERE entidade_id IN ($idsLancamentos) AND acao='CONFIRMAR_LANCAMENTO_MANUAL'"
    if ($auditados -cne '64|64') { throw 'Eventos de confirmacao restaurados divergentes.' }
    'Recuperacao representativa: 64 lancamentos e R$ 643,35 por lado conferidos em 11 empresas.'

    Invoke-RestoreSql 'postgres' 'CREATE ROLE lex_restore_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS' | Out-Null
    & $psql @destino -X -U lex_restore_admin -d postgres -v ON_ERROR_STOP=1 -c '\password lex_restore_app'
    if ($LASTEXITCODE) { throw 'Definicao da senha restrita falhou.' }
    Invoke-RestoreSql 'postgres' 'REVOKE CONNECT ON DATABASE postgres, template1, lex_restore_inicial_14c, lex_restore_representativa_14c FROM PUBLIC' | Out-Null
    Invoke-RestoreSql 'postgres' 'GRANT CONNECT ON DATABASE lex_restore_representativa_14c TO lex_restore_app' | Out-Null
    Invoke-RestoreSql $banco 'GRANT USAGE ON SCHEMA public TO lex_restore_app; GRANT SELECT ON ALL TABLES IN SCHEMA public TO lex_restore_app' | Out-Null
    Remove-Item Env:PGPASSWORD
    $senhaApp = Read-Host 'Redigite a senha de lex_restore_app para a leitura funcional' -AsSecureString
    try {
        if (-not $senhaApp.Length) { throw 'Senha vazia.' }
        $env:PGPASSWORD = [pscredential]::new('lex_restore_app', $senhaApp).GetNetworkCredential().Password
        $login = Invoke-RestoreSql $banco "SELECT current_database(), session_user, has_table_privilege(current_user, 'public.lancamento_contabil','SELECT'), has_table_privilege(current_user, 'public.lancamento_contabil','INSERT'), has_database_privilege(current_user,'lex_restore_inicial_14c','CONNECT')" 'lex_restore_app'
        if ($login -ne 'lex_restore_representativa_14c|lex_restore_app|t|f|f' -or
            (Compare-Object $linhasEsperadas (@(Invoke-RestoreSql $banco $checagem 'lex_restore_app') | Sort-Object))) {
            throw 'Acesso restrito ou leitura funcional divergente.'
        }
        'Acesso SQL restrito e leitura dos registros recuperados confirmados.'
        [pscustomobject]@{
            status = 'aprovado'
            bases = $resultados
            hashRepresentativo = $hashRepresentativo
            lancamentosVerificados = 64
            centavosPorLado = 64335
            eventosConfirmacao = 64
            leituraRestrita = $true
        } | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath "$PSScriptRoot/../target/recuperacao-14c.json" -Encoding UTF8
    } finally {
        $senhaApp.Dispose()
    }
} finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    $senha.Dispose()
}
'As bases e o cluster foram preservados. Encerre somente o cluster de recuperacao pelo pg_ctl -D indicado no roteiro.'
