$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $repoRoot "backend"
$python = Join-Path $backend ".venv\Scripts\python.exe"
$envFile = Join-Path $repoRoot ".env"

if (-not (Test-Path $envFile)) {
    throw "Missing $envFile. Copy .env.example to .env and configure DATABASE_URL."
}
if (-not (Test-Path $python)) {
    throw "Missing backend virtual environment. Create backend\.venv and install backend\requirements-dev.txt."
}

Set-Location $backend
& $python manage.py check
if ($LASTEXITCODE -ne 0) { throw "Django configuration check failed." }
& $python manage.py migrate --noinput
if ($LASTEXITCODE -ne 0) { throw "Database migrations failed." }
& $python manage.py seed_catalog
if ($LASTEXITCODE -ne 0) { throw "Catalog seed failed." }
& $python manage.py runserver 127.0.0.1:8000
