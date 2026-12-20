$ErrorActionPreference = "Stop"

$backendPath = Join-Path $PSScriptRoot "to-do-backend"
$frontendPath = Join-Path $PSScriptRoot "frontend"

if (-not (Test-Path (Join-Path $backendPath "mvnw.cmd"))) {
    throw "Backend wrapper not found at $backendPath"
}
if (-not (Test-Path (Join-Path $frontendPath "node_modules"))) {
    throw "Frontend dependencies are missing. Run 'npm install' once from the frontend folder."
}

function Get-ListeningPort {
    param([int]$Port)

    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -First 1
}

function Test-BackendReady {
    try {
        $null = Invoke-RestMethod -Uri "http://localhost:8080/api/sections" -TimeoutSec 2
        return $true
    } catch {
        return $false
    }
}

function Test-FrontendReady {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200 -and
            $response.Content.Contains("Daybook | Personal Todo Workspace")
    } catch {
        return $false
    }
}

function Wait-ForService {
    param(
        [scriptblock]$ReadinessCheck,
        [string]$ServiceName
    )

    $deadline = (Get-Date).AddSeconds(180)
    while ((Get-Date) -lt $deadline) {
        if (& $ReadinessCheck) {
            return
        }
        Start-Sleep -Seconds 2
    }

    throw "$ServiceName did not become ready. Check its terminal window for errors."
}

if (Get-ListeningPort -Port 8080) {
    if (-not (Test-BackendReady)) {
        throw "Port 8080 is already in use by a service that is not responding as Daybook."
    }
    Write-Host "Daybook backend is already running."
} else {
    Write-Host "Starting backend..."
    Start-Process -FilePath $env:ComSpec `
        -WorkingDirectory $backendPath `
        -ArgumentList @("/k", "mvnw.cmd spring-boot:run")
    Wait-ForService -ReadinessCheck { Test-BackendReady } -ServiceName "Backend API"
    Write-Host "Backend is ready."
}

if (Get-ListeningPort -Port 5173) {
    if (-not (Test-FrontendReady)) {
        throw "Port 5173 is already in use by a service that is not Daybook."
    }
    Write-Host "Daybook frontend is already running."
} else {
    Write-Host "Starting frontend..."
    Start-Process -FilePath $env:ComSpec `
        -WorkingDirectory $frontendPath `
        -ArgumentList @("/k", "npm run dev")
    Wait-ForService -ReadinessCheck { Test-FrontendReady } -ServiceName "Frontend"
    Write-Host "Frontend is ready."
}

Start-Process "http://localhost:5173"
Write-Host "Daybook is open. Keep the backend and frontend terminal windows running."
