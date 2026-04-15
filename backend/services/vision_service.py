import google.generativeai as genai
from PIL import Image, ImageEnhance
import os
import json

# Configure Gemini
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

model = genai.GenerativeModel('gemini-1.5-flash')

def analyze_image(filepath: str) -> dict:
    """
    Analyzes an image using Gemini 1.5 Flash to detect packaging materials.
    Implements a 15% contrast boost to make clear plastics more visible.
    """
    try:
        # Preprocessing: Load image and boost contrast by 15%
        img = Image.open(filepath).convert('RGB')
        enhancer = ImageEnhance.Contrast(img)
        enhanced_img = enhancer.enhance(1.15)
        
        # Setup prompt for specialized texture recognition
        prompt = """Analyze the texture of this packaging material carefully to identify it.
Crucially, look for "specular highlights," "circular transparency," and "plastic film texture" to identify bubble wrap and thin poly-mailers.
Classify the dominant material into one of these exact categories:
- Cardboard
- Paper Mailers
- Poly Mailers
- Bubble Wrap
- Mixed
If unsure, return Mixed.
Return a valid JSON object with the keys "detected_material" (string) and "confidence" (float between 0 and 1)."""

        # Call Gemini 1.5 Flash with low temperature for reliable recognition
        response = model.generate_content(
            [prompt, enhanced_img],
            generation_config=genai.GenerationConfig(
                temperature=0.2,
                response_mime_type="application/json"
            )
        )
        
        # Parse JSON Response
        result = json.loads(response.text)
        
        return {
            "detected_material": result.get("detected_material", "Mixed"),
            "confidence": float(result.get("confidence", 0.9))
        }

    except Exception as e:
        print(f"Vision Service Error: {e}")
        return {"error": str(e)}
