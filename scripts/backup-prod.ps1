[CmdletBinding()]
param([Parameter(Mandatory)][string]$Diretorio)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
. "$PSScriptRoot/prod-postgres.ps1"

$destino = Get-Item -LiteralPath $Diretorio
if (-not $destino.PSIsContainer -or $destino.PSProvider.Name -ne 'FileSystem') {
    throw 'Informe um diretorio existente e de acesso restrito.'
}
$raiz = (Split-Path -Parent $PSScriptRoot).TrimEnd('\')
for ($pasta = $destino; $null -ne $pasta; $pasta = $pasta.Parent) {
    if ($pasta.FullName -eq $raiz -or $pasta.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw 'Use um diretorio fora do repositorio e sem redirecionamentos.'
    }
}
$sidOperador = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$sidsPermitidos = @($sidOperador, 'S-1-5-18', 'S-1-5-32-544')
$regras = (Get-Acl -LiteralPath $destino.FullName).GetAccessRules(
    $true, $true, [Security.Principal.SecurityIdentifier])
if ($regras | Where-Object { $_.AccessControlType -eq 'Allow' -and $_.IdentityReference.Value -notin $sidsPermitidos }) {
    throw 'Restrinja a ACL ao operador, SYSTEM e Administradores antes do backup.'
}
Assert-AmbientePostgresProd
$dump = Get-FerramentaPostgres18 'pg_dump'
$restaurar = Get-FerramentaPostgres18 'pg_restore'
$nome = "lex_prod_$((Get-Date).ToString('yyyyMMdd_HHmmss'))_$([guid]::NewGuid().ToString('N')).dump"
$arquivo = Join-Path $destino.FullName $nome
$parcial = "$arquivo.partial"

$senha = Read-Host "Senha de $($destinoProd.Usuario)" -AsSecureString
try {
    if (-not $senha.Length) { throw 'Informe a senha do papel de producao.' }
    $credencial = [pscredential]::new($destinoProd.Usuario, $senha)
    $env:PGPASSWORD = $credencial.GetNetworkCredential().Password
    Assert-IdentidadePostgresProd
    & $dump @argumentosPgProd --format=custom --file $parcial
    if ($LASTEXITCODE -ne 0 -or (Get-Item -LiteralPath $parcial).Length -le 0) {
        throw 'pg_dump falhou ou gerou um arquivo vazio.'
    }
    Remove-Item Env:PGPASSWORD
    & $restaurar --list $parcial | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'pg_restore nao conseguiu ler o indice do backup.' }
    [IO.File]::Move($parcial, $arquivo)
    $hash = (Get-FileHash -LiteralPath $arquivo).Hash
    [IO.File]::WriteAllText("$arquivo.sha256", "$hash  $nome`r`n", [Text.Encoding]::ASCII)
    [pscustomobject]@{ Caminho = $arquivo; Bytes = (Get-Item -LiteralPath $arquivo).Length; SHA256 = $hash }
} finally {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    if (Test-Path -LiteralPath $parcial -PathType Leaf) { Remove-Item -LiteralPath $parcial }
    $senha.Dispose()
}
