from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
from extensions import db, socketio
from models import Report, Category, Vote, User
from nlp.classifier import classify_incident
import logging

logger = logging.getLogger(__name__)
reports_bp = Blueprint('reports', __name__)

@reports_bp.route('', methods=['GET'])
def get_reports():
    """Get all active reports"""
    try:
        reports = Report.query.filter(
            Report.status == 'active',
            Report.expires_at > datetime.utcnow()
        ).all()
        
        result = [{
            'id': r.id,
            'title': r.title,
            'description': r.description,
            'latitude': r.latitude,
            'longitude': r.longitude,
            'category': r.category.name,
            'confidence': r.confidence_score,
            'upvotes': r.upvotes,
            'downvotes': r.downvotes,
            'image_url': r.image_url,
            'created_at': r.created_at.isoformat(),
            'ai_classification': r.ai_classification,
            'is_flagged': r.is_flagged
        } for r in reports]
        
        return jsonify(result), 200
    except Exception as e:
        logger.error(f'Error fetching reports: {e}')
        return jsonify({'error': str(e)}), 500

@reports_bp.route('', methods=['POST'])
def create_report():
    """Create new crisis report"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['title', 'description', 'latitude', 'longitude', 'category_id']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Get or create anonymous user
        user = User.query.filter_by(username='anonymous').first()
        if not user:
            user = User(username='anonymous', email='anonymous@alertrix.local')
            db.session.add(user)
            db.session.commit()
        
        # Use AI classification if description provided
        ai_category, confidence = classify_incident(data['description'])
        
        # Create report
        report = Report(
            title=data['title'],
            description=data['description'],
            latitude=float(data['latitude']),
            longitude=float(data['longitude']),
            category_id=int(data['category_id']),
            user_id=user.id,
            image_url=data.get('image_url'),
            ai_classification=ai_category,
            confidence_score=confidence,
            is_flagged=confidence < 0.6
        )
        
        db.session.add(report)
        db.session.commit()
        
        # Broadcast to nearby users via WebSocket
        socketio.emit('new_report', {
            'id': report.id,
            'title': report.title,
            'latitude': report.latitude,
            'longitude': report.longitude,
            'category': report.category.name,
            'confidence': report.confidence_score
        }, room='global')
        
        return jsonify({
            'id': report.id,
            'message': 'Report created successfully'
        }), 201
        
    except Exception as e:
        logger.error(f'Error creating report: {e}')
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['GET'])
def get_report(report_id):
    """Get specific report"""
    try:
        report = Report.query.get(report_id)
        if not report or report.status != 'active':
            return jsonify({'error': 'Report not found'}), 404
        
        return jsonify({
            'id': report.id,
            'title': report.title,
            'description': report.description,
            'latitude': report.latitude,
            'longitude': report.longitude,
            'category': report.category.name,
            'confidence': report.confidence_score,
            'upvotes': report.upvotes,
            'downvotes': report.downvotes,
            'image_url': report.image_url,
            'created_at': report.created_at.isoformat(),
            'ai_classification': report.ai_classification,
            'is_flagged': report.is_flagged
        }), 200
        
    except Exception as e:
        logger.error(f'Error fetching report: {e}')
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['DELETE'])
def delete_report(report_id):
    """Delete report (soft delete)"""
    try:
        report = Report.query.get(report_id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        report.status = 'deleted'
        db.session.commit()
        
        return jsonify({'message': 'Report deleted'}), 200
    except Exception as e:
        logger.error(f'Error deleting report: {e}')
        return jsonify({'error': str(e)}), 500
