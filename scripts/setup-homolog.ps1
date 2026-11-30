[CmdletBinding()]
param([switch]$Start)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/homolog-postgres.ps1"
Assert-AmbienteHomolog
$pgCtl = Get-FerramentaPostgres18 'pg_ctl'

if ($Start) {
    Assert-AclHomolog
    if ((Get-Content -LiteralPath (Join-Path $diretorioHomolog 'PG_VERSION')) -ne '18') {
        throw 'O diretorio indicado nao contem o cluster PostgreSQL 18.'
    }
    & $pgCtl -D $diretorioHomolog status | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Assert-ListenerHomolog
        'Cluster de homologacao ja iniciado. Execute start-homolog.ps1.'
        return
    }
    if ($LASTEXITCODE -ne 3) { throw 'Estado do cluster inesperado. Inspecione antes de iniciar.' }
} else {
    if (Test-Path -LiteralPath $diretorioHomolog) {
        throw 'Diretorio existente preservado. Use -Start se estiver provisionado; revise o roteiro se a primeira execucao foi interrompida.'
    }
    $initdb = Get-FerramentaPostgres18 'initdb'
    $psql = Get-FerramentaPostgres18 'psql'
}

if (Get-NetTCPConnection -State Listen | Where-Object LocalPort -in $portaPgHomolog,$portaWebHomolog) {
    throw 'As portas 55482 e 18082 devem estar livres.'
}

if (-not $Start) {
    $operador = [Security.Principal.WindowsIdentity]::GetCurrent().User
    $acl = [Security.AccessControl.DirectorySecurity]::new()
    $acl.SetAccessRuleProtection($true, $false)
    $acl.SetOwner($operador)
    foreach ($sid in @($operador, [Security.Principal.SecurityIdentifier]::new('S-1-5-18'),
            [Security.Principal.SecurityIdentifier]::new('S-1-5-32-544'))) {
        $regra = [Security.AccessControl.FileSystemAccessRule]::new(
            $sid, 'FullControl', 'ContainerInherit,ObjectInherit', 'None', 'Allow')
        $acl.AddAccessRule($regra)
    }
    New-Item -ItemType Directory -Path $diretorioHomolog | Out-Null
    Set-Acl -LiteralPath $diretorioHomolog -AclObject $acl
    Assert-AclHomolog
    'Defina uma senha exclusiva para o administrador de homologacao.'
    & $initdb -D $diretorioHomolog -U $adminHomolog -A scram-sha-256 -W -E UTF8
    if ($LASTEXITCODE -ne 0) { throw 'initdb falhou. Os arquivos existentes foram preservados.' }
}

& $pgCtl -D $diretorioHomolog -l (Join-Path $diretorioHomolog 'server.log') `
    -o "-h $hostHomolog -p $portaPgHomolog -c cluster_name=$nomeClusterHomolog" -w start
if ($LASTEXITCODE -ne 0) { throw 'pg_ctl falhou. Verifique o log do cluster de homologacao.' }
Assert-ListenerHomolog

if (-not $Start) {
    $verificacao = @'
DO $$
BEGIN
  IF current_database() <> 'postgres' OR session_user <> 'lex_homolog_admin'
      OR current_setting('cluster_name') <> 'lex_homolog_14b'
      OR current_setting('listen_addresses') <> '127.0.0.1'
      OR inet_server_addr() <> '127.0.0.1'::inet OR inet_server_port() <> 55482
      OR EXISTS (SELECT FROM pg_database WHERE datname IN ('lex_homolog', 'lex_prod', 'lex_dev', 'lex_test'))
      OR EXISTS (SELECT FROM pg_roles WHERE rolname = 'lex_homolog_app') THEN
    RAISE EXCEPTION 'Identidade ou estado inicial da homologacao divergente';
  END IF;
END
$$;
'@
    'Digite a senha do administrador e, quando solicitado, defina outra senha para lex_homolog_app.'
    & $psql @argumentosPgHomolog -W -d postgres -U $adminHomolog `
        -c $verificacao `
        -c 'CREATE ROLE lex_homolog_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS' `
        -c '\password lex_homolog_app' `
        -c 'CREATE DATABASE lex_homolog OWNER lex_homolog_app' `
        -c 'REVOKE CONNECT ON DATABASE postgres, template1 FROM PUBLIC' `
        -c 'REVOKE ALL ON DATABASE lex_homolog FROM PUBLIC'
    if ($LASTEXITCODE -ne 0) { throw 'Provisionamento incompleto. Consulte o roteiro de recuperacao; os dados foram preservados.' }
}
'Cluster em 127.0.0.1:55482. Execute start-homolog.ps1 para iniciar o LEX.'
