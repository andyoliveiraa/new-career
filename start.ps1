# Script PowerShell para iniciar a plataforma New Career (Docker, modo desenvolvimento)
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       Iniciando a Plataforma New Career (Docker)" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$root = $PSScriptRoot
Set-Location $root

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "Docker nao encontrado. Instale o Docker Desktop: https://www.docker.com/products/docker-desktop/" -ForegroundColor Red
    exit 1
}
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "O Docker Desktop nao esta a correr. Abra-o e tente novamente." -ForegroundColor Red
    exit 1
}

foreach ($dir in 'data', 'storage', 'secrets') {
    New-Item -ItemType Directory -Force -Path (Join-Path $root $dir) | Out-Null
}
if ((Test-Path "$root\new_career.db") -and -not (Test-Path "$root\data\new_career.db")) {
    Copy-Item "$root\new_career.db" "$root\data\new_career.db"
    Write-Host "Base de dados copiada para data\new_career.db" -ForegroundColor Green
}
if ((Test-Path "$root\firebase-credentials.json") -and -not (Test-Path "$root\secrets\firebase-credentials.json")) {
    Copy-Item "$root\firebase-credentials.json" "$root\secrets\firebase-credentials.json"
    Write-Host "Credenciais Firebase copiadas para secrets\" -ForegroundColor Green
}

Write-Host "Backend:  http://localhost:8000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "Ctrl+C para parar." -ForegroundColor Yellow
Write-Host ""

docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
