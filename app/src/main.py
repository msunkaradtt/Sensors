from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import json
import asyncio
import time
from typing import List, Dict
from pydantic import BaseModel
from sensors.proximity_sensor.proximity_sensor import MockProximitySensor, SensorConfig

app = FastAPI(title="Sensor Simulation API", version="1.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active sensor instances
sensors: Dict[str, MockProximitySensor] = {}
active_connections: List[WebSocket] = []

class SensorUpdateRequest(BaseModel):
    sensor_id: str
    rate_hz: float = 20.0
    debounce_s: float = 0.05
    cycle_s: float = 5.0
    detect_duration_s: float = 1.0

@app.get("/")
async def root():
    return {"message": "Sensor Simulation API"}

@app.get("/sensors")
async def get_sensors():
    """Get list of all active sensors"""
    return {
        "sensors": [
            {
                "sensor_id": sensor_id,
                "config": {
                    "rate_hz": sensor.cfg.rate_hz,
                    "debounce_s": sensor.cfg.debounce_s,
                    "cycle_s": sensor.cfg.cycle_s,
                    "detect_duration_s": sensor.cfg.detect_duration_s
                }
            }
            for sensor_id, sensor in sensors.items()
        ]
    }

@app.post("/sensors")
async def create_sensor(request: SensorUpdateRequest):
    """Create or update a sensor configuration"""
    config = SensorConfig(
        sensor_id=request.sensor_id,
        rate_hz=request.rate_hz,
        debounce_s=request.debounce_s,
        cycle_s=request.cycle_s,
        detect_duration_s=request.detect_duration_s,
    )
    
    sensors[request.sensor_id] = MockProximitySensor(config)
    
    # Notify all connected clients about the new sensor
    await broadcast_sensor_update(request.sensor_id, config)
    
    return {"message": f"Sensor {request.sensor_id} created/updated", "config": request.dict()}

@app.delete("/sensors/{sensor_id}")
async def delete_sensor(sensor_id: str):
    """Delete a sensor"""
    if sensor_id in sensors:
        del sensors[sensor_id]
        await broadcast_sensor_deletion(sensor_id)
        return {"message": f"Sensor {sensor_id} deleted"}
    return {"message": f"Sensor {sensor_id} not found"}

async def broadcast_sensor_update(sensor_id: str, config: SensorConfig):
    """Broadcast sensor update to all connected clients"""
    message = {
        "type": "sensor_update",
        "sensor_id": sensor_id,
        "config": {
            "rate_hz": config.rate_hz,
            "debounce_s": config.debounce_s,
            "cycle_s": config.cycle_s,
            "detect_duration_s": config.detect_duration_s
        }
    }
    await broadcast_message(message)

async def broadcast_sensor_deletion(sensor_id: str):
    """Broadcast sensor deletion to all connected clients"""
    message = {
        "type": "sensor_deletion",
        "sensor_id": sensor_id
    }
    await broadcast_message(message)

async def broadcast_message(message: dict):
    """Broadcast message to all connected WebSocket clients"""
    if active_connections:
        await asyncio.gather(
            *[connection.send_text(json.dumps(message)) for connection in active_connections],
            return_exceptions=True
        )

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        # Send current sensor states
        for sensor_id, sensor in sensors.items():
            await websocket.send_text(json.dumps({
                "type": "sensor_state",
                "sensor_id": sensor_id,
                "state": sensor._state,
                "config": {
                    "rate_hz": sensor.cfg.rate_hz,
                    "debounce_s": sensor.cfg.debounce_s,
                    "cycle_s": sensor.cfg.cycle_s,
                    "detect_duration_s": sensor.cfg.detect_duration_s
                }
            }))
        
        # Start sensor simulation loop for this connection
        while True:
            # Simulate sensor readings
            for sensor_id, sensor in sensors.items():
                reading = sensor.read(time.time())
                await websocket.send_text(json.dumps({
                    "type": "sensor_reading",
                    "sensor_id": sensor_id,
                    "timestamp": reading.ts,
                    "state": reading.state
                }))
            
            await asyncio.sleep(0.05)  # 20 Hz update rate
            
    except WebSocketDisconnect:
        active_connections.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
