from flask import Blueprint, request, jsonify
from extensions import db, socketio
from models import Notification, Report, User
from math import radians, cos, sin, asin, sqrt
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
notifications_bp = Blueprint('notifications', __name__)

def haversine(lat1, lng1, lat2, lng2):
    """Calculate distance between two coordinates using Haversine formula"""
    lon1, lat1, lon2, lat2 = map(radians, [lng1, lat1, lng2, lat2])
    dlon = lon2 - lon1
    dlat = lat2 - lat1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a))
    km = 6371 * c
    return km

@notifications_bp.route('', methods=['GET'])
def get_notifications():
    """Get unread notifications"""
    try:
        notifications = Notification.query.filter_by(is_read=False).all()
        result = [{
            'id': n.id,
            'message': n.message,
            'type': n.notification_type,
            'report_id': n.report_id,
            'distance_km': n.distance_km,
            'created_at': n.created_at.isoformat()
        } for n in notifications]
        return jsonify(result), 200
    except Exception as e:
        logger.error(f'Error fetching notifications: {e}')
        return jsonify({'error': str(e)}), 500

@notifications_bp.route('/<int:notification_id>/read', methods=['POST'])
def mark_as_read(notification_id):
    """Mark notification as read"""
    try:
        notification = Notification.query.get(notification_id)
        if not notification:
            return jsonify({'error': 'Notification not found'}), 404
        
        notification.is_read = True
        db.session.commit()
        return jsonify({'message': 'Marked as read'}), 200
    except Exception as e:
        logger.error(f'Error marking notification as read: {e}')
        return jsonify({'error': str(e)}), 500

@notifications_bp.route('/check-geofence', methods=['POST'])
def check_geofence():
    """Check if user is within geofence radius of new report and send notifications"""
    try:
        data = request.get_json()
        report_id = data.get('report_id')
        user_lat = data.get('latitude')
        user_lng = data.get('longitude')
        notification_radius = data.get('radius', 5.0)  # km
        
        report = Report.query.get(report_id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        distance = haversine(user_lat, user_lng, report.latitude, report.longitude)
        
        if distance <= notification_radius:
            notification = Notification(
                report_id=report_id,
                message=f"Crisis alert nearby: {report.title} ({distance:.1f} km away)",
                notification_type='critical' if report.confidence_score > 0.8 else 'warning',
                distance_km=distance
            )
            db.session.add(notification)
            db.session.commit()
            
            return jsonify({
                'within_geofence': True,
                'distance_km': distance,
                'notification_id': notification.id
            }), 201
        
        return jsonify({'within_geofence': False, 'distance_km': distance}), 200
        
    except Exception as e:
        logger.error(f'Error checking geofence: {e}')
        return jsonify({'error': str(e)}), 500
