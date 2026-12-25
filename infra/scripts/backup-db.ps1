# Резервная копия базы данных PostgreSQL
# Использование: .\infra\scripts\backup-db.ps1 [-DbName equipment_db] [-DbUser equipment_user]

param(
    [string]$DbName = "equipment_db",
    [string]$DbUser = "equipment_user",
    [string]$DbHost = "127.0.0.1",
    [string]$DbPort = "5432",
    [string]$DbPassword = $env:PGPASSWORD
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

# Пароль по умолчанию берём из backend/.env
if (-not $DbPassword) {
    $envFile = Join-Path $root "backend\.env"
    if (Test-Path $envFile) {
        $line = Get-Content $envFile | Where-Object { $_ -match '^\s*DB_PASSWORD\s*=' } | Select-Object -First 1
        if ($line) {
            $DbPassword = ($line -split '=', 2)[1].Trim().Trim('"').Trim("'")
        }
    }
}

if (-not $DbPassword) {
    Write-Host "Не задан пароль БД. Укажите -DbPassword или переменную PGPASSWORD." -ForegroundColor Red
    exit 1
}

# Ищем pg_dump в установленном PostgreSQL (последняя версия)
$pgBin = $env:PG_BIN
if (-not $pgBin) {
    $candidates = Get-ChildItem "C:\Program Files\PostgreSQL" -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match '^\d+(\.\d+)?$' } |
        ForEach-Object {
            $version = if ($_.Name -match '\.') { $_.Name } else { "$($_.Name).0" }
            [pscustomobject]@{
                Version = [version]$version
                Path    = Join-Path $_.FullName "bin"
            }
        } | Sort-Object Version -Descending
    if ($candidates) {
        $pgBin = ($candidates | Select-Object -First 1).Path
    }
}

$pgDump = if ($pgBin) { Join-Path $pgBin "pg_dump.exe" } else { $null }
if (-not (Test-Path $pgDump)) {
    Write-Host "pg_dump не найден. Укажите каталог bin в переменной PG_BIN." -ForegroundColor Red
    exit 1
}

$backupDir = Join-Path $root "infra\backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$target = Join-Path $backupDir "$DbName-$stamp.dump"

$env:PGPASSWORD = $DbPassword
& $pgDump -h $DbHost -p $DbPort -U $DbUser -d $DbName -Fc -f $target
if ($LASTEXITCODE -ne 0) {
    Write-Host "Ошибка резервного копирования." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "Резервная копия создана: $target" -ForegroundColor Green
Write-Host "Восстановление: pg_restore -h $DbHost -U $DbUser -d $DbName --clean $target"
