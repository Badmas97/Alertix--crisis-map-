try:
    from transformers import pipeline
    MODEL_AVAILABLE = True
except ImportError:
    MODEL_AVAILABLE = False

import logging

logger = logging.getLogger(__name__)

# Initialize classifier if available
classifier = None
if MODEL_AVAILABLE:
    try:
        classifier = pipeline("zero-shot-classification", 
                            model="facebook/bart-large-mnli")
    except Exception as e:
        logger.warning(f"Could not load transformer model: {e}")
        classifier = None

CRISIS_CATEGORIES = [
    "fire", "flood", "earthquake", "accident", "medical_emergency",
    "crime", "protest", "power_outage", "gas_leak", "hazmat", 
    "landslide", "explosion"
]

def classify_incident(description):
    """
    Classify incident using NLP
    Returns: (category, confidence_score)
    """
    if not description or len(description) < 3:
        return ("unknown", 0.0)
    
    try:
        if MODEL_AVAILABLE and classifier:
            result = classifier(description, CRISIS_CATEGORIES)
            category = result['labels'][0] if result['labels'] else 'unknown'
            score = result['scores'][0] if result['scores'] else 0.0
            return (category, float(score))
        else:
            # Fallback: keyword-based classification
            keywords = {
                "fire": ["fire", "burn", "smoke", "flame", "blaze"],
                "flood": ["flood", "water", "rain", "overflow", "submerged"],
                "earthquake": ["shake", "earthquake", "tremor", "seismic"],
                "accident": ["crash", "collision", "accident", "wreck", "impact"],
                "medical_emergency": ["injury", "medical", "ambulance", "emergency", "injured"],
                "landslide": ["landslide", "mudslide", "debris flow", "slope failure"],
                "explosion": ["explosion", "blast", "bomb", "explode", "detonate"]
            }
            
            desc_lower = description.lower()
            for category, words in keywords.items():
                if any(word in desc_lower for word in words):
                    return (category, 0.7)
            
            return ("unknown", 0.3)
            
    except Exception as e:
        logger.error(f"Classification error: {e}")
        return ("unknown", 0.0)
