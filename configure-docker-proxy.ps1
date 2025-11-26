# Quick Docker Proxy Fix
# Run this script to configure Docker daemon to bypass proxy

Write-Host "Docker Daemon Proxy Configuration" -ForegroundColor Cyan
Write-Host "==================================`n" -ForegroundColor Cyan

Write-Host "This script will configure Docker to bypass the proxy.`n" -ForegroundColor Yellow

Write-Host "OPTION 1: Configure via Docker Desktop (Recommended)" -ForegroundColor Green
Write-Host "------------------------------------------------------" -ForegroundColor Green
Write-Host "1. Open Docker Desktop" -ForegroundColor White
Write-Host "2. Click Settings (gear icon)" -ForegroundColor White
Write-Host "3. Go to 'Docker Engine' in the left sidebar" -ForegroundColor White
Write-Host "4. You will see a JSON configuration" -ForegroundColor White
Write-Host "5. Add this section to the JSON:" -ForegroundColor White
Write-Host @"

  "proxies": {
    "http-proxy": "",
    "https-proxy": "",
    "no-proxy": "localhost,127.0.0.1,docker.io,*.docker.io,registry-1.docker.io,*.cloudflarestorage.com"
  }

"@ -ForegroundColor Cyan
Write-Host "6. Click 'Apply & Restart'" -ForegroundColor White
Write-Host "7. Wait 2-3 minutes for Docker to restart`n" -ForegroundColor White

Write-Host "OPTION 2: Manual daemon.json Configuration" -ForegroundColor Green
Write-Host "-------------------------------------------" -ForegroundColor Green
Write-Host "A daemon.json file has been created in the project directory." -ForegroundColor White
Write-Host "Location: c:\Users\asmit\OneDrive\Desktop\AaharV\daemon.json`n" -ForegroundColor Gray

Write-Host "To apply it manually:" -ForegroundColor Yellow
Write-Host "1. Copy the daemon.json file to: C:\ProgramData\Docker\config\" -ForegroundColor White
Write-Host "2. Or copy to: C:\Users\asmit\.docker\" -ForegroundColor White
Write-Host "3. Restart Docker Desktop`n" -ForegroundColor White

Write-Host "OPTION 3: Try pulling images directly (Temporary workaround)" -ForegroundColor Green
Write-Host "-------------------------------------------------------------" -ForegroundColor Green
$tryPull = Read-Host "Try pulling images with current settings? (y/n)"

if ($tryPull -eq 'y') {
    Write-Host "`nAttempting to pull images..." -ForegroundColor Cyan
    
    # Set environment variables
    $env:NO_PROXY = "localhost,127.0.0.1,docker.io,*.docker.io,registry-1.docker.io,*.cloudflarestorage.com"
    
    Set-Location "c:\Users\asmit\OneDrive\Desktop\AaharV"
    
    Write-Host "Pulling python:3.11-slim..." -ForegroundColor Yellow
    docker pull python:3.11-slim
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Python image pulled successfully`n" -ForegroundColor Green
        
        Write-Host "Pulling node:18-alpine..." -ForegroundColor Yellow
        docker pull node:18-alpine
        
        Write-Host "Pulling nginx:alpine..." -ForegroundColor Yellow
        docker pull nginx:alpine
        
        Write-Host "Pulling mongo:7.0..." -ForegroundColor Yellow
        docker pull mongo:7.0
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "`n[SUCCESS] All images pulled!" -ForegroundColor Green
            Write-Host "Now you can build your services:`n" -ForegroundColor Yellow
            Write-Host "  docker-compose build --no-cache" -ForegroundColor White
            Write-Host "  docker-compose up`n" -ForegroundColor White
        }
    }
    else {
        Write-Host "`n[ERROR] Failed to pull images." -ForegroundColor Red
        Write-Host "Please configure Docker Desktop using OPTION 1 above.`n" -ForegroundColor Yellow
    }
}

Write-Host "`nFor detailed troubleshooting, check:" -ForegroundColor Yellow
Write-Host "  - registry_fix.md" -ForegroundColor White
Write-Host "  - proxy_bypass.md`n" -ForegroundColor White
