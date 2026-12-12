# Docker Desktop ломается на кириллице в пути — зеркалим в C:\marshrut-ii и поднимаем стек.
$ErrorActionPreference = "Stop"
$src = if ($env:MARSHRUT_SRC) { $env:MARSHRUT_SRC } else { (Resolve-Path (Join-Path $PSScriptRoot "..")).Path }
$dst = if ($env:MARSHRUT_DOCKER_DIR) { $env:MARSHRUT_DOCKER_DIR } else { "C:\marshrut-ii" }

if (-not (Test-Path $dst)) {
  New-Item -ItemType Directory -Path $dst -Force | Out-Null
}

robocopy $src $dst /MIR /XD node_modules dist .git .cursor /XF *.log /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "robocopy failed with exit code $LASTEXITCODE"
}

if (Test-Path (Join-Path $src ".env")) {
  Copy-Item -Force (Join-Path $src ".env") (Join-Path $dst ".env")
}

Set-Location $dst
docker compose -p marshrut-ii up --build -d @args
Write-Host ""
Write-Host "Сайт: http://127.0.0.1:8090  (не 8080 — там WSL/Elara на localhost IPv6)"
Write-Host "Рабочая копия для Docker: $dst"