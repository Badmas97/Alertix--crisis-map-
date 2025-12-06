# extensions.py
from flask_sqlalchemy import SQLAlchemy
from flask_socketio import SocketIO

# Initialize the extensions without binding them to the app yet
db = SQLAlchemy()
socketio = SocketIO(cors_allowed_origins="*")