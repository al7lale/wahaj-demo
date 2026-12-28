# Local upload key only. Never put this directory or a password in the project.
param([switch]$Initialize, [switch]$WithApk)
$ErrorActionPreference='Stop'
if (!$env:JAVA_HOME) { throw 'Set JAVA_HOME to your standalone JDK' }
$dir=Join-Path $env:LOCALAPPDATA 'WahajLightSigning'
$file=Join-Path $dir 'upload.p12'
$vault=Join-Path $dir 'upload.dpapi'
$root=Split-Path $PSScriptRoot -Parent
$bundle=Join-Path $root 'android/build/outputs/bundle/release/Wahj-release.aab'
$signed=Join-Path $root 'android/build/wahj-release.aab'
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
    & "$env:JAVA_HOME/bin/keytool.exe" -genkeypair -alias upload -keystore $file -storetype PKCS12 -storepass:env WAHAJ_UPLOAD -keypass:env WAHAJ_UPLOAD -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=Wahj Upload"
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
  $output = Join-Path $root 'release-output'
  [void][System.IO.Directory]::CreateDirectory($output)
  Copy-Item -LiteralPath $signed -Destination $output
  if ($WithApk) {
    $apksigner = Join-Path $env:ANDROID_HOME 'build-tools/36.0.0/apksigner.bat'
    $unsigned = Join-Path $root 'android/build/outputs/apk/release/Wahj-release-unsigned.apk'
    $apk = Join-Path $root 'android/build/wahj-release.apk'
    & $apksigner sign --ks $file --ks-key-alias upload --ks-pass env:WAHAJ_UPLOAD --out $apk $unsigned
    if ($LASTEXITCODE) { throw 'APK signing failed' }
    & $apksigner verify --verbose $apk
    if ($LASTEXITCODE) { throw 'APK signature check failed' }
    Copy-Item -LiteralPath $apk -Destination $output
  }
  Get-ChildItem -LiteralPath $output -Filter 'wahj-release.*' | Select-Object FullName,Length
} finally {
  Remove-Item Env:WAHAJ_UPLOAD -ErrorAction SilentlyContinue
}
