#!/bin/bash

set -e

echo "🚀 Alertrix Deployment Script"
echo "=============================="

# Get deployment type
if [ "$1" == "vercel" ]; then
    echo "📦 Deploying to Vercel..."
    
    # Check if vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
        echo "Installing Vercel CLI..."
        npm install -g vercel
    fi
    
    # Deploy
    vercel --prod
    
elif [ "$1" == "docker" ]; then
    echo "🐳 Building Docker image..."
    
    docker build -t alertrix:latest .
    echo "✅ Docker image built"
    echo "Run: docker-compose -f docker-compose.prod.yml up -d"
    
elif [ "$1" == "self-hosted" ]; then
    echo "🏠 Self-hosted deployment..."
    
    echo "1. Ensure you have SSH access to your server"
    echo "2. Run on server:"
    echo "   git clone <repo-url>"
    echo "   cd alertrix"
    echo "   docker-compose -f docker-compose.prod.yml up -d"
    
else
    echo "Usage: ./scripts/deploy.sh [vercel|docker|self-hosted]"
    exit 1
fi

echo ""
echo "✅ Deployment initiated!"
