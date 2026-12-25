# Запуск всех частей приложения в отдельных окнах PowerShell
# Использование: .\infra\scripts\start-all.ps1

$ErrorActionPreference = "Stop"

$backendScript = Join-Path $PSScriptRoot "start-backend.ps1"
$frontendScript = Join-Path $PSScriptRoot "start-frontend.ps1"

Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$backendScript`""
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$frontendScript`""

Write-Host "Сервер и клиент запускаются в отдельных окнах." -ForegroundColor Green
Write-Host "API:  http://127.0.0.1:8000/api/docs/"
Write-Host "Web:  http://localhost:5173"
