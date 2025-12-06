#!/bin/bash


set -e

echo "🚀 Alertrix Setup Script"
echo "========================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.11+"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | awk '{print $2}')
echo "✅ Python $PYTHON_VERSION"

# Check if venv exists
if [ ! -d "venv" ]; then
    echo ""
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi

# Activate virtual environment
echo ""
echo "🔄 Activating virtual environment..."
source venv/bin/activate || . venv/Scripts/activate

# Upgrade pip
echo ""
echo "📦 Upgrading pip..."
pip install --upgrade pip setuptools wheel

# Install dependencies
echo ""
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your configuration"
fi

# Create .flaskenv if it doesn't exist
if [ ! -f .flaskenv ]; then
    echo "📝 Creating .flaskenv file..."
    cp -n .flaskenv 2>/dev/null || echo 'FLASK_APP=app.py
FLASK_ENV=development' > .flaskenv
fi

# Check database
echo ""
echo "🔍 Checking database configuration..."
if grep -q "DATABASE_URL=sqlite" .env; then
    echo "✅ Using SQLite (development)"
elif grep -q "DATABASE_URL=postgresql" .env; then
    echo "✅ Using PostgreSQL"
else
    echo "⚠️  DATABASE_URL not properly configured"
fi

# Initialize database
echo ""
echo "🗄️  Initializing database..."
python scripts/init-db.py

# Seed sample data (optional)
read -p "Would you like to seed sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📊 Seeding sample data..."
    python scripts/seed-data.py
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Activate virtual environment: source venv/bin/activate"
echo "2. Edit .env if needed"
echo "3. Run: flask run"
echo "4. Open: http://localhost:5000"
echo ""
