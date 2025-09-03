import React, { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import SensorScene from './components/SensorScene'
import ControlPanel from './components/ControlPanel'
import { useSensorWebSocket } from './hooks/useSensorWebSocket'
import './App.css'

function App() {
  const [sensors, setSensors] = useState({})
  const { sensorData, isConnected } = useSensorWebSocket()

  useEffect(() => {
    if (sensorData) {
      setSensors(prev => ({
        ...prev,
        [sensorData.sensor_id]: sensorData
      }))
    }
  }, [sensorData])

  return (
    <div className="App">
      <ControlPanel sensors={sensors} />
      
      <Canvas
        camera={{ position: [10, 10, 10], fov: 60 }}
        style={{ background: '#1a1a1a' }}
      >
        <Environment preset="warehouse" />
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        
        <SensorScene sensors={sensors} />
        
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
      
      <div className="connection-status">
        <div className={`status-indicator ${isConnected ? 'status-active' : 'status-inactive'}`}></div>
        {isConnected ? 'Connected' : 'Disconnected'}
      </div>
    </div>
  )
}

export default App
