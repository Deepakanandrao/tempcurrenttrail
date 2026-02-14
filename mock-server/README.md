# TrailCurrent Mock Server

A mock backend server for the TrailCurrent RV monitoring app. Simulates all RV systems including thermostat, lights, energy, water tanks, air quality, GPS, and more.

## Features

- ✅ REST API endpoints for all RV systems
- ✅ WebSocket support for real-time updates
- ✅ Realistic mock data with automatic updates
- ✅ Simulates battery charging/draining
- ✅ Simulates temperature changes
- ✅ CORS enabled for Expo development

## Quick Start

### 1. Install Dependencies

```bash
cd mock-server
npm install
```

### 2. Start the Server

```bash
npm start
```

Or for auto-restart on changes:

```bash
npm run dev
```

The server will start on **http://localhost:3000**

### 3. Connect the App

In the TrailCurrent app, enter the server URL:

- **iOS Simulator**: `http://localhost:3000`
- **Android Emulator**: `http://10.0.2.2:3000`
- **Physical Device (same WiFi)**: `http://YOUR_COMPUTER_IP:3000`

To find your computer's IP address:

- Mac: `ifconfig | grep "inet " | grep -v 127.0.0.1`
- Windows: `ipconfig`

## API Endpoints

### Health Check

```
GET /api/health
```

### Thermostat

```
GET  /api/thermostat
POST /api/thermostat
  Body: { "target_temp": 72, "mode": "heat" }
```

### Lights

```
GET /api/lights              # Get all lights
GET /api/lights/:id          # Get specific light
PUT /api/lights/:id          # Update light
  Body: { "state": 1, "brightness": 80 }
```

### Energy

```
GET /api/energy
```

### Water Tanks

```
GET /api/water
```

### Air Quality

```
GET /api/airquality
GET /api/temphumid
```

### GPS

```
GET /api/gps/latlon
GET /api/gps/altitude
GET /api/gps/gnss
```

### Trailer Level

```
GET /api/level
```

### Settings

```
GET /api/settings
PUT /api/settings
  Body: { "theme": "dark", "timezone": "America/New_York" }
```

## WebSocket

Connect to `ws://localhost:3000` for real-time updates.

### Event Types

- `thermostat` - Temperature and mode changes
- `light` - Light state/brightness changes
- `energy` - Battery and solar updates (every 5s)
- `temphumid` - Temperature/humidity updates (every 10s)
- `airquality` - Air quality updates (every 15s)

## Mock Data

The server includes realistic mock data:

- **Battery**: Starts at 78%, slowly charges with solar
- **Solar**: Varies between 150-350 watts
- **Water Tanks**: Fresh 65%, Grey 23%, Black 12%
- **Temperature**: Gradually moves toward thermostat target
- **GPS**: Los Angeles area coordinates
- **Air Quality**: Fluctuates realistically

## Troubleshooting

### Can't connect from iOS Simulator?

Use `http://localhost:3000` - the simulator can access your Mac's localhost directly.

### Can't connect from Android Emulator?

Use `http://10.0.2.2:3000` - this is the Android emulator's special alias for your host machine.

### Can't connect from physical device?

1. Make sure your phone and computer are on the same WiFi
2. Find your computer's IP address
3. Use `http://YOUR_IP:3000`
4. Ensure no firewall is blocking port 3000

## Port Already in Use?

If port 3000 is already in use, edit `server.js` and change:

```javascript
const PORT = 3000; // Change to 3001, 8080, etc.
```

Then update the URL in the app accordingly.
