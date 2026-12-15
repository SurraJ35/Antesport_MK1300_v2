param(
    [switch]$Restore
)

$candidates = @(
    (Join-Path $env:LOCALAPPDATA "Programs\MK1300 V2 Keyboard Software\resources"),
    "C:\Program Files\MK1300 V2 Keyboard Software\resources",
    "C:\Program Files (x86)\MK1300 V2 Keyboard Software\resources"
)

$targetDir = $candidates | Where-Object { Test-Path (Join-Path $_ "app.asar") } | Select-Object -First 1
if (-not $targetDir) {
    Write-Error "Could not find an installed MK1300 V2 Keyboard Software resources folder. Run MK1300-V21-0-0.exe first, or pass/copy dist\app.asar manually."
    exit 1
}

$asarPath = Join-Path $targetDir "app.asar"
$bakPath  = Join-Path $targetDir "app.asar.bak"
$modPath  = Join-Path (Split-Path $PSScriptRoot -Parent) "dist\app.asar"

if ($Restore) {
    if (-not (Test-Path $bakPath)) {
        Write-Error "Backup not found at $bakPath"
        exit 1
    }
    Copy-Item $bakPath $asarPath -Force
    Write-Host "Restored original app.asar from $bakPath"
    exit 0
}

if (-not (Test-Path $modPath)) {
    Write-Error "Modded app.asar not found at $modPath. Run python scripts\build_mod.py first."
    exit 1
}

if (-not (Test-Path $bakPath)) {
    Copy-Item $asarPath $bakPath
    Write-Host "Backed up original app.asar -> $bakPath"
}

Copy-Item $modPath $asarPath -Force
Write-Host "Installed modded app.asar -> $asarPath"
Write-Host "Launch 'MK1300 V2 Keyboard Software' and click the 'FX Studio' button in the bottom-right corner."
