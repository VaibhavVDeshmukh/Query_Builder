# Test environment setup script

Write-Host "🧪 Setting up test environment..." -ForegroundColor Green

# Start test databases
Write-Host "🗄️ Starting test databases..." -ForegroundColor Yellow
docker-compose --profile test up -d test-system-db test-client-db

# Wait for test databases to be ready
Write-Host "⏳ Waiting for test databases to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if test databases are accessible
Write-Host "🔍 Checking test database connections..." -ForegroundColor Yellow

do {
    Write-Host "Waiting for test system database..." -ForegroundColor Gray
    Start-Sleep -Seconds 2
    $testSystemDbReady = docker exec query-builder-test-system-db pg_isready -U qb_test_user -d query_builder_system_test
} while ($LASTEXITCODE -ne 0)

do {
    Write-Host "Waiting for test client database..." -ForegroundColor Gray
    Start-Sleep -Seconds 2
    $testClientDbReady = docker exec query-builder-test-client-db pg_isready -U qb_test_user -d query_builder_client_test
} while ($LASTEXITCODE -ne 0)

Write-Host "✅ Test databases are ready!" -ForegroundColor Green

# Run tests
Write-Host "🏃 Running tests..." -ForegroundColor Yellow
npm test

Write-Host "🎉 Test setup and execution complete!" -ForegroundColor Green