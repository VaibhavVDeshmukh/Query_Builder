# Development setup script for Query Builder Platform

Write-Host "🚀 Setting up Query Builder Platform development environment..." -ForegroundColor Green

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Host "❌ Docker is not running. Please start Docker and try again." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

# Start databases
Write-Host "🗄️ Starting databases..." -ForegroundColor Yellow
docker-compose up -d system-db client-db

# Wait for databases to be ready
Write-Host "⏳ Waiting for databases to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if databases are accessible
Write-Host "🔍 Checking database connections..." -ForegroundColor Yellow

do {
    Write-Host "Waiting for system database..." -ForegroundColor Gray
    Start-Sleep -Seconds 2
    $systemDbReady = docker exec query-builder-system-db pg_isready -U qb_user -d query_builder_system
} while ($LASTEXITCODE -ne 0)

do {
    Write-Host "Waiting for client database..." -ForegroundColor Gray
    Start-Sleep -Seconds 2
    $clientDbReady = docker exec query-builder-client-db pg_isready -U qb_user -d query_builder_client
} while ($LASTEXITCODE -ne 0)

Write-Host "✅ Databases are ready!" -ForegroundColor Green

# Copy environment files if they don't exist
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

if (-not (Test-Path "packages/backend/.env")) {
    Write-Host "📝 Creating backend .env file..." -ForegroundColor Yellow
    Copy-Item "packages/backend/.env.example" "packages/backend/.env"
}

if (-not (Test-Path "packages/frontend/.env")) {
    Write-Host "📝 Creating frontend .env file..." -ForegroundColor Yellow
    Copy-Item "packages/frontend/.env.example" "packages/frontend/.env"
}

Write-Host "🎉 Development environment setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Update database credentials in .env files if needed" -ForegroundColor White
Write-Host "2. Run 'npm run dev' to start the development servers" -ForegroundColor White
Write-Host "3. Visit http://localhost:3000 for the frontend" -ForegroundColor White
Write-Host "4. Visit http://localhost:3001/health for the backend health check" -ForegroundColor White