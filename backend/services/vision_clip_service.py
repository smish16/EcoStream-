import base64
import io
import torch
from PIL import Image
from transformers import CLIPProcessor, CLIPModel

# ─────────────────────────────────────────────
#  Load CLIP once at startup (CPU-friendly)
# ─────────────────────────────────────────────
MODEL_ID = "openai/clip-vit-base-patch32"
print(f"[EcoStream] Loading {MODEL_ID} …")
model     = CLIPModel.from_pretrained(MODEL_ID)
processor = CLIPProcessor.from_pretrained(MODEL_ID)
model.eval()
print("[EcoStream] CLIP Model ready.")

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

def classify_image_clip(image: Image.Image) -> dict:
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

def calculate_metrics_clip(label: str, confidence: float) -> dict:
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
