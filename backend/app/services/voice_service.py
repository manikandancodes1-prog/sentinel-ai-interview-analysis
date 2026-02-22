import librosa
import numpy as np

class VoiceService:
    @staticmethod
    def analyze_audio(audio_data):
        
        try:
            y = np.frombuffer(audio_data, dtype=np.float32)
            pitches, magnitudes = librosa.piptrack(y=y, sr=22050)
            avg_pitch = np.mean(pitches[pitches > 0]) if np.any(pitches > 0) else 0
            
            
            stress = "High" if avg_pitch > 200 else "Low"
            return {"vocal_stress": stress, "pitch": round(float(avg_pitch), 2)}
        except:
            return {"vocal_stress": "Stable", "pitch": 0}