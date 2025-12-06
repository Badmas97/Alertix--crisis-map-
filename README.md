# Alertrix - Community Crisis Reporting Platform

A real-time, community-driven crisis reporting platform built with Flask, PostgreSQL, AI/NLP classification, and interactive mapping for accurate emergency information delivery.

## Features

**Core Features**
- Interactive Map - Real-time crisis visualization with Leaflet.js and marker clustering
- Geolocation Alerts - Get notified of crises within 5km radius using Haversine distance
- AI Classification - Automatic incident categorization with BERT/DistilBERT confidence scoring
- Community Verification - Upvote/downvote system with auto-moderation thresholds
- Advanced Search - Location-based and category filtering with Nominatim API
- Web Notifications - Browser push notifications via Service Workers
- Real-Time Updates - WebSocket-powered live incident feeds using Socket.IO
- PWA Support - Offline functionality and background sync

## Tech Stack

**Backend**
- Framework: Flask 2.3.3 with Flask-SocketIO
- Database: PostgreSQL 15+ (via Neon) / SQLite for development
- ORM: SQLAlchemy
- AI/NLP: Transformers (BERT/DistilBERT) with zero-shot classification
- Server: Gunicorn with Eventlet workers

**Frontend**
- HTML5, CSS3, Vanilla JavaScript with Bootstrap 5
- Mapping: Leaflet.js with MarkerCluster
- Geosearch: Leaflet-Geosearch with Nominatim
- Real-Time: Socket.IO Client
- Notifications: Web Notifications API + Service Workers

**Infrastructure**
- Containerization: Docker & Docker Compose
- Deployment: Vercel, Heroku, AWS, or self-hosted
- Database: Neon PostgreSQL (managed)

## Prerequisites

- Python 3.11+
- PostgreSQL 15+ or Neon account
- Git
- (Optional: Docker for containerized setup)

## Quick Start

### Local Development (5 minutes)

\`\`\`bash
# Clone repository
git clone https://github.com/yourusername/alertrix.git
cd alertrix

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Initialize database
python scripts/init-db.py

# Run development server
flask run
\`\`\`

Access at **http://localhost:5000**

### Docker Setup

\`\`\`bash
docker-compose up -d
\`\`\`

Access at **http://localhost:5000**

## Installation

See [INSTALLATION.md](./INSTALLATION.md) for detailed setup instructions for all platforms.

## Project Structure

\`\`\`
alertrix/
├── app.py                    # Main Flask application
├── models.py                 # SQLAlchemy database models
├── config.py                 # Configuration classes
├── wsgi.py                   # Production WSGI entry point
├── requirements.txt          # Python dependencies
│
├── api/
│   ├── reports.py           # Crisis report CRUD endpoints
│   ├── categories.py        # Category management
│   ├── votes.py             # Community voting system
│   ├── search.py            # Search and filtering
│   └── notifications.py     # Push notifications
│
├── nlp/
│   └── classifier.py        # AI/NLP classification module
│
├── templates/
│   └── index.html           # Main HTML template
│
├── static/
│   ├── css/
│   │   └── style.css        # Application styling
│   └── js/
│       ├── app.js           # Main application logic
│       ├── map.js           # Map initialization
│       ├── reports.js       # Report management
│       ├── websocket.js     # WebSocket handler
│       ├── notifications.js # Notification system
│       └── service-worker.js# PWA support
│
├── scripts/
│   ├── init-db.py           # Database initialization
│   ├── seed-data.py         # Sample data seeding
│   └── setup.sh             # Setup automation
│
├── Dockerfile               # Docker configuration
├── docker-compose.yml       # Development Docker Compose
├── docker-compose.prod.yml  # Production Docker Compose
├── nginx.conf               # Nginx reverse proxy config
├── .env.example             # Environment template
├── .flaskenv                # Flask environment variables
└── .gitignore               # Git ignore rules
\`\`\`

## API Documentation

### Reports Endpoints
- `GET /api/reports` - Get all active reports
- `POST /api/reports` - Submit new crisis report
- `GET /api/reports/<id>` - Get report details
- `DELETE /api/reports/<id>` - Delete report

### Categories Endpoints
- `GET /api/categories` - Get all crisis categories

### Votes Endpoints
- `POST /api/votes` - Submit upvote/downvote

### Search Endpoints
- `GET /api/search?q=...&category=...&lat=...&lng=...&radius=...` - Search reports

### Notifications Endpoints
- `GET /api/notifications` - Get unread notifications

## Database Schema

### Reports Table
- id, title, description, latitude, longitude, category_id, user_id
- ai_classification, confidence_score, is_flagged
- upvotes, downvotes, status (active/hidden/deleted)
- image_url, created_at, expires_at (72 hours)

### Categories Table
- id, name (unique), description, color

### Votes Table
- id, user_id, report_id, vote_type (upvote/downvote), created_at
- Unique constraint on (user_id, report_id)

### Users & Notifications Tables
- Stores report authors and notification delivery

## Key Features

### Community Voting & Auto-Moderation
- 10+ downvotes: Flagged for review
- 20+ downvotes: Hidden from map
- 35+ downvotes: Deleted

### AI Classification
- BERT zero-shot classification
- Automatic incident categorization
- Confidence scoring (0-1)
- Fallback keyword matching

### Geolocation Features
- Haversine distance calculation
- 5km radius notification alerts
- Location-based search
- Map clustering for performance

### Real-Time Updates
- WebSocket events via Socket.IO
- 20-second polling fallback
- Location-based room subscriptions
- Live incident feeds

## Configuration

See [DEVELOPMENT.md](./DEVELOPMENT.md) for environment variables and configuration options.

## Deployment

### Production Deployment
See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Vercel deployment (1-click)
- Heroku deployment
- AWS Elastic Beanstalk
- Self-hosted (Docker/VPS)

### Scaling
- Multiple Gunicorn workers
- Database connection pooling
- Redis caching (optional)
- CDN for static assets
- Load balancer setup

## Performance

- Marker clustering for zoomed-out map views
- Efficient database indexing on location coordinates
- Connection pooling for PostgreSQL
- Service Worker caching
- Gzip compression

## Testing

\`\`\`bash
pip install -r scripts/requirements-dev.txt
pytest
\`\`\`

See [TESTING.md](./TESTING.md) for comprehensive testing guide.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

## Troubleshooting

Common issues and solutions are in [TROUBLESHOOTING.md](./TROUBLESHOOTING.md).

## Security

See [SECURITY.md](./SECURITY.md) for security best practices and guidelines.

## License

MIT License - See [LICENSE](./LICENSE) file for details.

## Support

- Documentation: [README.md](./README.md)
- Quick Start: [QUICK_START.md](./QUICK_START.md)
- Installation: [INSTALLATION.md](./INSTALLATION.md)
- Development: [DEVELOPMENT.md](./DEVELOPMENT.md)
- Deployment: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Issues: GitHub Issues
- Discussions: GitHub Discussions

## Roadmap

- Advanced heatmap analytics
- User authentication with JWT
- Report moderation dashboard
- Mobile app (React Native)
- Multi-language support
- Integration with emergency services
- Real-time crisis timeline
- Advanced ML model improvements

---

**Stay Alert. Stay Safe. Alertrix.**
