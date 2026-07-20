Write-Host "=== AI Question Paper Generator Setup ===" -ForegroundColor Cyan

# Fix execution policy
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force

# Frontend install
Write-Host "`n[1/2] Installing frontend dependencies..." -ForegroundColor Yellow
$frontendPath = Join-Path $PSScriptRoot "frontend"
Push-Location $frontendPath
npm install
Pop-Location

Write-Host "`n[2/2] Starting frontend dev server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; Set-Location '$frontendPath'; npm run dev"

Write-Host "`nFrontend starting at http://localhost:3000" -ForegroundColor Green
Write-Host "Backend should be running at http://localhost:8080" -ForegroundColor Green
Write-Host "`nDone! Open http://localhost:3000 in your browser." -ForegroundColor Cyan
