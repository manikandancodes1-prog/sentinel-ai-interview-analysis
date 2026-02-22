from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import numpy as np  
from app.services.emotion_service import EmotionService

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "SentinelAI Backend is running"}

@app.websocket("/ws/analyze")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if "image" in message:
                
                result = EmotionService.analyze_frame(message["image"])
                
                
                formatted_result = {
                    k: (float(v) if isinstance(v, (np.float32, np.float64)) else v) 
                    for k, v in result.items()
                }
                
                
                await websocket.send_text(json.dumps(formatted_result))
                
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"Error: {e}")