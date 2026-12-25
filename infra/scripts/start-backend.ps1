# Запуск серверной части (Django API)
# Использование: .\infra\scripts\start-backend.ps1

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$backend = Join-Path $root "backend"
$python = Join-Path $backend ".venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
    Write-Host "Виртуальное окружение не найдено: $python" -ForegroundColor Red
    Write-Host "Создайте его: cd backend; python -m venv .venv; .\.venv\Scripts\pip install -r requirements.txt"
    exit 1
}

Set-Location $backend
Write-Host "Применение миграций..." -ForegroundColor Cyan
& $python manage.py migrate
Write-Host "API: http://127.0.0.1:8000/api/  |  Swagger: http://127.0.0.1:8000/api/docs/" -ForegroundColor Green
& $python manage.py runserver 127.0.0.1:8000
