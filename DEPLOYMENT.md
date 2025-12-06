# Alertrix Deployment Guide

Complete guide for deploying Alertrix to production environments.

## Quick Start

Choose your deployment method:
- Vercel (easiest, recommended)
- Docker (self-hosted, full control)
- Heroku (simple, managed)
- AWS (scalable, enterprise)

## Vercel Deployment (Recommended for Flask)

**Note**: Vercel primarily supports Node.js. For Flask, use Docker deployment or alternative hosting.

### Alternative: Railway, Render, or Fly.io

These platforms have better Flask support:

1. Go to [Railway.app](https://railway.app) or [Render.com](https://render.com)
2. Create account with GitHub
3. New project → Select your repository
4. Add environment variables:
   - `SECRET_KEY` - Generate with: `python -c "import secrets; print(secrets.token_urlsafe(32))"`
   - `DATABASE_URL` - From Neon PostgreSQL
   - `FLASK_ENV` - Set to `production`
5. Deploy

## Docker Deployment (Recommended)

### Prerequisites
- Docker & Docker Compose
- VPS or server (DigitalOcean, AWS, Linode, etc.)

### Step 1: Prepare Server

\`\`\`bash
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Docker
apt install -y docker.io docker-compose

# Start Docker
systemctl start docker
systemctl enable docker
\`\`\`

### Step 2: Clone Repository

\`\`\`bash
cd /opt
git clone https://github.com/yourusername/alertrix.git
cd alertrix
\`\`\`

### Step 3: Configure Environment

\`\`\`bash
cp .env.example .env.production

# Edit environment variables
nano .env.production
\`\`\`

Set:
\`\`\`
FLASK_ENV=production
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://user:pass@host/alertrix
DEBUG=False
\`\`\`

### Step 4: Deploy with Docker

\`\`\`bash
docker-compose -f docker-compose.prod.yml up -d

# Initialize database
docker-compose exec backend python scripts/init-db.py
\`\`\`

### Step 5: Setup SSL with Nginx

\`\`\`bash
# Install Nginx
apt install -y nginx certbot python3-certbot-nginx

# Get SSL certificate
certbot certonly --standalone -d yourdomain.com

# Configure Nginx (use nginx.conf from repo)
cp nginx.conf /etc/nginx/nginx.conf
nginx -t
systemctl restart nginx
\`\`\`

## Heroku Deployment

### Step 1: Create Heroku App

\`\`\`bash
brew install heroku/brew/heroku
heroku login

heroku create alertrix
\`\`\`

### Step 2: Add PostgreSQL

\`\`\`bash
heroku addons:create heroku-postgresql:standard-0
\`\`\`

### Step 3: Set Environment Variables

\`\`\`bash
heroku config:set FLASK_ENV=production
heroku config:set SECRET_KEY=your-secret-key
heroku config:set DEBUG=False
\`\`\`

### Step 4: Deploy

\`\`\`bash
git push heroku main
\`\`\`

### Step 5: Initialize Database

\`\`\`bash
heroku run python scripts/init-db.py
\`\`\`

## AWS Elastic Beanstalk

### Step 1: Install EB CLI

\`\`\`bash
pip install awsebcli
\`\`\`

### Step 2: Initialize

\`\`\`bash
eb init -p python-3.11 alertrix
eb create alertrix-env
\`\`\`

### Step 3: Deploy

\`\`\`bash
eb deploy
\`\`\`

## Environment Variables

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - Flask secret key (generate: `python -c "import secrets; print(secrets.token_urlsafe(32))"`)
- `FLASK_ENV` - Set to `production`

### Optional
- `DEBUG` - Set to `False` in production
- `USE_AI_MODEL` - Set to `True` to enable AI classification
- `MAX_CONTENT_LENGTH` - Max file upload size (default: 16MB)

## Database Setup

### Neon PostgreSQL (Recommended)

1. Create account at [neon.tech](https://neon.tech)
2. Create project
3. Copy connection string
4. Set `DATABASE_URL` in environment

### Self-Hosted PostgreSQL

\`\`\`bash
# Create database
createdb alertrix

# Create user
psql -c "CREATE USER alertrix WITH PASSWORD 'secure-password';"

# Grant privileges
psql -c "GRANT ALL PRIVILEGES ON DATABASE alertrix TO alertrix;"

# Connection string
postgresql://alertrix:secure-password@localhost/alertrix
\`\`\`

## Monitoring & Maintenance

### Application Logs
\`\`\`bash
# Docker logs
docker logs alertrix-backend -f

# Or tail Gunicorn logs
tail -f /var/log/alertrix/access.log
\`\`\`

### Database Backups

**Neon** - Automatic daily backups (check console)

**Self-hosted**:
\`\`\`bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
\`\`\`

### Health Checks

\`\`\`bash
curl https://yourdomain.com/api/health
# Should return: {"status": "healthy", "timestamp": "..."}
\`\`\`

## Scaling

### Horizontal Scaling
- Use load balancer (AWS ELB, Nginx)
- Run multiple Gunicorn workers: `gunicorn -w 4`
- Shared PostgreSQL database

### Vertical Scaling
- Upgrade server resources
- Increase Gunicorn workers
- Enable connection pooling
- Add Redis for caching

## SSL/TLS

### Let's Encrypt (Free)

\`\`\`bash
certbot certonly --standalone -d yourdomain.com
certbot renew  # Auto-renew via cron
\`\`\`

### Enforce HTTPS

Update Flask:
\`\`\`python
@app.before_request
def https_redirect():
    if os.environ.get('FLASK_ENV') == 'production':
        if not request.is_secure:
            url = request.url.replace('http://', 'https://', 1)
            return redirect(url, code=301)
\`\`\`

## Troubleshooting

### Application won't start
- Check logs: `docker logs alertrix-backend`
- Verify environment variables are set
- Check database connection

### High memory usage
- Reduce Gunicorn workers
- Check for memory leaks
- Monitor with: `docker stats`

### Database connection errors
- Verify DATABASE_URL format
- Check IP whitelist (Neon)
- Test: `psql $DATABASE_URL`

### Slow performance
- Enable query logging
- Check database indexes
- Use CDN for static files
- Implement caching (Redis)

## Support

For deployment issues:
- Check logs first
- Review Docker health checks
- Test locally with same config
- Open GitHub issue with logs
