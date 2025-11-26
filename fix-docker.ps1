# Docker Fix Script with Proxy Bypass
# This script sets environment variables to bypass the proxy

Write-Host "Docker Fix Script with Proxy Bypass" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Step 1: Set proxy bypass environment variables
Write-Host "Step 1: Configuring proxy bypass..." -ForegroundColor Yellow
$env:NO_PROXY = "localhost,127.0.0.1,docker.io,*.docker.io,registry-1.docker.io,*.cloudflarestorage.com,production.cloudflare.docker.com"
$env:HTTP_PROXY = ""
$env:HTTPS_PROXY = ""

Write-Host "[OK] Proxy bypass configured for this session" -ForegroundColor Green
Write-Host "   NO_PROXY: $env:NO_PROXY`n" -ForegroundColor Gray

# Step 2: Check Docker is running
Write-Host "Step 2: Checking Docker status..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "[OK] Docker is installed: $dockerVersion" -ForegroundColor Green
}
catch {
    Write-Host "[ERROR] Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Step 3: Navigate to project directory
Write-Host "`nStep 3: Navigating to project directory..." -ForegroundColor Yellow
Set-Location "c:\Users\asmit\OneDrive\Desktop\AaharV"
Write-Host "[OK] Current directory: $(Get-Location)" -ForegroundColor Green

# Step 4: Clean Docker cache (optional)
Write-Host "`nStep 4: Clean Docker cache (optional)..." -ForegroundColor Yellow
$clean = Read-Host "Clean Docker cache? This removes unused images. (y/n)"
if ($clean -eq 'y') {
    Write-Host "Cleaning cache..." -ForegroundColor Cyan
    docker system prune -f
    docker builder prune -f
    Write-Host "[OK] Cache cleaned" -ForegroundColor Green
}
else {
    Write-Host "[SKIP] Skipped cache cleaning" -ForegroundColor Gray
}

# Step 5: Pull base images
Write-Host "`nStep 5: Pulling base images..." -ForegroundColor Yellow
Write-Host "This may take 5-10 minutes depending on your internet speed.`n" -ForegroundColor Gray

$images = @(
    @{name = "python:3.11-slim"; desc = "Python (for gamification service)" },
    @{name = "node:18-alpine"; desc = "Node.js (for backend)" },
    @{name = "nginx:alpine"; desc = "Nginx (for frontend)" },
    @{name = "mongo:7.0"; desc = "MongoDB (database)" }
)

$pullSuccess = $true

foreach ($img in $images) {
    Write-Host "Pulling $($img.name) - $($img.desc)..." -ForegroundColor Cyan
    try {
        docker pull $img.name 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [OK] $($img.name) pulled successfully" -ForegroundColor Green
        }
        else {
            Write-Host "  [ERROR] Failed to pull $($img.name)" -ForegroundColor Red
            $pullSuccess = $false
        }
    }
    catch {
        Write-Host "  [ERROR] Error pulling $($img.name): $_" -ForegroundColor Red
        $pullSuccess = $false
    }
}

if (-not $pullSuccess) {
    Write-Host "`n[WARNING] Some images failed to pull. Check your internet connection." -ForegroundColor Yellow
    Write-Host "You can try running this script again, or check the troubleshooting guide.`n" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne 'y') {
        exit 1
    }
}

# Step 6: Build services
Write-Host "`nStep 6: Building docker-compose services..." -ForegroundColor Yellow
Write-Host "This will build: backend, gamification, and frontend services." -ForegroundColor Gray
Write-Host "Expected time: 5-10 minutes`n" -ForegroundColor Gray

$build = Read-Host "Build services now? (y/n)"
if ($build -eq 'y') {
    Write-Host "`nBuilding services (please wait)..." -ForegroundColor Cyan
    docker-compose build --no-cache
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Build complete!" -ForegroundColor Green
    }
    else {
        Write-Host "[ERROR] Build failed. Check the error messages above." -ForegroundColor Red
        exit 1
    }
}
else {
    Write-Host "[SKIP] Skipped building services" -ForegroundColor Gray
}

# Step 7: Start services
Write-Host "`nStep 7: Start services..." -ForegroundColor Yellow
$start = Read-Host "Start docker-compose services now? (y/n)"
if ($start -eq 'y') {
    Write-Host "`nStarting services..." -ForegroundColor Cyan
    Write-Host "Services will be available at:" -ForegroundColor Gray
    Write-Host "  - Frontend: http://localhost:3000" -ForegroundColor White
    Write-Host "  - Backend: http://localhost:5000" -ForegroundColor White
    Write-Host "  - Gamification: http://localhost:8000" -ForegroundColor White
    Write-Host "  - MongoDB: localhost:27017" -ForegroundColor White
    Write-Host "`nPress Ctrl+C to stop the services`n" -ForegroundColor Yellow
    
    docker-compose up
}
else {
    Write-Host "`n[OK] Setup complete!" -ForegroundColor Green
    Write-Host "To start services later, run:" -ForegroundColor Yellow
    Write-Host "  docker-compose up`n" -ForegroundColor White
}

Write-Host "`n[OK] Script complete!" -ForegroundColor Green
