import sys
from collections import defaultdict

try:
    from ultralytics import YOLO
except ImportError:
    print("Warning: ultralytics package not installed. YOLO model service disabled.", file=sys.stderr)
    YOLO = None

class ModelService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelService, cls).__new__(cls)
            cls._instance.model = None
            if YOLO is not None:
                # Load a pretrained YOLOv8 nano model on first initialization
                # This is fast and works well for prototyping object detection globally
                print("Loading YOLOv8n model architecture...")
                cls._instance.model = YOLO('yolov8n.pt')
        return cls._instance

    def predict(self, image_path: str, min_confidence=0.5):
        """
        Runs the image through the Ultralytics CNN and returns 
        the highest-confidence recyclable category and the score.
        """
        if self.model is None:
            raise RuntimeError("YOLO model engine is offline or uninstalled.")

        # Run inference: `yolov8n.pt` has 80 coco classes.
        # We perform filtering later.
        results = self.model(image_path, verbose=False)
        if not results:
             return {"error": "Image parsing failed internally."}

        boxes = results[0].boxes
        if len(boxes) == 0:
            return {"error": "No significant objects detected in the image."}

        # Track category and highest confidence found in this image
        highest_conf = 0.0
        best_label = "unknown"
        
        # We iterate over all bounding box predictions to find the "primary" recyclable good
        for box in boxes:
            conf = float(box.conf[0].cpu().numpy())
            cls_id = int(box.cls[0].cpu().numpy())
            
            # Retrieve the coco class label name from the model dictionary
            class_name = self.model.names[cls_id]
            
            # Check if this object prediction is highly confident and related to our ecosystem
            if conf > highest_conf and conf >= min_confidence:
                 highest_conf = conf
                 best_label = class_name
        
        if best_label == "unknown":
            return {"error": f"No objects matched a confidence threshold of {int(min_confidence*100)}%."}

        # We map broad COCO categories down to our internal scoring classes
        # This acts as our "Recyclable Filter"
        eco_category = self._map_coco_to_eco(best_label)

        return {
             "detected_material": eco_category,
             "confidence": highest_conf,
             "raw_yolo_class": best_label
        }

    def _map_coco_to_eco(self, label: str) -> str:
        """
        Converts broad YOLOv8 Coco dataset labels into one of our core recyclable types
        Types: plastic, paper, cardboard, metal, glass, ewaste, mixed
        """
        label = label.lower()
        mapping = {
            'bottle': 'plastic',
            'cup': 'plastic',
            'wine glass': 'glass',
            'bowl': 'glass',
            'laptop': 'ewaste',
            'mouse': 'ewaste',
            'keyboard': 'ewaste',
            'cell phone': 'ewaste',
            'tv': 'ewaste',
            'microwave': 'ewaste',
            'refrigerator': 'metal',
            'book': 'paper',
            'vase': 'glass',
            'scissors': 'metal',
            'suitcase': 'mixed',
        }
        return mapping.get(label, 'mixed')

# Expose a singleton globally
yolo_service = ModelService()
