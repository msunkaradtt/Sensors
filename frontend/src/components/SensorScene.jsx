import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box, Cylinder, Sphere } from '@react-three/drei'
import * as THREE from 'three'

const SensorScene = ({ sensors }) => {
  const sceneRef = useRef()
  
  // Create animated objects for each sensor
  const sensorObjects = useMemo(() => {
    const objects = {}
    Object.keys(sensors).forEach((sensorId, index) => {
      const x = (index - Object.keys(sensors).length / 2) * 4
      objects[sensorId] = {
        position: [x, 0, 0],
        ref: React.createRef(),
        animationTime: 0
      }
    })
    return objects
  }, [sensors])

  useFrame((state, delta) => {
    // Animate objects based on sensor states
    Object.entries(sensors).forEach(([sensorId, sensorData]) => {
      if (sensorObjects[sensorId] && sensorObjects[sensorId].ref.current) {
        const obj = sensorObjects[sensorId]
        obj.animationTime += delta
        
        // Move object back and forth based on sensor cycle
        const cycle = sensorData.config?.cycle_s || 5.0
        const detectDuration = sensorData.config?.detect_duration_s || 1.0
        
        const t = (obj.animationTime % cycle) / cycle
        const z = Math.sin(t * Math.PI * 2) * 3
        
        obj.ref.current.position.z = z
        
        // Change color based on sensor state
        const material = obj.ref.current.material
        if (sensorData.state) {
          material.color.setHex(0xff4444) // Red when detected
        } else {
          material.color.setHex(0x00ff88) // Green when clear
        }
      }
    })
  })

  return (
    <group ref={sceneRef}>
      {/* Ground plane */}
      <Box 
        args={[20, 0.1, 20]} 
        position={[0, -2, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#333333" />
      </Box>
      
      {/* Sensor emitters and receivers */}
      {Object.entries(sensors).map(([sensorId, sensorData], index) => {
        const x = (index - Object.keys(sensors).length / 2) * 4
        const isActive = sensorData.state
        
        return (
          <group key={sensorId} position={[x, 0, 0]}>
            {/* Sensor emitter (left side) */}
            <Cylinder 
              args={[0.1, 0.1, 0.5, 8]} 
              position={[-2, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <meshStandardMaterial 
                color={isActive ? "#ff4444" : "#00ff88"}
                emissive={isActive ? "#ff0000" : "#00ff00"}
                emissiveIntensity={isActive ? 0.5 : 0.2}
              />
            </Cylinder>
            
            {/* Sensor receiver (right side) */}
            <Cylinder 
              args={[0.1, 0.1, 0.5, 8]} 
              position={[2, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <meshStandardMaterial 
                color={isActive ? "#ff4444" : "#00ff88"}
                emissive={isActive ? "#ff0000" : "#00ff00"}
                emissiveIntensity={isActive ? 0.5 : 0.2}
              />
            </Cylinder>
            
            {/* Invisible beam line */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 4, 8]} />
              <meshBasicMaterial 
                color={isActive ? "#ff4444" : "#00ff88"}
                transparent
                opacity={isActive ? 0.8 : 0.3}
              />
            </mesh>
            
            {/* Moving object that triggers the sensor */}
            <Sphere 
              ref={sensorObjects[sensorId]?.ref}
              args={[0.3, 16, 16]} 
              position={[0, 0, 0]}
              castShadow
            >
              <meshStandardMaterial 
                color="#ffffff"
                metalness={0.7}
                roughness={0.2}
              />
            </Sphere>
            
            {/* Sensor label */}
            <mesh position={[0, 1.5, 0]}>
              <boxGeometry args={[2, 0.1, 0.5]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.7} />
            </mesh>
          </group>
        )
      })}
      
      {/* Ambient lighting for better visibility */}
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 10, 0]} intensity={0.5} />
    </group>
  )
}

export default SensorScene
