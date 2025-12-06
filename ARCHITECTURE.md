# Alertrix Architecture

## System Overview

Alertrix is a full-stack crisis reporting platform with the following architecture:

\`\`\`
┌─────────────────┐
│   Web Browser   │
│  (HTML/CSS/JS)  │
└────────┬────────┘
         │
    ┌────▼──────────────────────────────┐
    │  Leaflet.js + Bootstrap UI        │
    │  - Interactive Map                │
    │  - Report Forms                   │
    │  - Notification Center            │
    └────┬──────────────────────────────┘
         │
    WebSocket/HTTP
         │
    ┌────▼────────────────────────────────────┐
    │     Flask Backend (Python)              │
    │  ┌──────────────────────────────────┐   │
    │  │  API Routes                      │   │
    │  │  - /api/reports                  │   │
    │  │  - /api/votes                    │   │
    │  │  - /api/search                   │   │
    │  └──────────────────────────────────┘   │
    │  ┌──────────────────────────────────┐   │
    │  │  WebSocket Events                │   │
    │  │  - new_report                    │   │
    │  │  - location_updates              │   │
    │  └──────────────────────────────────┘   │
    │  ┌──────────────────────────────────┐   │
    │  │  NLP Classification Module       │   │
    │  │  - BERT/DistilBERT models       │   │
    │  │  - Zero-shot classification     │   │
    │  └──────────────────────────────────┘   │
    └────┬────────────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │  PostgreSQL Database (Neon)       │
    │  - Users                          │
    │  - Reports                        │
    │  - Categories                     │
    │  - Votes                          │
    │  - Notifications                  │
    └───────────────────────────────────┘
\`\`\`

## Component Architecture

### Frontend Components

**Map Component**
- Leaflet.js-based interactive map
- Marker clustering for performance
- Real-time marker updates
- GeoSearch integration

**Report Modal**
- Form validation
- File upload
- AI confidence feedback
- Location auto-fill

**Notification System**
- Push notifications via Web API
- In-app notification center
- Service Worker for background sync

**Search & Filter**
- Text search with Nominatim
- Category filtering
- Radius-based location search
- Real-time results

### Backend Components

**API Layer**
- RESTful endpoints using Flask blueprints
- CORS support
- Error handling
- Input validation

**Database Layer**
- SQLAlchemy ORM
- PostgreSQL support
- Relationship management
- Query optimization

**WebSocket Layer**
- Socket.IO for real-time updates
- Location-based rooms
- Event broadcasting
- Connection management

**AI/NLP Layer**
- Transformers library integration
- BERT zero-shot classification
- Confidence scoring
- Fallback keyword matching

**Service Layer**
- User management
- Report CRUD operations
- Vote tracking
- Notification delivery

## Data Models

### User
\`\`\`python
- id (Integer, PK)
- username (String, Unique)
- email (String, Unique)
- created_at (DateTime)
\`\`\`

### Category
\`\`\`python
- id (Integer, PK)
- name (String, Unique)
- description (String)
- color (String)
\`\`\`

### Report
\`\`\`python
- id (Integer, PK)
- title (String)
- description (Text)
- latitude (Float)
- longitude (Float)
- category_id (FK)
- user_id (FK)
- ai_classification (String)
- confidence_score (Float)
- is_flagged (Boolean)
- upvotes (Integer)
- downvotes (Integer)
- status (String: active/hidden/deleted)
- created_at (DateTime)
- expires_at (DateTime)
\`\`\`

### Vote
\`\`\`python
- id (Integer, PK)
- user_id (FK)
- report_id (FK)
- vote_type (String: upvote/downvote)
- created_at (DateTime)
- Unique(user_id, report_id)
\`\`\`

### Notification
\`\`\`python
- id (Integer, PK)
- report_id (FK)
- message (String)
- notification_type (String)
- is_read (Boolean)
- created_at (DateTime)
\`\`\`

## API Endpoints

### Reports
- `GET /api/reports` - List all active reports
- `POST /api/reports` - Create new report
- `GET /api/reports/<id>` - Get report details
- `DELETE /api/reports/<id>` - Delete report

### Categories
- `GET /api/categories` - List all categories

### Votes
- `POST /api/votes` - Create vote

### Search
- `GET /api/search?q=...&category=...&lat=...&lng=...&radius=...` - Search reports

### Notifications
- `GET /api/notifications` - Get unread notifications

## WebSocket Events

**Client → Server**
- `connect` - Connect to server
- `disconnect` - Disconnect from server
- `join_location` - Join location room
- `leave_location` - Leave location room

**Server → Client**
- `connection_response` - Connection confirmation
- `new_report` - New report broadcast
- `report_updated` - Report update broadcast
- `status` - Status message

## Auto-Moderation System

Vote-based auto-moderation with thresholds:

\`\`\`python
if downvotes >= 35:
    status = 'deleted'
elif downvotes >= 20:
    status = 'hidden'
elif downvotes >= 10:
    is_flagged = True
\`\`\`

## Caching Strategy

- Frontend: Browser local storage
- Backend: Redis (optional)
- Database: Query optimization
- CDN: Static assets

## Performance Optimizations

1. **Database**
   - Indexed queries
   - Connection pooling
   - Query optimization

2. **Frontend**
   - Lazy loading
   - Marker clustering
   - Efficient re-renders

3. **API**
   - Pagination
   - Compression
   - Rate limiting (recommended)

## Security Considerations

1. **Input Validation**
   - Server-side validation
   - SQL injection prevention
   - XSS protection

2. **Authentication** (Future)
   - JWT tokens
   - Session management
   - Role-based access

3. **Data Protection**
   - HTTPS/SSL
   - Environment variables for secrets
   - CORS configuration

## Scalability

1. **Horizontal Scaling**
   - Load balancer for multiple instances
   - Shared PostgreSQL database
   - Redis for session management

2. **Vertical Scaling**
   - Increased server resources
   - Database optimization
   - Connection pooling

3. **Database Scaling**
   - Read replicas
   - Sharding (future)
   - Caching layer (Redis)

## Deployment Architecture

\`\`\`
┌──────────────────────┐
│  Load Balancer       │
│  (Optional)          │
└──────────┬───────────┘
           │
    ┌──────┴──────┐
    │             │
┌───▼─────┐  ┌────▼────┐
│ Flask   │  │ Flask    │
│ App 1   │  │ App 2    │
└───┬─────┘  └────┬─────┘
    │             │
    └──────┬──────┘
           │
    ┌──────▼────────────┐
    │ PostgreSQL        │
    │ (Primary)         │
    └───────────────────┘
\`\`\`

## Monitoring & Logging

- Application logs: Flask logging
- Error tracking: Sentry (optional)
- Performance monitoring: New Relic (optional)
- Health checks: `/api/health` endpoint
