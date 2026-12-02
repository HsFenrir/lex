[CmdletBinding()]
param([switch]$Atestar, [switch]$Https)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/homolog-postgres.ps1"
Assert-AmbienteHomolog

$listeners = @(Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 18080,18082,55480,55482)
$web = @($listeners | Where-Object LocalPort -EQ 18082)
$pg = @($listeners | Where-Object LocalPort -EQ 55482)
if ($listeners.Count -ne 2 -or $web.Count -ne 1 -or $pg.Count -ne 1 -or
    ($listeners | Where-Object LocalAddress -NE '127.0.0.1')) {
    throw 'A pre-verificacao exige somente a aplicacao e o PostgreSQL de homologacao em loopback.'
}
$java = Get-CimInstance Win32_Process -Filter "ProcessId=$($web[0].OwningProcess)"
$jar = Get-Item -LiteralPath "$PSScriptRoot/../target/lex-0.0.1-SNAPSHOT.jar"
$hash = (Get-FileHash -LiteralPath $jar.FullName).Hash
# Atestacao atual: HOM-001/HOM-002. Evidencias historicas do 14C:
# F33C3C879D489DD1C8BA01515F8F3BCAFCAB53D8B6992E566B0AF64935BD4E65
$hashAprovado = 'AA3936429AD5512498F1B8073647300D9E01F2E0FE8E4132ED3B05877F0D0D5A'
if ($java.Name -ne 'java.exe' -or $java.CommandLine -notmatch [regex]::Escape($jar.FullName) -or
    $java.CommandLine -notmatch '(?:^|\s)--spring\.profiles\.active=prod(?:\s|$)' -or
    $hash -ne $hashAprovado) {
    throw 'JVM ou JAR divergente do checkpoint validado.'
}
Assert-AclHomolog
$pgCtl = Get-FerramentaPostgres18 'pg_ctl'
$estado = & $pgCtl -D $diretorioHomolog status
if ($LASTEXITCODE -ne 0 -or ($estado -join ' ') -notmatch "\b$($pg[0].OwningProcess)\b") {
    throw 'O listener PostgreSQL nao pertence ao cluster de homologacao.'
}
$jdbc = @(Get-NetTCPConnection -OwningProcess $web[0].OwningProcess -State Established |
    Where-Object RemotePort -in 5432,55480,55482)
if (-not $jdbc -or ($jdbc | Where-Object {$_.RemoteAddress -ne '127.0.0.1' -or $_.RemotePort -ne 55482})) {
    throw 'Conexoes JDBC de homologacao nao comprovadas.'
}

$ts = Join-Path $env:ProgramFiles 'Tailscale/tailscale.exe'
if (-not (Test-Path -LiteralPath $ts)) { $ts = (Get-Command tailscale.exe -CommandType Application).Source }
$funnel = & $ts funnel status
if ($LASTEXITCODE -ne 0) { throw 'Estado do Funnel indisponivel.' }
if ($Https) {
    $routes = @($funnel | Where-Object { $_ -match '^\s*\|--' })
    if ($routes.Count -ne 1 -or $routes[0] -notmatch '^\s*\|-- / proxy http://127\.0\.0\.1:18082/?\s*$' -or
        $funnel -notcontains 'https://lex.tailb867df.ts.net (Funnel on)') {
        throw 'A origem HTTPS deve apontar exclusivamente para a porta 18082.'
    }
} elseif (($funnel -join '').Trim() -ne 'No serve config') {
    throw 'Feche a publicacao antes da carga local.'
}

$processoPg = Get-Process -Id $pg[0].OwningProcess
$identidade = "lex_homolog_14b|lex_homolog|$($java.ProcessId)|$($java.CreationDate.Ticks)|$($processoPg.Id)|$($processoPg.StartTime.Ticks)|$hash"
$arquivo = "$PSScriptRoot/../target/homolog-identidade-14c.txt"
if ($Atestar) {
    $psql = Get-FerramentaPostgres18 'psql'
    $senha = Read-Host "Senha de $usuarioHomolog" -AsSecureString
    try {
        if (-not $senha.Length) { throw 'Informe a senha da homologacao.' }
        $env:PGPASSWORD = [pscredential]::new($usuarioHomolog, $senha).GetNetworkCredential().Password
        Assert-IdentidadeHomolog $psql
        $portas = $jdbc.LocalPort -join ','
        $sql = "SELECT count(*) FROM pg_stat_activity WHERE datname='lex_homolog' AND usename='lex_homolog_app' AND client_addr='127.0.0.1' AND client_port IN ($portas)"
        $quantidade = & $psql @argumentosPgHomolog -w -At -d $bancoHomolog -U $usuarioHomolog -c $sql
        if ($LASTEXITCODE -ne 0 -or $quantidade -ne "$($jdbc.Count)") {
            throw 'As conexoes da JVM nao foram identificadas na sessao SQL. Repita com a aplicacao ociosa.'
        }
        $schema = & $psql @argumentosPgHomolog -w -At -d $bancoHomolog -U $usuarioHomolog -c "SELECT count(*) = 15 AND bool_and(success) AND max(installed_rank) = 15 AND max(version::int) = 15 FROM public.flyway_schema_history"
        if ($LASTEXITCODE -ne 0 -or $schema -cne 't') { throw 'Schema diferente de V15.' }
        Set-Content -LiteralPath $arquivo -Value $identidade -Encoding ASCII
    } finally {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
        $senha.Dispose()
    }
}
if (-not (Test-Path -LiteralPath $arquivo) -or (Get-Content -LiteralPath $arquivo -Raw).Trim() -cne $identidade) {
    throw 'Ateste os processos atuais com scripts/preflight-homolog.ps1 -Atestar, incluindo -Https se publicado.'
}
'Homologacao comprovada: lex_homolog_14b / lex_homolog / V15.'
