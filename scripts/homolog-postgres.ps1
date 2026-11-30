# Reutiliza apenas a localizacao e a verificacao de versao das ferramentas.
. "$PSScriptRoot/prod-postgres.ps1"

$diretorioHomolog = Join-Path $env:LOCALAPPDATA 'LEX\postgres-homolog'
$hostHomolog = '127.0.0.1'
$portaPgHomolog = 55482
$portaWebHomolog = 18082
$nomeClusterHomolog = 'lex_homolog_14b'
$bancoHomolog = 'lex_homolog'
$adminHomolog = 'lex_homolog_admin'
$usuarioHomolog = 'lex_homolog_app'
$argumentosPgHomolog = @('-X', '-h', $hostHomolog, '-p', "$portaPgHomolog", '-v', 'ON_ERROR_STOP=1')

function Assert-AmbienteHomolog {
    if (Get-ChildItem Env: | Where-Object Name -Match '^PG') {
        throw 'Abra um PowerShell sem variaveis PG preconfiguradas.'
    }
}

function Assert-AclHomolog {
    $diretorio = Get-Item -LiteralPath $diretorioHomolog -Force
    for ($pasta = $diretorio; $null -ne $pasta; $pasta = $pasta.Parent) {
        if ($pasta.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw 'O caminho do cluster de homologacao contem redirecionamento.'
        }
    }
    $operador = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    $permitidos = @($operador, 'S-1-5-18', 'S-1-5-32-544')
    $acl = Get-Acl -LiteralPath $diretorio.FullName
    $regras = $acl.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier])
    if ($acl.GetOwner([Security.Principal.SecurityIdentifier]).Value -notin $permitidos -or
        ($regras | Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -notin $permitidos })) {
        throw 'Restrinja a ACL do cluster ao operador, SYSTEM e Administradores.'
    }
}

function Assert-ListenerHomolog {
    $listeners = @(Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ $portaPgHomolog)
    if ($listeners.Count -ne 1 -or $listeners[0].LocalAddress -ne $hostHomolog) {
        throw 'Inicie o cluster dedicado em 127.0.0.1:55482 com setup-homolog.ps1 -Start.'
    }
}

function Assert-IdentidadeHomolog([string]$psql) {
    $sql = @'
SELECT current_database(), current_user, session_user, host(inet_server_addr()), inet_server_port(),
       current_setting('cluster_name'), current_setting('listen_addresses'),
       current_setting('server_version_num')::integer / 10000, pg_get_userbyid(d.datdba),
       NOT r.rolsuper AND NOT r.rolcreatedb AND NOT r.rolcreaterole AND NOT r.rolreplication AND NOT r.rolbypassrls
       AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid),
       NOT EXISTS (SELECT FROM pg_database WHERE datname IN ('lex_prod', 'lex_dev', 'lex_test')),
       has_schema_privilege(current_user, 'public', 'USAGE') AND has_schema_privilege(current_user, 'public', 'CREATE')
FROM pg_database d JOIN pg_roles r ON r.rolname = current_user
WHERE d.datname = current_database();
'@
    $resultado = & $psql @argumentosPgHomolog -w -At -d $bancoHomolog -U $usuarioHomolog -c $sql
    if ($LASTEXITCODE -ne 0 -or $resultado -cne 'lex_homolog|lex_homolog_app|lex_homolog_app|127.0.0.1|55482|lex_homolog_14b|127.0.0.1|18|lex_homolog_app|t|t|t') {
        throw 'Identidade, privilegios ou isolamento da homologacao divergentes.'
    }
}
