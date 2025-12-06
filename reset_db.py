from app import app
from extensions import db
# Import models to ensure SQLAlchemy knows what to create
from models import User, Report, Category, Vote, Notification, Icon

if __name__ == "__main__":
    with app.app_context():
        print("⚠️  Dropping all tables...")
        db.drop_all()
        print("✅  Tables dropped.")
        
        print("🏗️  Creating new tables...")
        db.create_all()
        print("✅  Database schema rebuilt successfully!")