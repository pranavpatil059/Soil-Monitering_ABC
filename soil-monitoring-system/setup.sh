#!/bin/bash

echo "🌱 Setting up Soil Monitoring System..."
echo "======================================"

# Create project directories
echo "📁 Creating project structure..."
mkdir -p frontend/src/{components,pages,contexts,hooks,utils,types}
mkdir -p backend/{routes,models,middleware,controllers,utils,scripts,tests}
mkdir -p iot/{arduino,sensors,mqtt}
mkdir -p docs/{api,deployment,user-guide}
mkdir -p logs

# Frontend setup
echo "⚛️  Setting up Frontend..."
cd frontend

# Install frontend dependencies
if command -v npm &> /dev/null; then
    echo "📦 Installing frontend dependencies..."
    npm install
else
    echo "❌ npm not found. Please install Node.js first."
    exit 1
fi

# Create additional frontend files
echo "📄 Creating frontend configuration files..."

# Vite config
cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
EOF

# Tailwind config
cat > tailwind.config.js << 'EOF'
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
EOF

# PostCSS config
cat > postcss.config.js << 'EOF'
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
EOF

# TypeScript config
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF

# Environment file
cat > .env.example << 'EOF'
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=Soil Monitoring System
VITE_APP_VERSION=1.0.0
EOF

cp .env.example .env

cd ..

# Backend setup
echo "🚀 Setting up Backend..."
cd backend

# Install backend dependencies
if command -v npm &> /dev/null; then
    echo "📦 Installing backend dependencies..."
    npm install
else
    echo "❌ npm not found. Please install Node.js first."
    exit 1
fi

# Copy environment file
cp .env.example .env

# Create additional backend files
echo "📄 Creating backend configuration files..."

# Create middleware directory and files
mkdir -p middleware

# Auth middleware
cat > middleware/auth.js << 'EOF'
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId)

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      })
    }

    req.user = decoded
    next()
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid token'
    })
  }
}

const requireRole = (role) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.userId)
      
      if (!user || user.role !== role) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        })
      }
      
      next()
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Server error'
      })
    }
  }
}

module.exports = {
  authenticateToken,
  requireRole
}
EOF

# Error handler middleware
cat > middleware/errorHandler.js << 'EOF'
const errorHandler = (err, req, res, next) => {
  console.error(err.stack)

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message)
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors
    })
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0]
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    })
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    })
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    })
  }

  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error'
  })
}

module.exports = errorHandler
EOF

cd ..

# IoT setup
echo "🔌 Setting up IoT components..."
mkdir -p iot/arduino

