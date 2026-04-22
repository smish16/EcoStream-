from flask import Blueprint, request, jsonify
from database import get_db_connection
import traceback

dealer_dashboard_bp = Blueprint('dealer_dashboard', __name__, url_prefix='/api/dealer')

@dealer_dashboard_bp.route('/requests', methods=['GET'])
def get_pickup_requests():
    """Returns all active/pending/assigned pickup requests for the Scrap Dealer dashboard."""
    conn = get_db_connection()
    try:
        # We can join with Users to get userName
        cursor = conn.execute('''
            SELECT p.Request_ID as id, p.User_ID as userId, u.Name as userName, 
                   'unknown' as userPhone, p.Pickup_Location as address, 
                   p.Material_Type as scrapType, 'unknown' as approxWeight, 
                   LOWER(p.Status) as status, p.Created_At as createdAt
            FROM Pickup_Requests p
            LEFT JOIN Users u ON p.User_ID = u.User_ID
            ORDER BY p.Created_At DESC
        ''')
        
        requests = [dict(row) for row in cursor.fetchall()]
        
        return jsonify({"requests": requests}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()


@dealer_dashboard_bp.route('/assign', methods=['POST'])
def assign_driver():
    """Updates a request status to assigned and could ideally link a driver_id."""
    data = request.json
    request_id = data.get('request_id')
    driver_id = data.get('driver_id')
    
    if not request_id or not driver_id:
        return jsonify({"error": "Missing request_id or driver_id"}), 400
        
    conn = get_db_connection()
    try:
        # In a real expanded DB, we'd add 'Assigned_Driver_ID' to Pickup_Requests table.
        # Here we just mark it as assigned.
        conn.execute('''
            UPDATE Pickup_Requests 
            SET Status = 'Assigned' 
            WHERE Request_ID = ?
        ''', (request_id,))
        conn.commit()
        return jsonify({"message": "Request assigned successfully"}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()
