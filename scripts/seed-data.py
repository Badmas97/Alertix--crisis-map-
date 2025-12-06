#!/usr/bin/env python
"""Seed sample data for testing"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models import User, Category, Report
from datetime import datetime, timedelta
import random

def seed_sample_data():
    """Add sample reports for testing"""
    with app.app_context():
        print("Seeding sample data...")
        
        # Get or create anonymous user
        user = User.query.filter_by(username='anonymous').first()
        if not user:
            user = User(username='anonymous', email='anonymous@alertrix.local')
            db.session.add(user)
            db.session.commit()
        
        # Get categories
        categories = Category.query.all()
        if not categories:
            print("No categories found. Run init-db.py first!")
            return
        
        # Sample locations (lat, lng)
        locations = [
            (40.7128, -74.0060),   # NYC
            (34.0522, -118.2437),  # LA
            (41.8781, -87.6298),   # Chicago
            (29.7604, -95.3698),   # Houston
            (33.7490, -84.3880),   # Atlanta
        ]
        
        # Sample descriptions
        descriptions = [
            "Large fire reported in commercial district",
            "Flooding in residential area after heavy rain",
            "Multiple car accident on highway",
            "Person requiring immediate medical assistance",
            "Police activity in downtown area",
            "Power outage affecting several blocks",
            "Gas smell reported near residential complex",
            "Minor accident at intersection",
            "Street protest gathering in city center",
            "Water main break causing flooding"
        ]
        
        for i in range(20):
            lat, lng = random.choice(locations)
            lat += random.uniform(-0.1, 0.1)
            lng += random.uniform(-0.1, 0.1)
            
            category = random.choice(categories)
            
            report = Report(
                title=f"Crisis Report #{i+1}",
                description=random.choice(descriptions),
                latitude=lat,
                longitude=lng,
                category_id=category.id,
                user_id=user.id,
                ai_classification=category.name,
                confidence_score=random.uniform(0.65, 0.99),
                upvotes=random.randint(0, 20),
                downvotes=random.randint(0, 5),
                is_flagged=random.choice([True, False]),
                created_at=datetime.utcnow() - timedelta(minutes=random.randint(1, 480))
            )
            db.session.add(report)
        
        db.session.commit()
        print("Sample data seeded successfully!")

if __name__ == '__main__':
    seed_sample_data()
