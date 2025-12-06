from flask import Blueprint, request, jsonify
from extensions import db
from models import Report
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)
search_bp = Blueprint('search', __name__)

@search_bp.route('', methods=['GET'])
def search_reports():
    """Search reports by location, category, or text"""
    try:
        query = Report.query.filter(Report.status == 'active')
        
        # Text search
        text = request.args.get('q')
        if text:
            query = query.filter(
                (Report.title.ilike(f'%{text}%')) |
                (Report.description.ilike(f'%{text}%'))
            )
        
        # Category filter
        category = request.args.get('category')
        if category:
            query = query.filter(Report.category.has(name=category))
        
        # Location-based search (radius in km)
        lat = request.args.get('lat', type=float)
        lng = request.args.get('lng', type=float)
        radius = request.args.get('radius', 5, type=float)
        
        if lat and lng:
            # Haversine distance calculation
            from math import radians, cos, sin, asin, sqrt
            
            def haversine(lat1, lng1, lat2, lng2):
                lon1, lat1, lon2, lat2 = map(radians, [lng1, lat1, lng2, lat2])
                dlon = lon2 - lon1
                dlat = lat2 - lat1
                a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
                c = 2 * asin(sqrt(a))
                km = 6371 * c
                return km
            
            results = []
            for report in query.all():
                distance = haversine(lat, lng, report.latitude, report.longitude)
                if distance <= radius:
                    results.append(report)
            query = results
        else:
            query = query.all()
        
        result = [{
            'id': r.id,
            'title': r.title,
            'description': r.description,
            'latitude': r.latitude,
            'longitude': r.longitude,
            'category': r.category.name,
            'upvotes': r.upvotes,
            'downvotes': r.downvotes
        } for r in (query if isinstance(query, list) else query.all())]
        
        return jsonify(result), 200
        
    except Exception as e:
        logger.error(f'Error searching reports: {e}')
        return jsonify({'error': str(e)}), 500
