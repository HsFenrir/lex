# Carregado pelos scripts operacionais. Nenhuma conexao e aberta ao carregar.
$destinoProd = @{
    Host = '127.0.0.1'
    Porta = 55480
    Banco = 'lex_prod'
    Usuario = 'lex_prod_app'
}
$argumentosPgProd = @('-h', $destinoProd.Host, '-p', "$($destinoProd.Porta)",
    '-d', $destinoProd.Banco, '-U', $destinoProd.Usuario, '-w')

function Get-FerramentaPostgres18([string]$nome) {
    $binario = Join-Path "$env:ProgramFiles\PostgreSQL\18\bin" "$nome.exe"
    if (-not (Test-Path -LiteralPath $binario -PathType Leaf)) {
        $binario = (Get-Command "$nome.exe" -CommandType Application | Select-Object -First 1).Source
    }
    $versao = & $binario --version
    if ($LASTEXITCODE -ne 0 -or $versao -notmatch '\(PostgreSQL\) 18(?:\.|$)') {
        throw "Use $nome do PostgreSQL 18."
    }
    $binario
}

function Assert-AmbientePostgresProd {
    if (Get-ChildItem Env: | Where-Object Name -Match '^PG') {
        throw 'Abra uma sessao PowerShell sem variaveis PG preconfiguradas.'
    }
    $listeners = @(Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ $destinoProd.Porta)
    if ($listeners.Count -ne 1 -or $listeners[0].LocalAddress -ne $destinoProd.Host) {
        throw 'O PostgreSQL de producao deve escutar apenas em 127.0.0.1:55480.'
    }
}

function Assert-IdentidadePostgresProd {
    $psql = Get-FerramentaPostgres18 'psql'
    $sql = @'
SELECT current_database(), current_user, session_user, host(inet_server_addr()), inet_server_port(),
       current_setting('cluster_name'), current_setting('listen_addresses'),
       current_setting('server_version_num')::integer / 10000,
       pg_get_userbyid(d.datdba),
       (NOT r.rolsuper AND NOT r.rolcreatedb AND NOT r.rolcreaterole
        AND NOT r.rolreplication AND NOT r.rolbypassrls
        AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid)),
       (NOT EXISTS (SELECT FROM pg_database WHERE datname IN ('lex_dev', 'lex_test'))
        AND NOT has_database_privilege(current_user, 'postgres', 'CONNECT')
        AND NOT has_database_privilege(current_user, 'template1', 'CONNECT')),
       (has_schema_privilege(current_user, 'public', 'USAGE')
        AND has_schema_privilege(current_user, 'public', 'CREATE'))
FROM pg_database d JOIN pg_roles r ON r.rolname = current_user
WHERE d.datname = current_database();
'@
    $identidade = & $psql @argumentosPgProd -X -At -v ON_ERROR_STOP=1 -c $sql
    if ($LASTEXITCODE -ne 0 -or @($identidade).Count -ne 1 -or
        $identidade -cne 'lex_prod|lex_prod_app|lex_prod_app|127.0.0.1|55480|lex_prod_14b|127.0.0.1|18|lex_prod_app|t|t|t') {
        throw 'Identidade, privilegios ou isolamento do PostgreSQL de producao divergentes.'
    }
}
