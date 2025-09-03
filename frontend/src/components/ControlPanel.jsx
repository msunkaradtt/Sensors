import React, { useState } from 'react'
import axios from 'axios'

const ControlPanel = ({ sensors }) => {
  const [formData, setFormData] = useState({
    sensor_id: 'proximity_1',
    rate_hz: 20.0,
    debounce_s: 0.05,
    cycle_s: 5.0,
    detect_duration_s: 1.0
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('_s') ? parseFloat(value) : 
              name === 'rate_hz' ? parseFloat(value) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/sensors', formData)
      // Form will be reset by the WebSocket update
    } catch (error) {
      console.error('Error creating sensor:', error)
      alert('Error creating sensor. Please try again.')
    }
  }

  const handleDeleteSensor = async (sensorId) => {
    if (window.confirm(`Are you sure you want to delete sensor ${sensorId}?`)) {
      try {
        await axios.delete(`/api/sensors/${sensorId}`)
      } catch (error) {
        console.error('Error deleting sensor:', error)
        alert('Error deleting sensor. Please try again.')
      }
    }
  }

  return (
    <div className="control-panel">
      <h2>Sensor Control Panel</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="sensor_id">Sensor ID:</label>
          <input
            type="text"
            id="sensor_id"
            name="sensor_id"
            value={formData.sensor_id}
            onChange={handleInputChange}
            placeholder="e.g., proximity_1"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="rate_hz">Update Rate (Hz):</label>
          <input
            type="number"
            id="rate_hz"
            name="rate_hz"
            value={formData.rate_hz}
            onChange={handleInputChange}
            min="1"
            max="100"
            step="0.1"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="debounce_s">Debounce Time (s):</label>
          <input
            type="number"
            id="debounce_s"
            name="debounce_s"
            value={formData.debounce_s}
            onChange={handleInputChange}
            min="0.01"
            max="1.0"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="cycle_s">Object Cycle Time (s):</label>
          <input
            type="number"
            id="cycle_s"
            name="cycle_s"
            value={formData.cycle_s}
            onChange={handleInputChange}
            min="1.0"
            max="30.0"
            step="0.5"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="detect_duration_s">Detection Duration (s):</label>
          <input
            type="number"
            id="detect_duration_s"
            name="detect_duration_s"
            value={formData.detect_duration_s}
            onChange={handleInputChange}
            min="0.1"
            max="10.0"
            step="0.1"
            required
          />
        </div>

        <button type="submit" className="btn">
          Create/Update Sensor
        </button>
      </form>

      {/* Active Sensors Display */}
      {Object.keys(sensors).length > 0 && (
        <div className="sensor-status">
          <h3>Active Sensors</h3>
          <div className="sensor-list">
            {Object.entries(sensors).map(([sensorId, sensorData]) => (
              <div key={sensorId} className="sensor-item">
                <h4>{sensorId}</h4>
                <p>
                  <span className={`status-indicator ${sensorData.state ? 'status-active' : 'status-inactive'}`}></span>
                  Status: {sensorData.state ? 'Object Detected' : 'Clear'}
                </p>
                <p>Rate: {sensorData.config?.rate_hz || 'N/A'} Hz</p>
                <p>Cycle: {sensorData.config?.cycle_s || 'N/A'}s</p>
                <p>Detection: {sensorData.config?.detect_duration_s || 'N/A'}s</p>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleDeleteSensor(sensorId)}
                  style={{ marginTop: '10px', fontSize: '0.8rem', padding: '5px 10px' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ControlPanel
