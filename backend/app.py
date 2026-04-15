from flask import Flask, request, jsonify
from flask_cors import CORS

import os

# Import our custom services
from services.model_service import yolo_service
from services.image_service import save_and_preprocess_image, cleanup_image
from services.eco_credit_service import calculate_eco_credits, get_eco_label, assign_eco_credits
from services.vision_service import analyze_image
from routes.user_dashboard import user_dashboard_bp

app = Flask(__name__)
# Enable Cross-Origin Resource Sharing so our Vite React app on localhost:5173 can fetch
CORS(app)

app.register_blueprint(user_dashboard_bp)


# Restrict file uploads to reasonable sizes (e.g., 10MB)
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024

@app.route('/api/scan', methods=['POST'])
def scan_material():
    """
    Main API endpoint serving the "User Journey" React frontend image scanner.
    Accepts an Image upload -> Preprocesses -> YOLO Infers -> Calculates EcoCredits.
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image payload found"}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "Empty filename submitted"}), 400
        
    filepath = ""
    try:
        # 1. Structural CV2 prep and disk save
        filepath = save_and_preprocess_image(file)
        # 2. Query Gemini prediction singleton
        prediction = analyze_image(filepath)
        
        if "error" in prediction:
             return jsonify(prediction), 400
             
        material = prediction.get("detected_material", "Unknown")
        conf = prediction.get("confidence", 0.95)
        
        # 3. Calculate sustainability math logic to issue ecosystem credits
        credits = assign_eco_credits(material)
        if credits == 0:
            # Fallback for old YOLO categories
            credits = calculate_eco_credits(material, conf)
            display_label = get_eco_label(material)
        else:
            display_label = material.title()
        
        yolo_class = material.lower().replace(" ", "_")
        
        # Return properly packaged JSON
        return jsonify({
            "detected_material": display_label,
            "confidence": conf,
            "eco_credits": credits,
            "yolo_internal_class": yolo_class
        }), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Internal process engine error: {str(e)}"}), 500
    
    finally:
        # Ensure temporary disk space is freed up post-inference
        if filepath:
            cleanup_image(filepath)

if __name__ == '__main__':
    # Initialize model early during server boot for fast first inference
    print("Pre-warming YOLO CNN...")
    _ = yolo_service.model
    # Start app
    app.run(host='0.0.0.0', port=5000, debug=True)
