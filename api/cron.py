from flask import Blueprint, jsonify
from extensions import db
from models import Report
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
cron_bp = Blueprint('cron', __name__)

@cron_bp.route('/cleanup-expired', methods=['POST'])
def cleanup_expired_reports():
    """Auto-expire and delete reports older than 72 hours"""
    try:
        now = datetime.utcnow()
        
        # Find expired reports
        expired_reports = Report.query.filter(
            Report.expires_at <= now,
            Report.status == 'active'
        ).all()
        
        count = 0
        for report in expired_reports:
            report.status = 'deleted'
            count += 1
        
        db.session.commit()
        
        logger.info(f'Cleanup complete: {count} reports expired and archived')
        return jsonify({
            'message': 'Cleanup complete',
            'expired_count': count
        }), 200
        
    except Exception as e:
        logger.error(f'Error in cleanup cron: {e}')
        return jsonify({'error': str(e)}), 500

@cron_bp.route('/verify-ai-low-confidence', methods=['POST'])
def verify_low_confidence():
    """Unflag reports with high upvotes despite low AI confidence"""
    try:
        # Reports with confidence < 0.6 but upvotes > 5 are verified
        flagged_reports = Report.query.filter(
            Report.is_flagged == True,
            Report.upvotes >= 5
        ).all()
        
        count = 0
        for report in flagged_reports:
            report.is_flagged = False
            count += 1
        
        db.session.commit()
        
        logger.info(f'Verified {count} flagged reports with community confirmation')
        return jsonify({
            'message': 'Verification complete',
            'verified_count': count
        }), 200
        
    except Exception as e:
        logger.error(f'Error in verification cron: {e}')
        return jsonify({'error': str(e)}), 500
