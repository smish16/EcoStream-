import requests
import os

# create a dummy image file
with open("test_image.jpg", "wb") as f:
    f.write(os.urandom(1024))

url = "http://localhost:5000/api/scan"
with open("test_image.jpg", "rb") as f:
    files = {"image": ("test_image.jpg", f, "image/jpeg")}
    try:
        response = requests.post(url, files=files)
        print("Status Code:", response.status_code)
        print("Response JSON:", response.text)
    except Exception as e:
        print("Error:", e)
