# Sensor Simulation Project

A real-time 3D sensor simulation system built with Three.js, React, and Python FastAPI. This project allows you to simulate proximity sensors with configurable parameters and visualize them in a 3D environment.

## Features

- **3D Visualization**: Real-time 3D rendering of sensors using Three.js
- **Interactive Controls**: Clean and informative UI for configuring sensor parameters
- **Real-time Updates**: WebSocket-based communication for live sensor data
- **Configurable Parameters**: Adjustable sensor settings including:
  - Update rate (Hz)
  - Debounce time
  - Object cycle time
  - Detection duration
- **Multiple Sensors**: Support for multiple sensor instances
- **Responsive Design**: Modern UI with real-time status indicators

## Project Structure

```
Sensors/
├── app/                          # Backend (Python FastAPI)
│   ├── requirements.txt          # Python dependencies
│   └── src/
│       ├── main.py              # FastAPI server
│       └── sensors/
│           └── proximity_sensor/
│               ├── __init__.py
│               └── proximity_sensor.py
├── frontend/                     # Frontend (React + Three.js)
│   ├── package.json             # Node.js dependencies
│   ├── vite.config.js           # Vite configuration
│   ├── index.html               # Main HTML file
│   └── src/
│       ├── main.jsx             # React entry point
│       ├── App.jsx              # Main app component
│       ├── App.css              # App styles
│       ├── index.css            # Global styles
│       ├── components/          # React components
│       │   ├── SensorScene.jsx  # Three.js 3D scene
│       │   └── ControlPanel.jsx # Sensor control UI
│       └── hooks/               # Custom React hooks
│           └── useSensorWebSocket.js
└── README.md                     # This file
```

## Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Modern web browser** with WebGL support

## Installation & Setup

### Step 1: Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd app
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the FastAPI server:
   ```bash
   python src/main.py
   ```

   The backend will be available at `http://localhost:8000`

### Step 2: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:3000`

## Usage

### Creating a Sensor

1. Open the application in your browser at `http://localhost:3000`
2. Use the control panel on the left to configure sensor parameters:
   - **Sensor ID**: Unique identifier for the sensor
   - **Update Rate**: How frequently the sensor updates (Hz)
   - **Debounce Time**: Filter to prevent false readings (seconds)
   - **Object Cycle Time**: How often objects pass by (seconds)
   - **Detection Duration**: How long objects block the sensor (seconds)
3. Click "Create/Update Sensor" to add the sensor to the simulation

### Visualizing Sensors

- The 3D scene shows each sensor with:
  - **Emitter/Receiver**: Cylindrical objects on left and right
  - **Beam Line**: Visual representation of the sensor beam
  - **Moving Object**: Animated sphere that triggers the sensor
  - **Status Colors**: Green = clear, Red = object detected

### Managing Sensors

- View all active sensors in the control panel
- See real-time status updates
- Delete sensors using the delete button
- Monitor connection status in the bottom-right corner

## API Endpoints

- `GET /` - API information
- `GET /sensors` - List all active sensors
- `POST /sensors` - Create/update a sensor
- `DELETE /sensors/{sensor_id}` - Delete a sensor
- `WS /ws` - WebSocket endpoint for real-time updates

## Customization

### Adding New Sensor Types

1. Create a new sensor class in `app/src/sensors/`
2. Implement the required interface (similar to `MockProximitySensor`)
3. Add the sensor type to the main API
4. Create corresponding 3D visualization in `SensorScene.jsx`

### Modifying the 3D Scene

- Edit `SensorScene.jsx` to change the visual representation
- Modify materials, geometries, and animations
- Add new visual elements or effects

### Styling Changes

- Update `index.css` for global styles
- Modify component-specific styles in `App.css`
- Customize the control panel appearance

## Troubleshooting

### Common Issues

1. **Backend won't start**: Check Python version and dependencies
2. **Frontend won't connect**: Ensure backend is running on port 8000
3. **3D scene not loading**: Check browser WebGL support
4. **WebSocket connection failed**: Verify backend is running and CORS is configured

### Debug Mode

- Check browser console for frontend errors
- Monitor backend terminal for Python errors
- Use browser dev tools to inspect WebSocket connections

## Development

### Running Tests

```bash
# Backend tests (when implemented)
cd app
python -m pytest

# Frontend tests (when implemented)
cd frontend
npm test
```

### Building for Production

```bash
cd frontend
npm run build
```

### Code Style

- Python: Follow PEP 8 guidelines
- JavaScript: Use ESLint and Prettier
- React: Follow functional component patterns
- Three.js: Use proper cleanup and memory management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Future Enhancements

- [ ] Additional sensor types (temperature, pressure, etc.)
- [ ] Data logging and analytics
- [ ] Export/import sensor configurations
- [ ] Advanced 3D effects and animations
- [ ] Mobile-responsive design
- [ ] User authentication and multi-user support
- [ ] Sensor calibration tools
- [ ] Performance optimization for many sensors
