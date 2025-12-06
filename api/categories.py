from flask import Blueprint, jsonify
from extensions import db
from models import Category
import logging

logger = logging.getLogger(__name__)
categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
def get_categories():
    """Get all categories"""
    try:
        categories = Category.query.all()
        result = [{
            'id': c.id,
            'name': c.name,
            'description': c.description,
            'color': c.color,
            'icon': c.icon.svg_data if c.icon else None
        } for c in categories]
        return jsonify(result), 200
    except Exception as e:
        logger.error(f'Error fetching categories: {e}')
        return jsonify({'error': str(e)}), 500
