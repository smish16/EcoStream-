from flask import Blueprint, request, jsonify
from database import get_db_connection
import os
import datetime

user_dashboard_bp = Blueprint('user_dashboard', __name__, url_prefix='/api/user')

# We'll use a hardcoded User_ID of 1 to simulate a logged-in user context
MOCK_USER_ID = 1

@user_dashboard_bp.route('/dashboard', methods=['GET'])
def get_dashboard_stats():
    """Returns Eco Credit Dashboard summary statistics."""
    conn = get_db_connection()
    try:
        # Get total credits
        user_cursor = conn.execute("SELECT Total_Eco_Credits FROM Users WHERE User_ID = ?", (MOCK_USER_ID,))
        user_row = user_cursor.fetchone()
        
        # Build default response if user doesn't exist
        if not user_row:
             return jsonify({"error": "User not found"}), 404
             
        total_credits = user_row['Total_Eco_Credits']
        
        # Get total materials recycled
        uploads_cursor = conn.execute("SELECT COUNT(*) as Count FROM Uploads WHERE User_ID = ?", (MOCK_USER_ID,))
        total_materials = uploads_cursor.fetchone()['Count']
        
        # Get recent history
        history_cursor = conn.execute(
            "SELECT Detected_Material, Recyclability_Status, Credits_Awarded, Upload_Date FROM Uploads WHERE User_ID = ? ORDER BY Upload_Date DESC LIMIT 5",
            (MOCK_USER_ID,)
        )
        recent_history = [dict(row) for row in history_cursor.fetchall()]
        
        # Get monthly activity count dynamically
        current_month = datetime.datetime.now().strftime('%Y-%m')
        monthly_cursor = conn.execute(
            "SELECT COUNT(*) as Count FROM Uploads WHERE User_ID = ? AND strftime('%Y-%m', Upload_Date) = ?",
            (MOCK_USER_ID, current_month)
        )
        monthly_recycled = monthly_cursor.fetchone()['Count']
        
        return jsonify({
            "totalCredits": total_credits,
            "totalMaterials": total_materials,
            "monthlyRecycled": monthly_recycled,
            "recentHistory": recent_history
        }), 200
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()


@user_dashboard_bp.route('/upload', methods=['POST'])
def handle_material_upload():
    """
    User uploads an image inside the dashboard. 
    Classifies using AI (Mock logic included until model trains), awards credits, stores.
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image payload found"}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "Empty file submitted"}), 400
        
    try:
        # Here we mock the AI inference logic. Once the train_model.py generates packaging_model.h5,
        # we will route it to ai_service.py to load and predict.
        
        # For testing the MVP right away, we simulate a model prediction (e.g. Cardboard Box)
        # We look up its recyclability and credits awarded
        
        # Predefined mapping according to the prompt
        mapping = {
            "cardboard_box": {"label": "Cardboard Box", "status": "Recyclable", "points": 10},
            "paper_envelope": {"label": "Paper Envelope", "status": "Recyclable", "points": 8},
            "plastic_mailer": {"label": "Plastic Mailer", "status": "Limited Recycling", "points": 3},
            "bubble_wrap": {"label": "Bubble Wrap", "status": "Partial Recycling", "points": 2},
            "thermocol": {"label": "Thermocol (Foam Packaging)", "status": "Non-Recyclable", "points": 0},
            "plastic_tape": {"label": "Plastic Tape", "status": "Non-Recyclable", "points": 0}
        }
        
        from services.ai_service import predict_image
        prediction_key = predict_image(file)
        
        material_data = mapping.get(prediction_key, mapping["cardboard_box"])
        
        detected_material = material_data["label"]
        recyclability_status = material_data["status"]
        credits_awarded = material_data["points"]
        
        # Save to DB
        conn = get_db_connection()
        try:
             # Insert Upload
             conn.execute('''
                 INSERT INTO Uploads (User_ID, Image_Path, Detected_Material, Recyclability_Status, Credits_Awarded)
                 VALUES (?, ?, ?, ?, ?)
             ''', (MOCK_USER_ID, 'mock_path.jpg', detected_material, recyclability_status, credits_awarded))
             
             # Update user credits
             if credits_awarded > 0:
                 conn.execute('''
                     UPDATE Users SET Total_Eco_Credits = Total_Eco_Credits + ? WHERE User_ID = ?
                 ''', (credits_awarded, MOCK_USER_ID))
                 
             conn.commit()
        finally:
             conn.close()
             
        # Return response
        return jsonify({
            "detected_material": detected_material,
            "status": recyclability_status,
            "credits_awarded": credits_awarded
        }), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@user_dashboard_bp.route('/pickup_request', methods=['POST'])
def schedule_pickup():
    data = request.json
    material_type = data.get('material_type')
    pickup_location = data.get('pickup_location')
    pickup_date = data.get('pickup_date')
    
    if not all([material_type, pickup_location, pickup_date]):
        return jsonify({"error": "Missing required fields"}), 400
        
    conn = get_db_connection()
    try:
        conn.execute('''
            INSERT INTO Pickup_Requests (User_ID, Material_Type, Pickup_Location, Pickup_Date)
            VALUES (?, ?, ?, ?)
        ''', (MOCK_USER_ID, material_type, pickup_location, pickup_date))
        conn.commit()
        return jsonify({"message": "Pickup request scheduled successfully"}), 201
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()


@user_dashboard_bp.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    conn = get_db_connection()
    try:
        cursor = conn.execute('''
            SELECT User_ID, Name, Total_Eco_Credits
            FROM Users
            ORDER BY Total_Eco_Credits DESC
            LIMIT 10
        ''')
        leaderboard_data = [dict(row) for row in cursor.fetchall()]
        
        # Compute the user's rank
        rank_cursor = conn.execute('''
            SELECT COUNT(*) + 1 as rank
            FROM Users
            WHERE Total_Eco_Credits > (SELECT Total_Eco_Credits FROM Users WHERE User_ID = ?)
        ''', (MOCK_USER_ID,))
        user_rank = rank_cursor.fetchone()['rank']
        
        return jsonify({
            "leaderboard": leaderboard_data,
            "user_rank": user_rank
        }), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@user_dashboard_bp.route('/impact', methods=['GET'])
def get_carbon_impact():
    conn = get_db_connection()
    try:
        # Basic logic for impact: Every 1 credit equals roughly 0.5kg CO2 saved and 0.2kg waste diverted
        user_cursor = conn.execute("SELECT Total_Eco_Credits FROM Users WHERE User_ID = ?", (MOCK_USER_ID,))
        user_row = user_cursor.fetchone()
        
        total_credits = user_row['Total_Eco_Credits'] if user_row else 0
        
        co2_saved_kg = total_credits * 0.5
        waste_diverted_kg = total_credits * 0.2
        trees_equivalent = total_credits * 0.01  # e.g., 100 credits = 1 tree
        
        return jsonify({
            "co2_saved_kg": round(co2_saved_kg, 2),
            "waste_diverted_kg": round(waste_diverted_kg, 2),
            "trees_equivalent": round(trees_equivalent, 2)
        }), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()
