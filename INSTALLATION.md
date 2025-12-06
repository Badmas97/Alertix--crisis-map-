# Alertrix Installation Guide

Complete step-by-step installation for all platforms.

## Table of Contents
1. [Windows Setup](#windows-setup)
2. [macOS Setup](#macos-setup)
3. [Linux Setup](#linux-setup)
4. [Docker Setup](#docker-setup)
5. [Troubleshooting](#troubleshooting)

## Windows Setup

### Prerequisites
- Python 3.11+ from [python.org](https://python.org)
- PostgreSQL or Neon account
- Git from [git-scm.com](https://git-scm.com)

### Step 1: Clone Repository

\`\`\`cmd
git clone https://github.com/yourusername/alertrix.git
cd alertrix
\`\`\`

### Step 2: Create Virtual Environment

\`\`\`cmd
python -m venv venv
venv\Scripts\activate
\`\`\`

### Step 3: Install Dependencies

\`\`\`cmd
pip install -r requirements.txt
\`\`\`

### Step 4: Setup Environment

\`\`\`cmd
copy .env.example .env
\`\`\`

Edit `.env` with your configuration.

### Step 5: Initialize Database

\`\`\`cmd
python scripts/init-db.py
\`\`\`

### Step 6: Run Server

\`\`\`cmd
flask run
\`\`\`

Access at **http://localhost:5000**

## macOS Setup

### Prerequisites
- Python 3.11+ from [python.org](https://python.org) or Homebrew
- PostgreSQL or Neon account
- Git (comes with Xcode)

### Installation

\`\`\`bash
# Install Python with Homebrew (optional)
brew install python@3.11

# Clone repository
git clone https://github.com/yourusername/alertrix.git
cd alertrix

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with DATABASE_URL

# Initialize database
python scripts/init-db.py

# Run server
flask run
\`\`\`

Access at **http://localhost:5000**

## Linux Setup

### Prerequisites
- Python 3.11+
- PostgreSQL or Neon account
- Git

### Debian/Ubuntu

\`\`\`bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python
sudo apt install -y python3.11 python3.11-venv python3-pip

# Clone repository
git clone https://github.com/yourusername/alertrix.git
cd alertrix

# Create virtual environment
python3.11 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with DATABASE_URL

# Initialize database
python scripts/init-db.py

# Run server
flask run
\`\`\`

Access at **http://localhost:5000**

## Docker Setup

### Prerequisites
- Docker & Docker Compose from [docker.com](https://docker.com)

### Quick Start

\`\`\`bash
# Clone repository
git clone https://github.com/yourusername/alertrix.git
cd alertrix

# Start containers
docker-compose up -d

# Initialize database
docker-compose exec backend python scripts/init-db.py

# Seed sample data (optional)
docker-compose exec backend python scripts/seed-data.py
\`\`\`

Access at **http://localhost:5000**

### Stop Containers

\`\`\`bash
docker-compose down

# Remove volumes too
docker-compose down -v
\`\`\`

## Database Configuration

### Option 1: Neon PostgreSQL (Recommended)

1. Create account at [neon.tech](https://neon.tech)
2. Create project
3. Copy connection string
4. Add to `.env`: `DATABASE_URL=postgresql://...`

### Option 2: Local PostgreSQL

\`\`\`bash
# macOS with Homebrew
brew install postgresql
brew services start postgresql

# Linux
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Create database
createdb alertrix_dev

# Update .env
DATABASE_URL=postgresql://localhost/alertrix_dev
\`\`\`

### Option 3: SQLite (Development Only)

\`\`\`bash
# Default, no setup needed
DATABASE_URL=sqlite:///alertrix.db
\`\`\`

## Verification

\`\`\`bash
# Check Flask
python -c "import flask; print(flask.__version__)"

# Check SQLAlchemy
python -c "import sqlalchemy; print(sqlalchemy.__version__)"

# Check database connection
python -c "from app import db; print('Database OK')"

# Visit application
# Open http://localhost:5000 in browser
\`\`\`

## Troubleshooting

### ModuleNotFoundError: No module named 'flask'

\`\`\`bash
# Activate virtual environment
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Reinstall requirements
pip install -r requirements.txt --force-reinstall
\`\`\`

### Address already in use (Port 5000)

\`\`\`bash
# macOS/Linux - Find and kill process
lsof -i :5000
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
\`\`\`

### Database connection refused

\`\`\`bash
# Test connection
psql $DATABASE_URL

# Check DATABASE_URL format
# Should be: postgresql://user:password@host:5432/database

# Verify PostgreSQL is running
pg_isready
\`\`\`

### Module 'torch' not found

\`\`\`bash
pip install torch --no-cache-dir
\`\`\`

## Next Steps

1. Follow [QUICK_START.md](QUICK_START.md) to run your first crisis report
2. Read [DEVELOPMENT.md](DEVELOPMENT.md) for development workflow
3. Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
4. Review [SECURITY.md](SECURITY.md) for best practices

## Getting Help

- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- Review [FAQ](#)
- Open [GitHub Issues](https://github.com/yourusername/alertrix/issues)
- Join [GitHub Discussions](https://github.com/yourusername/alertrix/discussions)

**You're ready to go!** 🚀
