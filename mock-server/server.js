/**
 * TrailCurrent Mock Server
 * Simulates an RV monitoring system backend with REST API and WebSocket support
 */

const express = require("express");
const cors = require("cors");
const { WebSocketServer } = require("ws");
const http = require("http");

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// ============================================================================
// Mock Data State
// ============================================================================

let mockData = {
  // Thermostat
  thermostat: {
    targetTemp: 72,
    currentTemp: 68,
    mode: "heat", // 'heat' | 'cool' | 'auto' | 'off'
  },

  // Lights (array of lights)
  lights: [
    { id: 1, name: "Living Room", state: 1, brightness: 80 },
    { id: 2, name: "Bedroom", state: 0, brightness: 0 },
    { id: 3, name: "Kitchen", state: 1, brightness: 100 },
    { id: 4, name: "Bathroom", state: 1, brightness: 60 },
    { id: 5, name: "Exterior", state: 0, brightness: 0 },
  ],

  // Trailer Level
  level: {
    frontBack: -1.2, // degrees (negative = front down)
    sideToSide: 0.5, // degrees (positive = right side down)
  },

  // Energy
  energy: {
    solarWatts: 245,
    batteryPercent: 78,
    batteryVoltage: 12.6,
    chargeType: "bulk", // 'float' | 'bulk' | 'absorption' | 'equalize'
    timeRemainingMinutes: 120,
  },

  // Water Tanks
  water: {
    fresh: 65, // 0-100%
    grey: 23, // 0-100%
    black: 12, // 0-100%
  },

  // Air Quality
  airQuality: {
    iaqIndex: 42, // 0-500 (lower is better)
    co2Ppm: 450, // parts per million
  },

  // Temperature & Humidity
  tempHumid: {
    tempInC: 20,
    tempInF: 68,
    humidity: 45,
  },

  // GPS Location
  gps: {
    latlon: {
      latitude: 34.0522, // Los Angeles area
      longitude: -118.2437,
    },
    altitude: {
      altitudeInMeters: 71,
      altitudeFeet: 233,
    },
    gnssDetails: {
      numberOfSatellites: 12,
      speedOverGround: 0, // mph
      courseOverGround: 0, // degrees
      gnssMode: 3, // 3D fix
    },
  },

  // Settings
  settings: {
    theme: "auto", // 'light' | 'dark' | 'auto'
    timezone: "America/Los_Angeles",
    clockFormat: "12h", // '12h' | '24h'
    availableTimezones: [
      "America/Los_Angeles",
      "America/Denver",
      "America/Chicago",
      "America/New_York",
    ],
  },
};

// ============================================================================
// REST API Endpoints
// ============================================================================

