import unittest
from unittest.mock import patch
import os
import sqlite3
import json

from app import app
from services.eco_credit_service import DB_PATH

class TestBubbleWrapDetection(unittest.TestCase):
    def setUp(self):
        # Setup test client
        self.app = app.test_client()
        self.app.testing = True

    @patch('app.analyze_image')
    def test_bubble_wrap_credits(self, mock_analyze_image):
        # Mock the Gemini vision service to return Bubble Wrap
        mock_analyze_image.return_value = {
            "detected_material": "Bubble Wrap",
            "confidence": 0.99
        }

        # 1. Get initial credits
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT Total_Eco_Credits FROM Users WHERE User_ID = 1")
        initial_credits = cursor.fetchone()[0]
        conn.close()

        print(f"\nInitial Credits in DB: {initial_credits}")

        # 2. Trigger scan
        from PIL import Image
        img = Image.new('RGB', (100, 100), color='white')
        img.save("test_dummy.jpg")
            
        with open("test_dummy.jpg", "rb") as f:
            response = self.app.post('/api/scan', data={
                'image': (f, 'test_dummy.jpg')
            })
            
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        
        self.assertEqual(data["detected_material"], "Bubble Wrap")
        self.assertEqual(data["eco_credits"], 50)
        
        print(f"API Response: {data}")

        # 3. Check final credits
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT Total_Eco_Credits FROM Users WHERE User_ID = 1")
        final_credits = cursor.fetchone()[0]
        conn.close()

        print(f"Final Credits in DB: {final_credits}")
        
        # 4. Verify increment
        self.assertEqual(final_credits - initial_credits, 50, "Credits did not increment by exactly 50!")
        print("Success: Bubble Wrap detection correctly triggered exactly 50 points increment.")
        
        # Cleanup
        if os.path.exists("test_dummy.jpg"):
            os.remove("test_dummy.jpg")

if __name__ == '__main__':
    unittest.main()
