#!/usr/bin/env python
"""Initialize database with schema and sample categories"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models import Category, Icon

def init_database():
    """Initialize database and create tables"""
    with app.app_context():
        print("Creating database tables...")
        db.create_all()
        print("Database tables created successfully!")
        
        # Check if categories already exist
        if Category.query.first():
            print("Categories already exist, skipping seed data...")
            return
        
        print("Seeding default categories...")
        
        categories_data = [
            {
                'name': 'fire',
                'description': 'Fire and burn incidents',
                'color': '#FF4500',
                'emoji_icon': '🔥'
            },
            {
                'name': 'flood',
                'description': 'Water-related emergencies',
                'color': '#1E90FF',
                'emoji_icon': '🌊'
            },
            {
                'name': 'earthquake',
                'description': 'Seismic activity',
                'color': '#8B0000',
                'emoji_icon': '🌍'
            },
            {
                'name': 'accident',
                'description': 'Traffic and other accidents',
                'color': '#FF8C00',
                'emoji_icon': '🚗'
            },
            {
                'name': 'medical_emergency',
                'description': 'Medical emergencies',
                'color': '#00CED1',
                'emoji_icon': '🚑'
            },
            {
                'name': 'crime',
                'description': 'Criminal activity',
                'color': '#2F4F4F',
                'emoji_icon': '🚨'
            },
            {
                'name': 'protest',
                'description': 'Public protests and gatherings',
                'color': '#FFD700',
                'emoji_icon': '🛑'
            },
            {
                'name': 'power_outage',
                'description': 'Power outages',
                'color': '#696969',
                'emoji_icon': '💡'
            },
            {
                'name': 'gas_leak',
                'description': 'Gas or chemical leaks',
                'color': '#DC143C',
                'emoji_icon': '☠️'
            },
            {
                'name': 'hazmat',
                'description': 'Hazardous materials incident',
                'color': '#FF1493',
                'emoji_icon': '⚠️'
            },
            {
                'name': 'landslide',
                'description': 'Landslide and mudslide incidents',
                'color': '#8B4513',
                'emoji_icon': '🪨'
            },
            {
                'name': 'explosion',
                'description': 'Explosion incidents',
                'color': '#FF6347',
                'emoji_icon': '💥'
            }
        ]
        
        for cat_data in categories_data:
            category = Category(**cat_data)
            db.session.add(category)
        
        db.session.commit()
        print(f"Seeded {len(categories_data)} categories")
        print("Database initialization complete!")

if __name__ == '__main__':
    init_database()
