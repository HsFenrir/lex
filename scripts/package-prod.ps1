[CmdletBinding()]
param([switch]$Offline)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$raiz = Split-Path -Parent $PSScriptRoot

Push-Location -LiteralPath $raiz
try {
    Push-Location -LiteralPath frontend
    try {
        & npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'npm ci falhou.' }
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'O build do frontend falhou.' }
    } finally {
        Pop-Location
    }

    $dist = (Resolve-Path -LiteralPath frontend/dist).Path
    $arquivos = @(Get-ChildItem -LiteralPath $dist -Recurse -File |
        ForEach-Object { $_.FullName.Substring($dist.Length + 1).Replace('\', '/') })
    foreach ($padrao in @('index.html', 'assets/*.js', 'assets/*.css', 'assets/lex-logo-positivo-*.png',
            'assets/lex-logo-negativo-*.png', 'assets/inter-*.woff2', 'assets/dm-serif-display-*.woff2',
            'licencas/inter-OFL.txt', 'licencas/dm-serif-display-OFL.txt', 'licencas/dependencias.txt')) {
        if (-not ($arquivos -like $padrao)) { throw "Recurso obrigatorio ausente: $padrao" }
    }
    $indevidos = $arquivos | Where-Object {
        $_ -notmatch '^(index\.html|assets/[a-zA-Z0-9_-]+\.(js|css|png|woff2?)|licencas/(inter-OFL|dm-serif-display-OFL|dependencias)\.txt)$'
    }
    if ($indevidos) { throw "Recursos inesperados no build: $($indevidos -join ', ')" }

    $argumentos = @('-Pdistribuicao', '-DskipTests', 'clean', 'package')
    if ($Offline) { $argumentos = @('-o') + $argumentos }
    & .\mvnw.cmd @argumentos
    if ($LASTEXITCODE -ne 0) { throw 'O empacotamento Maven falhou.' }

    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $jar = Get-Item -LiteralPath target/lex-0.0.1-SNAPSHOT.jar
    $zip = [IO.Compression.ZipFile]::OpenRead($jar.FullName)
    try {
        foreach ($entrada in @('META-INF/MANIFEST.MF', 'BOOT-INF/classes/application-prod.yaml',
                'BOOT-INF/classes/br/com/lex/LexApplication.class',
                'META-INF/lex-third-party-notices.txt',
                'BOOT-INF/classes/relatorios/lex-logo-principal.png') +
                @($arquivos | ForEach-Object { "BOOT-INF/classes/static/$_" })) {
            if ($null -eq $zip.GetEntry($entrada)) { throw "Entrada ausente no JAR: $entrada" }
        }
        foreach ($entrada in $zip.Entries) {
            $prefixo = 'BOOT-INF/classes/static/'
            if ($entrada.Name -and $entrada.FullName.StartsWith($prefixo) -and
                $entrada.FullName.Substring($prefixo.Length) -cnotin $arquivos) {
                throw "Entrada estatica inesperada no JAR: $($entrada.FullName)"
            }
        }
    } finally {
        $zip.Dispose()
    }
    [pscustomobject]@{ Caminho = $jar.FullName; Bytes = $jar.Length; SHA256 = (Get-FileHash $jar).Hash }
} finally {
    Pop-Location
}
