[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/homolog-postgres.ps1"
Assert-AmbienteHomolog
Assert-ListenerHomolog
Assert-AclHomolog
$listeners = @(Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18080,18082,55480,55482,55484)
if ($listeners.Count -ne 2 -or 18082 -notin $listeners.LocalPort -or 55482 -notin $listeners.LocalPort -or
    ($listeners | Where-Object LocalAddress -ne '127.0.0.1')) {
    throw 'Inicie somente a homologacao local para a verificacao.'
}
$ctl = Get-FerramentaPostgres18 'pg_ctl'
$estado = & $ctl -D $diretorioHomolog status
$pidPg = ($listeners | Where-Object LocalPort -eq 55482).OwningProcess
if ($LASTEXITCODE -or ($estado -join ' ') -notmatch "\b$pidPg\b") { throw 'Listener do cluster divergente.' }
$funnel = & (Join-Path $env:ProgramFiles 'Tailscale/tailscale.exe') funnel status
if ($LASTEXITCODE -or ($funnel -join '').Trim() -ne 'No serve config') { throw 'Feche o Funnel.' }

$relatorio = Get-Content -LiteralPath "$PSScriptRoot/../target/LEX-14C-38fd4038-f22.json" -Raw | ConvertFrom-Json
$empresas = @($relatorio.integrity | Group-Object company | ForEach-Object { $_.Group[-1] })
$confirmacoes = @($empresas | ForEach-Object confirmations)
if ($relatorio.outcome -ne 'passou' -or $empresas.Count -ne 11 -or $confirmacoes.Count -ne 64) {
    throw 'Referencia contábil do ensaio divergente.'
}
$ids = @($empresas | ForEach-Object { "'$([guid]$_.company)'::uuid" }) -join ','
$lancamentos = @($confirmacoes | ForEach-Object { "'$([guid]$_.id)'::uuid" }) -join ','
$esperadas = @($empresas | ForEach-Object {
    $empresa = [guid]$_.company
    $_.confirmations | ForEach-Object { "$empresa|$([guid]$_.id)|$($_.numero)|CONFIRMADO|2|$($_.cents)|$($_.cents)|$($_.historico)" }
}) | Sort-Object
$psql = Get-FerramentaPostgres18 'psql'
$senha = Read-Host "Senha de $usuarioHomolog" -AsSecureString
try {
    if (-not $senha.Length) { throw 'Senha vazia.' }
    $env:PGPASSWORD = [pscredential]::new($usuarioHomolog, $senha).GetNetworkCredential().Password
    Assert-IdentidadeHomolog $psql
    $resultado = & $psql @argumentosPgHomolog -w -qAt -d $bancoHomolog -U $usuarioHomolog -c @"
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT l.empresa_id,l.id,l.numero,l.status,count(p.id),
       coalesce(sum(p.valor*100) FILTER (WHERE p.tipo='DEBITO'),0)::bigint,
       coalesce(sum(p.valor*100) FILTER (WHERE p.tipo='CREDITO'),0)::bigint,l.historico
FROM public.lancamento_contabil l
LEFT JOIN public.partida_contabil p ON p.lancamento_id=l.id
WHERE l.empresa_id IN ($ids)
GROUP BY l.empresa_id,l.id,l.numero,l.status,l.historico;
SELECT 'AUDITORIA', count(*), count(DISTINCT entidade_id)
FROM public.auditoria_evento WHERE entidade_id IN ($lancamentos) AND acao='CONFIRMAR_LANCAMENTO_MANUAL';
SELECT 'FLYWAY', count(*), bool_and(success), max(version::int) FROM public.flyway_schema_history;
COMMIT;
"@
    if ($LASTEXITCODE) { throw 'Consulta de persistencia falhou.' }
    $linhas = @($resultado | Where-Object { $_ -notmatch '^(AUDITORIA|FLYWAY)\|' } | Sort-Object)
    if (@($resultado | Where-Object {$_ -ceq 'AUDITORIA|64|64'}).Count -ne 1 -or
        @($resultado | Where-Object {$_ -ceq 'FLYWAY|15|t|15'}).Count -ne 1 -or
        (Compare-Object $esperadas $linhas)) {
        throw 'Registros, auditoria ou Flyway divergentes da referencia anterior ao encerramento.'
    }
    [pscustomobject]@{
        status = 'aprovado'; banco = $bancoHomolog; pidPostgres = $pidPg
        data = (Get-Date).ToString('o'); empresas = 11; lancamentos = 64
        centavosPorLado = 64335; eventosConfirmacao = 64; flyway = 15
    } | ConvertTo-Json | Set-Content -LiteralPath "$PSScriptRoot/../target/persistencia-14c.json" -Encoding UTF8
    'Persistencia SQL: V15, 11 empresas, 64 lancamentos, R$ 643,35 por lado e 64 eventos conferidos.'
} finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    $senha.Dispose()
}
