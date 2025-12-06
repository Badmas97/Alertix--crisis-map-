# Alertrix Quick Start Guide

Get Alertrix running in 5 minutes.

## Option 1: Local Development (Fastest)

### Requirements
- Python 3.11+
- PostgreSQL or Neon account

### 5-Minute Setup

\`\`\`bash
# Clone
git clone https://github.com/yourusername/alertrix.git
cd alertrix

# Virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install
pip install -r requirements.txt

# Setup
cp .env.example .env
# Edit .env: add DATABASE_URL

# Database
python scripts/init-db.py

# Run
flask run
\`\`\`

**Done!** → http://localhost:5000

---

## Option 2: Docker (1 Command)

### Requirements
- Docker & Docker Compose

\`\`\`bash
git clone https://github.com/yourusername/alertrix.git
cd alertrix
docker-compose up -d
\`\`\`

**Done!** → http://localhost:5000

---

## Option 3: Heroku Deploy (1-Click)

### Requirements
- GitHub account
- Heroku account

1. Click "Deploy" on repository
2. Add `DATABASE_URL` environment variable
3. Deploy
4. Run: `heroku run python scripts/init-db.py`

**Done!** → Your Heroku URL

---

## First Time Checklist

- [ ] Clone repository
- [ ] Install dependencies
- [ ] Setup `.env`
- [ ] Initialize database
- [ ] Start server
- [ ] Open http://localhost:5000
- [ ] Report a test crisis
- [ ] Enable notifications

---

## Verify Installation

✅ Homepage loads
✅ "Report Crisis" button works
✅ Map displays OpenStreetMap
✅ Location search autocompletes
✅ No console errors

---

## Common Issues

| Problem | Fix |
|---------|-----|
| Port 5000 in use | `kill -9 $(lsof -t -i:5000)` |
| DATABASE_URL error | Check `.env` has correct URL |
| Map not showing | Clear cache, refresh |
| Build fails | `pip install -r requirements.txt --force-reinstall` |

---

## Next Steps

- Read [README.md](README.md) for full docs
- Check [DEVELOPMENT.md](DEVELOPMENT.md) for dev workflow
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production

**Questions?** Check docs or open GitHub issue.

**Happy reporting!** 🚨
