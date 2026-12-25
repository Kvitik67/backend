# Запуск клиентской части (React + Vite)
# Использование: .\infra\scripts\start-frontend.ps1

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$frontend = Join-Path $root "frontend"

$npm = (Get-Command npm -ErrorAction SilentlyContinue)
if (-not $npm) {
    $fallback = "C:\Program Files\nodejs\npm.cmd"
    if (Test-Path $fallback) {
        $npm = Get-Item $fallback
    } else {
        Write-Host "npm не найден. Установите Node.js LTS." -ForegroundColor Red
        exit 1
    }
}

Set-Location $frontend
if (-not (Test-Path "node_modules")) {
    Write-Host "Установка зависимостей..." -ForegroundColor Cyan
    & $npm.Source install --no-fund --no-audit
}

Write-Host "Интерфейс: http://localhost:5173" -ForegroundColor Green
& $npm.Source run dev