// Root - Welcome Page
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>TrailCurrent Mock Server</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 50px auto; padding: 0 20px; background: #fafafa; }
        h1 { color: #52A441; }
        .status { background: #d4edda; color: #155724; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .endpoint { background: white; padding: 10px 15px; margin: 5px 0; border-radius: 4px; font-family: monospace; }
        .code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-family: monospace; font-size: 14px; }
        a { color: #52A441; text-decoration: none; }
        a:hover { text-decoration: underline; }
      </style>
    </head>
    <body>
      <h1>🚐 TrailCurrent Mock Server</h1>
      <div class="status">
        ✅ Server is running successfully!
      </div>
      
      <h2>Quick Start</h2>
      <p>Enter this URL in the TrailCurrent app:</p>
      <div class="endpoint">http://localhost:3001</div>
      
      <h2>Available API Endpoints</h2>
      <div class="endpoint"><a href="/api/health">/api/health</a> - Server health check</div>
      <div class="endpoint"><a href="/api/thermostat">/api/thermostat</a> - Thermostat state</div>
      <div class="endpoint"><a href="/api/lights">/api/lights</a> - All lights</div>
      <div class="endpoint"><a href="/api/energy">/api/energy</a> - Battery & solar</div>
      <div class="endpoint"><a href="/api/water">/api/water</a> - Water tank levels</div>
      <div class="endpoint"><a href="/api/airquality">/api/airquality</a> - Air quality</div>
      <div class="endpoint"><a href="/api/temphumid">/api/temphumid</a> - Temperature & humidity</div>
      <div class="endpoint"><a href="/api/gps/latlon">/api/gps/latlon</a> - GPS coordinates</div>
      <div class="endpoint"><a href="/api/level">/api/level</a> - Trailer level</div>
      <div class="endpoint"><a href="/api/settings">/api/settings</a> - App settings</div>
      
      <h2>WebSocket</h2>
      <p>Real-time updates available at: <span class="code">ws://localhost:3001</span></p>
      
      <p style="color: #666; margin-top: 40px;">Click any endpoint above to view live data</p>
    </body>
    </html>
  `);
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// ──── Thermostat ────────────────────────────────────────────────────────────

app.get("/api/thermostat", (req, res) => {
  res.json(mockData.thermostat);
});

app.post("/api/thermostat", (req, res) => {
  const { target_temp, mode } = req.body;

  if (target_temp !== undefined) {
    mockData.thermostat.targetTemp = target_temp;
  }
  if (mode !== undefined) {
    mockData.thermostat.mode = mode;
  }

  // Broadcast update via WebSocket
  broadcastUpdate("thermostat", mockData.thermostat);

  res.json({
    success: true,
    targetTemp: mockData.thermostat.targetTemp,
    mode: mockData.thermostat.mode,
  });
});

// ──── Lights ────────────────────────────────────────────────────────────────

app.get("/api/lights", (req, res) => {
  res.json(mockData.lights);
});

app.get("/api/lights/:id", (req, res) => {
  const light = mockData.lights.find((l) => l.id === parseInt(req.params.id));
  if (!light) {
    return res.status(404).json({ error: "Light not found" });
  }
  res.json(light);
});

app.put("/api/lights/:id", (req, res) => {
  const lightId = parseInt(req.params.id);
  const light = mockData.lights.find((l) => l.id === lightId);

  if (!light) {
    return res.status(404).json({ error: "Light not found" });
  }

  const { state, brightness } = req.body;

  if (state !== undefined) {
    light.state = state;
  }
  if (brightness !== undefined) {
    light.brightness = brightness;
  }

  // Broadcast update via WebSocket
  broadcastUpdate("light", light);

  res.json(light);
});

// ──── Trailer Level ─────────────────────────────────────────────────────────

app.get("/api/level", (req, res) => {
  res.json(mockData.level);
});

// ──── Energy ────────────────────────────────────────────────────────────────

app.get("/api/energy", (req, res) => {
  res.json(mockData.energy);
});

// ──── Water ─────────────────────────────────────────────────────────────────

app.get("/api/water", (req, res) => {
  res.json(mockData.water);
});

// ──── Air Quality ───────────────────────────────────────────────────────────

app.get("/api/airquality", (req, res) => {
  res.json(mockData.airQuality);
});

app.get("/api/temphumid", (req, res) => {
  res.json(mockData.tempHumid);
});

// ──── GPS ───────────────────────────────────────────────────────────────────

app.get("/api/gps/latlon", (req, res) => {
  res.json(mockData.gps.latlon);
});

app.get("/api/gps/altitude", (req, res) => {
  res.json(mockData.gps.altitude);
});

app.get("/api/gps/gnss", (req, res) => {
  res.json(mockData.gps.gnssDetails);
});

// ──── Settings ──────────────────────────────────────────────────────────────

app.get("/api/settings", (req, res) => {
  res.json(mockData.settings);
});

app.put("/api/settings", (req, res) => {
  const { theme, timezone, clock_format } = req.body;

  if (theme) mockData.settings.theme = theme;
  if (timezone) mockData.settings.timezone = timezone;
  if (clock_format) mockData.settings.clockFormat = clock_format;

  res.json(mockData.settings);
});

// ============================================================================
// WebSocket Server for Real-time Updates
// ============================================================================

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Set();

wss.on("connection", (ws) => {
  console.log("📱 New WebSocket client connected");
  clients.add(ws);

  // Send initial data
  ws.send(
    JSON.stringify({
      type: "connected",
      message: "Connected to TrailCurrent mock server",
    }),
  );

  ws.on("close", () => {
    console.log("📱 WebSocket client disconnected");
    clients.delete(ws);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
  });
});

// Broadcast updates to all connected clients
function broadcastUpdate(type, data) {
  const message = JSON.stringify({
    type,
    data,
    timestamp: new Date().toISOString(),
  });

  clients.forEach((client) => {
    if (client.readyState === 1) {
      // OPEN
      client.send(message);
    }
  });
}

// ============================================================================
// Simulate Real-time Data Changes
// ============================================================================

// Simulate battery draining/charging
setInterval(() => {
  // Simulate solar power variation
  mockData.energy.solarWatts = Math.floor(150 + Math.random() * 200);

  // Simulate battery percentage changes
  if (mockData.energy.solarWatts > 200) {
    mockData.energy.batteryPercent = Math.min(
      100,
      mockData.energy.batteryPercent + 0.1,
    );
  } else {
    mockData.energy.batteryPercent = Math.max(
      0,
      mockData.energy.batteryPercent - 0.05,
    );
  }

  mockData.energy.batteryVoltage =
    12.0 + (mockData.energy.batteryPercent / 100) * 1.2;

  broadcastUpdate("energy", mockData.energy);
}, 5000); // Every 5 seconds

// Simulate temperature changes
setInterval(() => {
  // Simulate indoor temperature moving toward target
  const diff = mockData.thermostat.targetTemp - mockData.thermostat.currentTemp;
  if (Math.abs(diff) > 0.5) {
    mockData.thermostat.currentTemp += diff * 0.1; // Move 10% closer
    mockData.thermostat.currentTemp =
      Math.round(mockData.thermostat.currentTemp * 10) / 10;
  }

  // Update temp/humid sensor
  mockData.tempHumid.tempInF = mockData.thermostat.currentTemp;
  mockData.tempHumid.tempInC =
    Math.round((((mockData.thermostat.currentTemp - 32) * 5) / 9) * 10) / 10;
  mockData.tempHumid.humidity = 40 + Math.floor(Math.random() * 20); // 40-60%

  broadcastUpdate("temphumid", mockData.tempHumid);
}, 10000); // Every 10 seconds

// Simulate air quality fluctuations
setInterval(() => {
  mockData.airQuality.iaqIndex = Math.max(
    0,
    Math.min(500, mockData.airQuality.iaqIndex + (Math.random() - 0.5) * 10),
  );
  mockData.airQuality.co2Ppm = Math.max(
    400,
    Math.min(2000, mockData.airQuality.co2Ppm + (Math.random() - 0.5) * 50),
  );

  broadcastUpdate("airquality", mockData.airQuality);
}, 15000); // Every 15 seconds

// ============================================================================
// Start Server
// ============================================================================

server.listen(PORT, () => {
  console.log("🚐 TrailCurrent Mock Server");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`🌐 REST API:    http://localhost:${PORT}`);
  console.log(`🔌 WebSocket:   ws://localhost:${PORT}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");
  console.log("📡 Endpoints:");
  console.log("  GET  /api/health");
  console.log("  GET  /api/thermostat");
  console.log("  POST /api/thermostat");
  console.log("  GET  /api/lights");
  console.log("  GET  /api/energy");
  console.log("  GET  /api/water");
  console.log("  GET  /api/airquality");
  console.log("  GET  /api/gps/latlon");
  console.log("  GET  /api/settings");
  console.log("");
  console.log("✅ Server ready! Enter this URL in the app:");
  console.log(`   http://localhost:${PORT}`);
  console.log("");
});
