#!/bin/bash

# Test environment setup script

set -e

echo "🧪 Setting up test environment..."

# Start test databases
echo "🗄️ Starting test databases..."
docker-compose --profile test up -d test-system-db test-client-db

# Wait for test databases to be ready
echo "⏳ Waiting for test databases to be ready..."
sleep 10

# Check if test databases are accessible
echo "🔍 Checking test database connections..."
until docker exec query-builder-test-system-db pg_isready -U qb_test_user -d query_builder_system_test; do
  echo "Waiting for test system database..."
  sleep 2
done

until docker exec query-builder-test-client-db pg_isready -U qb_test_user -d query_builder_client_test; do
  echo "Waiting for test client database..."
  sleep 2
done

echo "✅ Test databases are ready!"

# Run tests
echo "🏃 Running tests..."
npm test

echo "🎉 Test setup and execution complete!"