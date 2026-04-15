import cv2
import numpy as np
import requests

# Create a valid minimal image
img = np.zeros((100, 100, 3), dtype=np.uint8)
cv2.imwrite("valid_test_image.jpg", img)

url = "http://localhost:5000/api/scan"
with open("valid_test_image.jpg", "rb") as f:
    files = {"image": ("valid_test_image.jpg", f, "image/jpeg")}
    try:
        response = requests.post(url, files=files)
        print("Status Code:", response.status_code)
        print("Response JSON:", response.text)
    except Exception as e:
        print("Error:", e)
