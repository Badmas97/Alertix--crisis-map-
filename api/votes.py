from flask import Blueprint, request, jsonify
from extensions import db
from models import Report, Vote, User
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
votes_bp = Blueprint('votes', __name__)

@votes_bp.route('', methods=['POST'])
def create_vote():
    """Create upvote or downvote"""
    try:
        data = request.get_json()
        report_id = data.get('report_id')
        vote_type = data.get('vote_type')  # upvote or downvote
        
        if not report_id or not vote_type:
            return jsonify({'error': 'Missing fields'}), 400
        
        report = Report.query.get(report_id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        # Get or create anonymous user
        user = User.query.filter_by(username='anonymous').first()
        if not user:
            user = User(username='anonymous', email='anonymous@alertrix.local')
            db.session.add(user)
            db.session.commit()
        
        # Check if user already voted
        existing_vote = Vote.query.filter_by(
            user_id=user.id,
            report_id=report_id
        ).first()
        
        if existing_vote:
            # Remove old vote
            db.session.delete(existing_vote)
        
        # Create new vote
        vote = Vote(
            user_id=user.id,
            report_id=report_id,
            vote_type=vote_type
        )
        db.session.add(vote)
        
        # Update report vote counts
        if vote_type == 'upvote':
            report.upvotes += 1
        elif vote_type == 'downvote':
            report.downvotes += 1
        
        # Auto-moderation thresholds
        if report.downvotes >= 35:
            report.status = 'deleted'
        elif report.downvotes >= 20:
            report.status = 'hidden'
        elif report.downvotes >= 10:
            report.is_flagged = True
        
        db.session.commit()
        
        return jsonify({
            'upvotes': report.upvotes,
            'downvotes': report.downvotes,
            'status': report.status
        }), 201
        
    except Exception as e:
        logger.error(f'Error creating vote: {e}')
        return jsonify({'error': str(e)}), 500
