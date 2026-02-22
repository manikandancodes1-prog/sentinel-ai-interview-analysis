import cv2
import numpy as np
import base64
from deepface import DeepFace

class EmotionService:
    @staticmethod
    def analyze_frame(base64_string):
        try:
            
            encoded_data = base64_string.split(',')[1]
            nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if frame is None:
                return {"emotion": "No Frame", "confidence": 0, "stress_level": "N/A"}

            
            results = DeepFace.analyze(frame, actions=['emotion'], enforce_detection=False)
            
            
            result = results[0]
            dominant_emotion = result['dominant_emotion']
            confidence = result['emotion'][dominant_emotion]

            
            stress_map = {
                "angry": "High",
                "fear": "High",
                "disgust": "High",
                "sad": "Medium",
                "surprise": "Medium",
                "neutral": "Low",
                "happy": "Low"
            }
            
            stress_level = stress_map.get(dominant_emotion, "Low")

            return {
                "emotion": dominant_emotion.capitalize(),
                "confidence": float(round(confidence, 2)),
                "stress_level": stress_level
            }

        except Exception as e:
            print(f"AI Error: {e}")
            return {"emotion": "Processing...", "confidence": 0, "stress_level": "Calculating"}