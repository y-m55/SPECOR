$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendScript = Join-Path $PSScriptRoot "start-backend.ps1"
$frontend = Join-Path $repoRoot "frontend"
$healthUrl = "http://127.0.0.1:8000/api/health/"
$frontendUrl = "http://127.0.0.1:5173/"

if (-not (Test-Path $backendScript)) {
    throw "Missing backend startup script: $backendScript"
}
if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
    throw "Frontend dependencies are missing. Run 'npm install' from $frontend first."
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw "Node.js and npm are required to start the frontend."
}

function Test-BackendReady {
    try {
        $health = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 2
        return $health.status -eq "ok" -and $health.database -eq "connected"
    } catch {
        return $false
    }
}

function Test-FrontendReady {
    try {
        $response = Invoke-WebRequest -Uri $frontendUrl -TimeoutSec 2 -UseBasicParsing
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

if (Test-BackendReady) {
    Write-Host "Backend is already running at http://127.0.0.1:8000"
} else {
    Write-Host "Starting backend; its terminal will run migrations and prepare the catalog..."
    $powershell = Join-Path $PSHOME "powershell.exe"
    $backendFileArgument = '"{0}"' -f $backendScript
    Start-Process -FilePath $powershell `
        -ArgumentList @("-NoExit", "-ExecutionPolicy", "Bypass", "-File", $backendFileArgument) `
        -WorkingDirectory $repoRoot

    $backendReady = $false
    for ($attempt = 0; $attempt -lt 90; $attempt++) {
        if (Test-BackendReady) {
            $backendReady = $true
            break
        }
        Start-Sleep -Seconds 1
    }
    if (-not $backendReady) {
        throw "Backend did not become ready. Check the backend PowerShell window and confirm PostgreSQL is running."
    }
    Write-Host "Backend is ready."
}

if (Test-FrontendReady) {
    Write-Host "Frontend is already running at $frontendUrl"
} else {
    Write-Host "Starting frontend..."
    Start-Process -FilePath $env:ComSpec `
        -ArgumentList @("/k", "npm run dev") `
        -WorkingDirectory $frontend

    $frontendReady = $false
    for ($attempt = 0; $attempt -lt 45; $attempt++) {
        if (Test-FrontendReady) {
            $frontendReady = $true
            break
        }
        Start-Sleep -Seconds 1
    }
    if (-not $frontendReady) {
        throw "Frontend did not become ready. Check the frontend terminal for startup errors."
    }
}

Write-Host ""
Write-Host "SPECOR is running: $frontendUrl"
