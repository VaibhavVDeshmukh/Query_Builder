#!/bin/bash

# Development setup script for Query Builder Platform

set -e

echo "🚀 Setting up Query Builder Platform development environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Start databases
echo "🗄️ Starting databases..."
docker-compose up -d system-db client-db

# Wait for databases to be ready
echo "⏳ Waiting for databases to be ready..."
sleep 10

# Check if databases are accessible
echo "🔍 Checking database connections..."
until docker exec query-builder-system-db pg_isready -U qb_user -d query_builder_system; do
  echo "Waiting for system database..."
  sleep 2
done

until docker exec query-builder-client-db pg_isready -U qb_user -d query_builder_client; do
  echo "Waiting for client database..."
  sleep 2
done

echo "✅ Databases are ready!"

# Copy environment files if they don't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
fi

if [ ! -f packages/backend/.env ]; then
    echo "📝 Creating backend .env file..."
    cp packages/backend/.env.example packages/backend/.env
fi

if [ ! -f packages/frontend/.env ]; then
    echo "📝 Creating frontend .env file..."
    cp packages/frontend/.env.example packages/frontend/.env
fi

echo "🎉 Development environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Update database credentials in .env files if needed"
echo "2. Run 'npm run dev' to start the development servers"
echo "3. Visit http://localhost:3000 for the frontend"
echo "4. Visit http://localhost:3001/health for the backend health check"