import random

def predict_image(file):
    """
    Mock AI Service for Packaging Module MVP
    In a real implementation, this would:
    1. Load packaging_model.h5
    2. Read image from file into memory
    3. Preprocess it (224x224, scale 1/255)
    4. Pass to model.predict()
    5. Return highest probability class
    
    For now, return a random class from the 6 classes to simulate detection.
    """
    classes = [
        "cardboard_box",
        "paper_envelope",
        "plastic_mailer",
        "bubble_wrap",
        "thermocol",
        "plastic_tape"
    ]
    # Simulate processing time
    # (Removed to ensure API speed, but can be added in frontend)
    
    return random.choice(classes)
