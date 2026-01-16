# 🌱 Soil Monitoring App

Simple and clean soil monitoring dashboard with real-time sensor data visualization.

## ✨ Features

- **Real-time Soil Data** - Temperature, Humidity, pH, Moisture
- **Nutrient Monitoring** - Nitrogen, Phosphorus, Potassium levels
- **Live Charts** - 24-hour historical data visualization
- **Auto Updates** - Data refreshes every 5 minutes
- **Responsive Design** - Works on mobile and desktop

## 🚀 Quick Start

### Local Development

1. **Clone and Install**
```bash
git clone <repository-url>
cd soil-monitoring-app
npm run install-all
```

2. **Setup Environment**
```bash
cp .env.example .env
# Edit .env with your MongoDB URI
```

3. **Run Development**
```bash
npm run dev
```

4. **Access App**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Deploy to Vercel

```bash
deploy.bat
```

Or manually:
```bash
vercel --prod --name soil-monitoring-app
```

## 📊 API Endpoints

- `GET /api/soil/current` - Get latest soil data
- `GET /api/soil/history?hours=24` - Get historical data
- `POST /api/soil/data` - Add new sensor reading

## 🔧 Environment Variables

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/soil-monitoring
PORT=5000
```

## 📱 Screenshots

### Dashboard View
- Real-time sensor readings with color-coded status
- Temperature, Humidity, pH, and Moisture monitoring
- Nutrient levels (N-P-K) with progress bars

### Charts
- 24-hour temperature and humidity trends
- pH and moisture level area charts
- Auto-updating with Socket.io

## 🛠️ Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Charts**: Recharts
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Real-time**: Socket.io
- **Deployment**: Vercel

## 📈 Data Monitoring

The app automatically generates realistic sensor data every 5 minutes:
- **Temperature**: 20-35°C
- **Humidity**: 40-80%
- **pH**: 5-9
- **Moisture**: 20-80%
- **Nutrients**: Realistic NPK values

## 🎯 Optimal Ranges

- **Temperature**: 20-30°C (Green)
- **Humidity**: 50-70% (Green)
- **pH**: 6.0-7.5 (Green)
- **Moisture**: 40-70% (Green)

Values outside optimal ranges show in yellow (warning) or red (critical).

## 🔄 Real-time Updates

- Socket.io connection for live data
- Auto-refresh every 5 minutes
- Instant updates when new data arrives
- No page refresh needed

## 📱 Mobile Responsive

- Optimized for all screen sizes
- Touch-friendly interface
- Responsive charts and cards
- Mobile-first design

---

**Made with 💚 for sustainable agriculture**