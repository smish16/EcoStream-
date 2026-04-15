"""
EcoStream — Waste Classification API
Model : openai/clip-vit-base-patch32  (zero-shot, inference-only)
DB    : SQLite3  →  table: records
CORS  : allowed for http://localhost:5173  (Vite dev server)
"""

import base64
import io
import sqlite3
import datetime
import torch

from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
from transformers import CLIPProcessor, CLIPModel

# ─────────────────────────────────────────────
#  App & CORS
# ─────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})

# ─────────────────────────────────────────────
#  Load CLIP once at startup (CPU-friendly)
# ─────────────────────────────────────────────
MODEL_ID = "openai/clip-vit-base-patch32"
print(f"[EcoStream] Loading {MODEL_ID} …")
model     = CLIPModel.from_pretrained(MODEL_ID)
processor = CLIPProcessor.from_pretrained(MODEL_ID)
model.eval()
print("[EcoStream] Model ready.")

# ─────────────────────────────────────────────
#  Domain config
# ─────────────────────────────────────────────
LABELS = [
    "cardboard packaging",
    "bubble wrap",
    "plastic film",
    "paper envelope",
]

# eco_score  : 0-100   (higher = more recyclable / eco-friendly)
# profit_margin: 0-1   (fraction of resale / recycling revenue)
LABEL_CONFIG = {
    "cardboard packaging": {"eco_score": 85, "profit_margin": 0.72},
    "paper envelope":      {"eco_score": 78, "profit_margin": 0.61},
    "bubble wrap":         {"eco_score": 42, "profit_margin": 0.38},
    "plastic film":        {"eco_score": 30, "profit_margin": 0.25},
}

# ─────────────────────────────────────────────
#  Helpers
# ─────────────────────────────────────────────
def decode_base64_image(b64_string: str) -> Image.Image:
    """Accept raw base64 or data-URI (data:image/...;base64,<data>)."""
    if "," in b64_string:
        b64_string = b64_string.split(",", 1)[1]
    raw = base64.b64decode(b64_string)
    return Image.open(io.BytesIO(raw)).convert("RGB")


def classify_image(image: Image.Image) -> dict:
    """Run zero-shot CLIP inference. Returns label + confidence."""
    inputs = processor(
        text=LABELS,
        images=image,
        return_tensors="pt",
        padding=True,
    )
    with torch.no_grad():
        outputs   = model(**inputs)
        logits    = outputs.logits_per_image          # shape [1, num_labels]
        probs     = logits.softmax(dim=1)[0]          # shape [num_labels]

    best_idx    = probs.argmax().item()
    top_label   = LABELS[best_idx]
    confidence  = round(probs[best_idx].item() * 100, 2)   # percent

    all_scores  = {LABELS[i]: round(probs[i].item() * 100, 2) for i in range(len(LABELS))}
    return {"label": top_label, "confidence": confidence, "all_scores": all_scores}


def calculate_metrics(label: str, confidence: float) -> dict:
    """Derive eco_score and profit_margin, scaled by model confidence."""
    cfg           = LABEL_CONFIG.get(label, {"eco_score": 50, "profit_margin": 0.40})
    conf_factor   = confidence / 100.0
    eco_score     = round(cfg["eco_score"] * conf_factor, 1)
    profit_margin = round(cfg["profit_margin"] * conf_factor, 4)
    eco_credits   = round(eco_score * 0.5, 1)           # gamification token
    return {
        "eco_score":     eco_score,
        "profit_margin": profit_margin,
        "eco_credits":   eco_credits,
    }


def save_to_db(material: str, score: float) -> None:
    """Insert classification result into the existing SQLite `records` table."""
    conn = sqlite3.connect("ecostream.db")
    cur  = conn.cursor()

    # Create table if it doesn't exist yet (safe for fresh installs)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS records (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT    NOT NULL,
            material  TEXT    NOT NULL,
            score     REAL    NOT NULL
        )
    """)

    cur.execute(
        "INSERT INTO records (timestamp, material, score) VALUES (?, ?, ?)",
        (datetime.datetime.utcnow().isoformat(), material, score),
    )
    conn.commit()
    conn.close()


# ─────────────────────────────────────────────
#  Route
# ─────────────────────────────────────────────
@app.route("/api/classify", methods=["POST"])
def classify():
    data = request.get_json(silent=True)
    if not data or "image" not in data:
        return jsonify({"error": "Missing 'image' field in JSON body."}), 400

    try:
        image = decode_base64_image(data["image"])
    except Exception as exc:
        return jsonify({"error": f"Invalid image data: {exc}"}), 422

    try:
        clf     = classify_image(image)
        metrics = calculate_metrics(clf["label"], clf["confidence"])
        save_to_db(clf["label"], metrics["eco_score"])

        return jsonify({
            "label":          clf["label"],
            "confidence":     clf["confidence"],
            "all_scores":     clf["all_scores"],
            "eco_score":      metrics["eco_score"],
            "profit_margin":  metrics["profit_margin"],
            "eco_credits":    metrics["eco_credits"],
        }), 200

    except Exception as exc:
        return jsonify({"error": f"Inference failed: {exc}"}), 500


# ─────────────────────────────────────────────
#  Dev entry-point
# ─────────────────────────────────────────────
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
