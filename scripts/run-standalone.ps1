$standaloneDir = Join-Path (Split-Path $PSScriptRoot -Parent) "standalone"
$port = 8765
$py = Join-Path $env:LOCALAPPDATA "Programs\Python\Python314\python.exe"
if (-not (Test-Path $py)) { $py = "python" }
Write-Host "Serving MK1300 V2 FX Studio (WebHID) at http://localhost:$port/"
Write-Host "Open that URL in Chrome or Edge, then click Connect Keyboard."
& $py -m http.server $port --directory $standaloneDir
