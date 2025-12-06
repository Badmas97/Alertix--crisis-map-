from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from datetime import datetime
import os
import logging

# Load environment variables
load_dotenv()

# Import extensions
from extensions import db, socketio

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'alertrix-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///alertrix.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
db.init_app(app)
socketio.init_app(app)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import models
from models import User, Report, Category, Vote, Notification, Icon

# Import blueprints
from api.reports import reports_bp
from api.categories import categories_bp
from api.votes import votes_bp
from api.search import search_bp
from api.notifications import notifications_bp
from api.cron import cron_bp

# Register blueprints
app.register_blueprint(reports_bp, url_prefix='/api/reports')
app.register_blueprint(categories_bp, url_prefix='/api/categories')
app.register_blueprint(votes_bp, url_prefix='/api/votes')
app.register_blueprint(search_bp, url_prefix='/api/search')
app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
app.register_blueprint(cron_bp, url_prefix='/api/cron')

# SocketIO events
@socketio.on('connect')
def handle_connect():
    logger.info(f'Client connected: {request.sid}')
    socketio.emit('connection_response', {'data': 'Connected to Alertrix'})

@socketio.on('disconnect')
def handle_disconnect():
    logger.info(f'Client disconnected: {request.sid}')

@socketio.on('join_location')
def on_join_location(data):
    location = data.get('location')
    socketio.join_room(location)
    socketio.emit('status', {'msg': f'User joined location {location}'})

@socketio.on('leave_location')
def on_leave_location(data):
    location = data.get('location')
    socketio.leave_room(location)
    socketio.emit('status', {'msg': f'User left location {location}'})

# Frontend routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/health')
def health():
    return jsonify({'status': 'healthy', 'timestamp': datetime.utcnow().isoformat()})

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    logger.error(f'Internal error: {error}')
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # Turn off debug mode and reloader to prevent the crash loop
socketio.run(app, debug=False, use_reloader=False, host='0.0.0.0', port=5000)
   # socketio.run(app, debug=True, host='0.0.0.0', port=5000)
