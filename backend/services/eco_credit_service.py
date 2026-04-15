import math
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ecostream_user.db')

# Material dictionary mapping broad YOLO COCO classes/concepts to our system
MATERIAL_IMPACT_RATES = {
    'plastic': {'impact': 1.5, 'recyclable_factor': 0.8},
    'paper': {'impact': 3.0, 'recyclable_factor': 0.9},
    'cardboard': {'impact': 3.0, 'recyclable_factor': 0.95},
    'metal': {'impact': 10.0, 'recyclable_factor': 0.85},
    'glass': {'impact': 0.5, 'recyclable_factor': 0.7},
    'ewaste': {'impact': 25.0, 'recyclable_factor': 0.99},
    'mixed': {'impact': 1.0, 'recyclable_factor': 0.5}
}

# The base scale makes numbers feel more gamified (e.g. 15 credits instead of 1.2)
BASE_SCALE = 12

def calculate_eco_credits(material_type: str, confidence: float) -> int:
    """
    Compute EcoCredits using the mathematically structured sustainability scoring model.
    EcoCredits = round(Material_Impact * Recyclable_Factor * Confidence * Scale)
    """
    mat_type = material_type.lower()
    if mat_type not in MATERIAL_IMPACT_RATES:
        mat_type = 'mixed'
        
    rates = MATERIAL_IMPACT_RATES[mat_type]
    impact = rates['impact']
    recyclable_factor = rates['recyclable_factor']
    
    # Mathematical scoring formula
    raw_score = impact * recyclable_factor * confidence * BASE_SCALE
    
    return math.ceil(raw_score)

def get_eco_label(material_type: str) -> str:
    labels = {
        'plastic': 'Plastic Material',
        'paper': 'Paper Waste',
        'cardboard': 'Corrugated Cardboard',
        'metal': 'Metal / Aluminum',
        'glass': 'Glass Container',
        'ewaste': 'Electronic Waste',
        'mixed': 'Mixed Recyclable'
    }
    return labels.get(material_type.lower(), 'Unknown Material')

def assign_eco_credits(material_type: str, user_id: int = 1) -> int:
    """
    Assigns credits based on a strict points table:
    Cardboard (10), Paper Mailers (15), Poly Mailers (25), Bubble Wrap (50).
    Updates the database directly.
    """
    points_table = {
        'cardboard': 10,
        'paper mailers': 15,
        'poly mailers': 25,
        'bubble wrap': 50
    }
    
    mat_type = material_type.lower()
    credits_to_add = points_table.get(mat_type, 0)
    
    if credits_to_add > 0:
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute(
                'UPDATE Users SET Total_Eco_Credits = Total_Eco_Credits + ? WHERE User_ID = ?', 
                (credits_to_add, user_id)
            )
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Database error assigning credits: {e}")
            
    return credits_to_add
