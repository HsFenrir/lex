[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/homolog-postgres.ps1"
Assert-AmbienteHomolog
$jar = Get-Item -LiteralPath (Join-Path $PSScriptRoot '../target/lex-0.0.1-SNAPSHOT.jar')
$java = (Get-Command java.exe -CommandType Application | Select-Object -First 1).Source
$versao = & $java --version
if ($LASTEXITCODE -ne 0 -or ($versao | Select-Object -First 1) -notmatch '^(java|openjdk) 21(?:\.|\s|$)') {
    throw 'Use Java 21.'
}
$padrao = '^((SPRING|SERVER|LEX|LOGGING)[_.].*|JAVA_TOOL_OPTIONS|JDK_JAVA_OPTIONS|_JAVA_OPTIONS|DB_(URL|USERNAME|PASSWORD))$'
$sobrescritas = @(Get-ChildItem Env: | Where-Object Name -Match $padrao)
if ($sobrescritas) { throw "Abra uma sessao sem estas variaveis: $($sobrescritas.Name -join ', ')." }
if (Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18080,$portaWebHomolog) {
    throw 'Encerre pelo terminal a instancia existente do LEX antes de abrir a homologacao.'
}
Assert-ListenerHomolog
Assert-AclHomolog
$psql = Get-FerramentaPostgres18 'psql'
$senha = Read-Host "Senha de $usuarioHomolog" -AsSecureString
try {
    if (-not $senha.Length) { throw 'Informe a senha de homologacao.' }
    $credencial = [pscredential]::new($usuarioHomolog, $senha)
    $env:PGPASSWORD = $credencial.GetNetworkCredential().Password
    try {
        Assert-IdentidadeHomolog $psql
    } finally {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    }
    $env:DB_URL = "jdbc:postgresql://${hostHomolog}:${portaPgHomolog}/$bancoHomolog"
    $env:DB_USERNAME = $usuarioHomolog
    $env:DB_PASSWORD = $credencial.GetNetworkCredential().Password
    "Homologacao em http://${hostHomolog}:${portaWebHomolog} com JAR SHA-256 $((Get-FileHash -LiteralPath $jar.FullName).Hash)"
    & $java -Xms128m -Xmx1024m -jar $jar.FullName --spring.profiles.active=prod --spring.config.location=classpath:/ `
        "--server.address=$hostHomolog" "--server.port=$portaWebHomolog"
    if ($LASTEXITCODE -ne 0) { throw "Java encerrou com codigo $LASTEXITCODE." }
} finally {
    Remove-Item Env:DB_URL,Env:DB_USERNAME,Env:DB_PASSWORD -ErrorAction SilentlyContinue
    $senha.Dispose()
}