# Arduino code example
cat > iot/arduino/soil_sensor.ino << 'EOF'
/*
  Soil Monitoring System - Arduino Code
  Reads soil moisture, temperature, pH, and sends data via WiFi
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// API endpoint
const char* serverURL = "http://your-server.com/api/soil/data";
const char* apiKey = "YOUR_API_KEY";

// Sensor pins
#define DHT_PIN 2
#define MOISTURE_PIN A0
#define PH_PIN A1
#define DHT_TYPE DHT22

DHT dht(DHT_PIN, DHT_TYPE);

// Sensor data structure
struct SensorData {
  float temperature;
  float humidity;
  int moisture;
  float pH;
  int batteryLevel;
  int signalStrength;
};

void setup() {
  Serial.begin(115200);
  dht.begin();
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  Serial.println("Connected to WiFi");
}

void loop() {
  SensorData data = readSensors();
  sendDataToServer(data);
  
  // Sleep for 5 minutes
  delay(300000);
}

SensorData readSensors() {
  SensorData data;
  
  // Read temperature and humidity
  data.temperature = dht.readTemperature();
  data.humidity = dht.readHumidity();
  
  // Read soil moisture (0-1023, convert to percentage)
  int moistureRaw = analogRead(MOISTURE_PIN);
  data.moisture = map(moistureRaw, 0, 1023, 0, 100);
  
  // Read pH (simplified calculation)
  int phRaw = analogRead(PH_PIN);
  data.pH = map(phRaw, 0, 1023, 0, 14);
  
  // Get battery level and signal strength
  data.batteryLevel = getBatteryLevel();
  data.signalStrength = WiFi.RSSI();
  
  return data;
}

void sendDataToServer(SensorData data) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Authorization", String("Bearer ") + apiKey);
    
    // Create JSON payload
    DynamicJsonDocument doc(1024);
    doc["sensorId"] = "SENSOR_001";
    doc["readings"]["temperature"]["value"] = data.temperature;
    doc["readings"]["moisture"]["value"] = data.moisture;
    doc["readings"]["pH"]["value"] = data.pH;
    doc["batteryLevel"] = data.batteryLevel;
    doc["signalStrength"] = data.signalStrength;
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    int httpResponseCode = http.POST(jsonString);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Data sent successfully");
      Serial.println(response);
    } else {
      Serial.println("Error sending data");
    }
    
    http.end();
  }
}

int getBatteryLevel() {
  // Simplified battery level reading
  // Replace with actual battery monitoring circuit
  return random(20, 100);
}
EOF

# Documentation
echo "📚 Creating documentation..."
cat > README.md << 'EOF'
# Soil Monitoring System

A comprehensive IoT-based soil monitoring platform for smart agriculture.

## Features

### 🌱 Soil Health Monitoring
- Real-time soil moisture tracking
- Temperature and pH monitoring
- Nutrient level analysis
- Automated alerts and recommendations

### 👤 User Management
- Secure authentication system
- Role-based access control
- User profiles and preferences
- Multi-farm management

### 📊 Dashboard & Analytics
- Real-time data visualization
- Historical trend analysis
- Customizable alerts
- Export capabilities

### 💬 Feedback System
- User feedback collection
- Admin response management
- Priority-based ticketing
- Public feedback voting

### 🔌 IoT Integration
- Arduino/ESP32 support
- Multiple sensor types
- Wireless data transmission
- Battery monitoring

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 4.4+
- Arduino IDE (for IoT components)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd soil-monitoring-system
   ```

2. **Run setup script**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

3. **Start the services**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

### Environment Configuration

Copy `.env.example` to `.env` in both frontend and backend directories and update the values:

**Backend (.env)**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/soil-monitoring
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Project Structure

```
soil-monitoring-system/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
│   └── package.json
├── backend/           # Node.js backend API
│   ├── models/        # MongoDB models
│   ├── routes/        # API routes
│   ├── middleware/    # Express middleware
│   └── package.json
├── iot/              # IoT device code
│   └── arduino/      # Arduino sketches
└── docs/             # Documentation
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Soil Data
- `GET /api/soil/data` - Get soil readings
- `POST /api/soil/data` - Add new reading
- `GET /api/soil/alerts` - Get active alerts

### Feedback
- `GET /api/feedback` - Get user feedback
- `POST /api/feedback` - Submit feedback
- `PUT /api/feedback/:id` - Update feedback

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/charts` - Get chart data

## IoT Setup

### Hardware Requirements
- ESP32 or Arduino with WiFi
- DHT22 (Temperature/Humidity sensor)
- Soil moisture sensor
- pH sensor (optional)
- Breadboard and jumper wires

### Wiring Diagram
```
ESP32          Sensor
GPIO2    -->   DHT22 Data
A0       -->   Moisture Sensor
A1       -->   pH Sensor
3.3V     -->   Sensor VCC
GND      -->   Sensor GND
```

### Arduino Setup
1. Install required libraries:
   - WiFi
   - HTTPClient
   - ArduinoJson
   - DHT sensor library

2. Update the Arduino code with your WiFi credentials and server URL

3. Upload the code to your ESP32/Arduino

## Deployment

### Production Deployment
1. Build the frontend: `npm run build`
2. Set production environment variables
3. Deploy to your preferred hosting platform

### Docker Deployment
```bash
docker-compose up -d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Email: support@soilmonitoring.com
- Documentation: [docs/](./docs/)
EOF

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "🚀 Next steps:"
echo "1. Update .env files in both frontend and backend directories"
echo "2. Start MongoDB service"
echo "3. Run 'cd backend && npm run dev' in one terminal"
echo "4. Run 'cd frontend && npm run dev' in another terminal"
echo "5. Visit http://localhost:5173 to access the application"
echo ""
echo "📚 Check README.md for detailed documentation"
echo "🔧 IoT setup instructions are in iot/arduino/ directory"
echo ""
echo "Happy farming! 🌱"
EOF