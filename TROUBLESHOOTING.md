# Troubleshooting Guide

## Common Issues

### Flask Not Starting

**Error**: \`Address already in use\`

Solution:
\`\`\`bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
\`\`\`

**Error**: \`ModuleNotFoundError: No module named 'flask'\`

Solution:
\`\`\`bash
# Ensure virtual environment is activated
source venv/bin/activate  # Linux/macOS
venv\Scripts\activate     # Windows

# Reinstall requirements
pip install -r requirements.txt
\`\`\`

### Database Issues

**Error**: \`Can't connect to database\`

Solution:
\`\`\`bash
# Check PostgreSQL is running
psql -U postgres

# Test connection string
psql postgresql://user:pass@host/database

# Check .env has correct DATABASE_URL
cat .env | grep DATABASE_URL
\`\`\`

**Error**: \`FATAL: role "alertrix" does not exist\`

Solution (PostgreSQL):
\`\`\`sql
CREATE USER alertrix WITH PASSWORD 'password';
CREATE DATABASE alertrix OWNER alertrix;
GRANT ALL PRIVILEGES ON DATABASE alertrix TO alertrix;
\`\`\`

### AI Model Issues

**Error**: \`OSError: Can't find a cached version of facebook/bart-large-mnli\`

Solution:
\`\`\`bash
# Pre-download model
python -c "from transformers import pipeline; pipeline('zero-shot-classification', model='facebook/bart-large-mnli')"

# Or disable AI in .env
USE_AI_MODEL=False
\`\`\`

**Error**: \`CUDA out of memory\`

Solution:
- Reduce batch size
- Use CPU instead (add to .env: \`USE_GPU=False\`)
- Use smaller model (distilbert-base-mnli)

### WebSocket Issues

**Error**: \`WebSocket connection failed\`

Solution:
\`\`\`python
# Check Socket.IO is initialized in app.py
from flask_socketio import SocketIO
socketio = SocketIO(app)

# Ensure eventlet is installed
pip install eventlet
\`\`\`

### Frontend Issues

**Map not loading**
- Check Leaflet.js CDN link
- Verify browser console for errors
- Check API keys if using premium tiles

**Reports not displaying**
- Check API endpoint is accessible
- Verify network tab in DevTools
- Check server logs for errors

### Docker Issues

**Error**: \`Cannot connect to Docker daemon\`

Solution:
- Ensure Docker is running
- On Mac/Windows: Start Docker Desktop
- On Linux: \`sudo systemctl start docker\`

**Error**: \`Port 5432 already in use\`

Solution:
\`\`\`bash
# Stop existing container
docker stop <container-id>

# Or use different port
docker-compose -p alertrix-dev up
\`\`\`

### Performance Issues

**Slow Map Loading**
- Reduce number of markers displayed
- Implement pagination
- Use marker clustering (already implemented)
- Optimize database queries

**High Memory Usage**
- Check for memory leaks in JavaScript
- Limit WebSocket connections
- Implement garbage collection

### Deployment Issues

**502 Bad Gateway (Nginx)**
- Check Flask backend is running
- Verify proxy_pass configuration
- Check logs: \`docker logs <container-id>\`

**SSL Certificate Issues**
- Verify certificate paths in nginx.conf
- Check certificate is valid: \`openssl x509 -in cert.pem -text\`
- Renew with Let's Encrypt: \`certbot renew\`

## Debugging Tools

### Flask Shell
\`\`\`bash
flask shell

>>> from models import Report
>>> Report.query.all()
\`\`\`

### Database Shell
\`\`\`bash
# Connect to database
psql postgresql://user:pass@host/database

# List tables
\d

# Query data
SELECT * FROM reports;
\`\`\`

### Network Debugging
- Browser DevTools (F12)
- Network tab for API calls
- Console for JavaScript errors
- Application tab for storage/cookies

### Server Logs
\`\`\`bash
# Development
flask run  # Logs print to console

# Production with Docker
docker logs alertrix-backend

# Tail logs
docker logs -f alertrix-backend
\`\`\`

## Getting Help

1. Check logs first
2. Search documentation
3. Open GitHub issue with:
   - Error message
   - Steps to reproduce
   - Environment (OS, Python version, etc.)
   - Relevant logs

4. Contact: support@alertrix.dev
\`\`\`
