# Local upload key only. Never put this directory or a password in the project.
param([switch]$Initialize)
$ErrorActionPreference='Stop'
if (!$env:JAVA_HOME) { throw 'Set JAVA_HOME to your standalone JDK' }
$dir=Join-Path $env:LOCALAPPDATA 'WahajLightSigning'
$file=Join-Path $dir 'upload.p12'
$vault=Join-Path $dir 'upload.dpapi'
$root=Split-Path $PSScriptRoot -Parent
$bundle=Join-Path $root 'android/build/outputs/bundle/release/WahajLight-release.aab'
$signed=Join-Path $root 'android/build/Wahaj-II-Light-1.4.1-release.aab'
try {
  if($Initialize){
    if(Test-Path -LiteralPath $dir){throw 'Existing signing directory. Do not replace it.'}
    New-Item -ItemType Directory -Path $dir | Out-Null
    $secret=New-Object byte[] 32
    $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($secret)
    $rng.Dispose()
    $env:WAHAJ_UPLOAD=[Convert]::ToBase64String($secret)
    [array]::Clear($secret,0,$secret.Length)
    ConvertTo-SecureString $env:WAHAJ_UPLOAD -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $vault
    & "$env:JAVA_HOME/bin/keytool.exe" -genkeypair -alias upload -keystore $file -storetype PKCS12 -storepass:env WAHAJ_UPLOAD -keypass:env WAHAJ_UPLOAD -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=Wahaj Light Upload"
    if($LASTEXITCODE){throw 'Key generation failed'}
    return
  }
  if(!(Test-Path $bundle)){throw 'Run bundleRelease first'}
  $pass=Get-Content -LiteralPath $vault | ConvertTo-SecureString
  $env:WAHAJ_UPLOAD=[System.Net.NetworkCredential]::new('',$pass).Password
  & "$env:JAVA_HOME/bin/jarsigner.exe" -keystore $file -storepass:env WAHAJ_UPLOAD -signedjar $signed $bundle upload
  if($LASTEXITCODE){throw 'Signing failed'}
  & "$env:JAVA_HOME/bin/jarsigner.exe" -verify -strict -keystore $file -storepass:env WAHAJ_UPLOAD $signed upload
  if($LASTEXITCODE){throw 'Signature check failed'}
  Get-Item -LiteralPath $signed | Select-Object Name,Length
} finally {
  Remove-Item Env:WAHAJ_UPLOAD -ErrorAction SilentlyContinue
}
