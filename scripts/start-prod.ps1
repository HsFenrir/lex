[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/prod-postgres.ps1"

$jar = Get-Item -LiteralPath (Join-Path $PSScriptRoot '../target/lex-0.0.1-SNAPSHOT.jar')
$java = (Get-Command java.exe -CommandType Application | Select-Object -First 1).Source
$versao = & $java --version
if ($LASTEXITCODE -ne 0 -or ($versao | Select-Object -First 1) -notmatch '^(java|openjdk) 21(?:\.|\s|$)') {
    throw 'Use Java 21.'
}
$padraoSobrescritas = '^((SPRING|SERVER|LEX|LOGGING)[_.].*|JAVA_TOOL_OPTIONS|JDK_JAVA_OPTIONS|_JAVA_OPTIONS|DB_(URL|USERNAME|PASSWORD))$'
$sobrescritas = @(Get-ChildItem Env: | Where-Object Name -Match $padraoSobrescritas)
if ($sobrescritas) { throw "Abra uma sessao sem estas variaveis: $($sobrescritas.Name -join ', ')." }
if (Get-NetTCPConnection -State Listen | Where-Object LocalPort -EQ 18080) {
    throw 'A porta 18080 esta ocupada.'
}
Assert-AmbientePostgresProd

$senha = Read-Host "Senha de $($destinoProd.Usuario)" -AsSecureString
try {
    if (-not $senha.Length) { throw 'Informe a senha do papel de producao.' }
    $credencial = [pscredential]::new($destinoProd.Usuario, $senha)
    $env:PGPASSWORD = $credencial.GetNetworkCredential().Password
    try {
        Assert-IdentidadePostgresProd
    } finally {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    }

    $env:DB_URL = "jdbc:postgresql://$($destinoProd.Host):$($destinoProd.Porta)/$($destinoProd.Banco)"
    $env:DB_USERNAME = $destinoProd.Usuario
    $env:DB_PASSWORD = $credencial.GetNetworkCredential().Password
    "JAR SHA-256: $((Get-FileHash -LiteralPath $jar.FullName).Hash)"
    & $java -Xms128m -Xmx1024m -jar $jar.FullName --spring.profiles.active=prod --spring.config.location=classpath:/
    if ($LASTEXITCODE -ne 0) { throw "Java encerrou com codigo $LASTEXITCODE." }
} finally {
    Remove-Item Env:DB_URL,Env:DB_USERNAME,Env:DB_PASSWORD -ErrorAction SilentlyContinue
    $senha.Dispose()
}
