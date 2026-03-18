#!/bin/bash

# Kenya Farm E-Commerce - Quick Setup Script
# This script sets up the development environment

set -e

echo "🌾 Kenya Farm E-Commerce - Setup Script"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) detected${NC}"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker is not installed${NC}"
    echo "Docker is required for PostgreSQL, Redis, and Elasticsearch"
    echo "Install from https://docs.docker.com/get-docker/"
    exit 1
fi

echo -e "${GREEN}✅ Docker $(docker -v | cut -d ' ' -f3 | cut -d ',' -f1) detected${NC}"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker Compose is not installed${NC}"
    echo "Install from https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✅ Docker Compose detected${NC}"
echo ""

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install service dependencies
echo ""
echo "📦 Installing service dependencies..."

services=(
    "packages/shared"
    "services/gateway"
    "services/auth"
    "services/products"
    "services/cart"
    "services/inventory"
    "services/orders"
    "services/payments"
    "services/search"
    "services/notifications"
    "scripts"
)

for service in "${services[@]}"; do
    if [ -d "$service" ]; then
        echo "  → Installing $service..."
        (cd "$service" && npm install)
    fi
done

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
if [ -d "frontend" ]; then
    (cd frontend && npm install)
fi

# Setup environment files
echo ""
echo "🔧 Setting up environment files..."

setup_env_file() {
    local dir=$1
    if [ -f "$dir/.env.example" ] && [ ! -f "$dir/.env" ]; then
        cp "$dir/.env.example" "$dir/.env"
        echo -e "  ${GREEN}✅ Created $dir/.env${NC}"
    fi
}

for service in "${services[@]}"; do
    setup_env_file "$service"
done

setup_env_file "frontend"

# Start Docker containers
echo ""
echo "🐳 Starting Docker containers..."
docker-compose up -d

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if PostgreSQL is ready
echo "  → Checking PostgreSQL..."
until docker-compose exec -T postgres pg_isready -U ecommerce > /dev/null 2>&1; do
    echo "    Waiting for PostgreSQL..."
    sleep 2
done
echo -e "  ${GREEN}✅ PostgreSQL is ready${NC}"

# Check if Redis is ready
echo "  → Checking Redis..."
until docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; do
    echo "    Waiting for Redis..."
    sleep 2
done
echo -e "  ${GREEN}✅ Redis is ready${NC}"

# Check if Elasticsearch is ready
echo "  → Checking Elasticsearch..."
until curl -s http://localhost:9200 > /dev/null 2>&1; do
    echo "    Waiting for Elasticsearch..."
    sleep 2
done
echo -e "  ${GREEN}✅ Elasticsearch is ready${NC}"

# Run database migrations
echo ""
echo "🗄️  Running database migrations..."

migration_services=(
    "services/auth"
    "services/products"
    "services/inventory"
    "services/orders"
    "services/payments"
)

for service in "${migration_services[@]}"; do
    if [ -f "$service/src/db/init.ts" ]; then
        echo "  → Migrating $service..."
        (cd "$service" && npm run migrate 2>/dev/null || echo "    Migration script not found, skipping...")
    fi
done

# Seed products
echo ""
echo "🌱 Seeding products..."
(cd scripts && npm run seed)

# Build services
echo ""
echo "🔨 Building services..."
for service in "${services[@]}"; do
    if [ -d "$service" ] && [ -f "$service/tsconfig.json" ]; then
        echo "  → Building $service..."
        (cd "$service" && npm run build 2>/dev/null || echo "    Build script not found, skipping...")
    fi
done

# Create logs directory
mkdir -p logs

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "🚀 To start the development servers:"
echo ""
echo "  Backend services:"
echo "    npm run dev:gateway    # API Gateway (port 3000)"
echo "    npm run dev:auth       # Auth Service (port 3001)"
echo "    npm run dev:products   # Products Service (port 3002)"
echo "    npm run dev:cart       # Cart Service (port 3003)"
echo "    npm run dev:inventory  # Inventory Service (port 3004)"
echo "    npm run dev:orders     # Orders Service (port 3005)"
echo "    npm run dev:payments   # Payments Service (port 3006)"
echo "    npm run dev:search     # Search Service (port 3007)"
echo "    npm run dev:notifications # Notifications Service (port 3008)"
echo ""
echo "  Frontend:"
echo "    cd frontend && npm run dev  # Frontend (port 3001)"
echo ""
echo "  Or use PM2 to run all services:"
echo "    pm2 start ecosystem.config.js"
echo ""
echo "📚 Documentation:"
echo "  - Getting Started: GETTING_STARTED.md"
echo "  - Deployment Guide: DEPLOYMENT_GUIDE.md"
echo "  - Final Summary: FINAL_SUMMARY.md"
echo ""
echo "🌐 Access points:"
echo "  - API Gateway: http://localhost:3000"
echo "  - Frontend: http://localhost:3001"
echo "  - PostgreSQL: localhost:5432"
echo "  - Redis: localhost:6379"
echo "  - Elasticsearch: http://localhost:9200"
echo ""
echo -e "${GREEN}Happy coding! 🎉${NC}"
