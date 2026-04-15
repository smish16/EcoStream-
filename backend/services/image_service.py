import os
import cv2
import uuid
import numpy as np
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}

def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_and_preprocess_image(fileStorageObj) -> str:
    """
    Validates, saves, and structurally preprocesses input frames via OpenCV.
    Returns the absolute path to the preprocessed image.
    """
    if not fileStorageObj or not allowed_file(fileStorageObj.filename):
        raise ValueError("Invalid file or file type not allowed. Use PNG or JPG.")

    # Securely save the initial file
    filename = secure_filename(fileStorageObj.filename)
    unique_filename = f"{uuid.uuid4().hex}_{filename}"
    filepath = os.path.join(UPLOAD_FOLDER, unique_filename)
    fileStorageObj.save(filepath)

    # Preprocess the image with OpenCV for better YOLOv8 detection
    img = cv2.imread(filepath)
    if img is None:
         # OpenCV could not parse it as an image
         cleanup_image(filepath)
         raise ValueError("Uploaded file could not be parsed as a valid image.")
    
    # 1. Resize to a max standard dimension while maintaining aspect ratio
    max_dim = 1200
    h, w = img.shape[:2]
    if max(h, w) > max_dim:
        scale = max_dim / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    # 2. Basic structural improvements: mildly denoise using blur to reduce high-frequency phone camera noise
    # Since we are using an object detection model (YOLO), mild blur doesn't hurt and can improve robustness
    img = cv2.GaussianBlur(img, (3, 3), 0)

    # 3. Enhance contrast to make edges of materials (boxes/bottles) pop more
    # Converting to YUV color space to equalize the Y (luminance) channel without affecting colors
    img_yuv = cv2.cvtColor(img, cv2.COLOR_BGR2YUV)
    # Applying CLAHE (Contrast Limited Adaptive Histogram Equalization)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
    img_yuv[:,:,0] = clahe.apply(img_yuv[:,:,0])
    img = cv2.cvtColor(img_yuv, cv2.COLOR_YUV2BGR)

    # Overwrite the file with the preprocessed OpenCV matrix
    cv2.imwrite(filepath, img)
    return filepath

def cleanup_image(filepath: str):
    """
    Removes the temporary file from the uploads directory to prevent bloat.
    """
    try:
        if os.path.exists(filepath):
             os.remove(filepath)
    except Exception as e:
        print(f"Failed to cleanup {filepath}: {e}")
