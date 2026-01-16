const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const { createServer } = require('http')
const { Server } = require('socket.io')
const path = require('path')
require('dotenv').config()

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
})

const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// Soil Data Schema
const soilDataSchema = new mongoose.Schema({
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true },
  ph: { type: Number, required: true },
  moisture: { type: Number, required: true },
  nitrogen: { type: Number, required: true },
  phosphorus: { type: Number, required: true },
  potassium: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
})

const SoilData = mongoose.model('SoilData', soilDataSchema)

// Generate mock sensor data
function generateMockData() {
  return {
    temperature: Math.round((Math.random() * 15 + 20) * 10) / 10,
    humidity: Math.round((Math.random() * 40 + 40) * 10) / 10,
    ph: Math.round((Math.random() * 4 + 5) * 10) / 10,
    moisture: Math.round((Math.random() * 60 + 20) * 10) / 10,
    nitrogen: Math.round(Math.random() * 100),
    phosphorus: Math.round(Math.random() * 50),
    potassium: Math.round(Math.random() * 200)
  }
}

// API Routes
app.get('/api/soil/current', async (req, res) => {
  try {
    const latestData = await SoilData.findOne().sort({ timestamp: -1 })
    if (!latestData) {
      const mockData = generateMockData()
      const newData = new SoilData(mockData)
      await newData.save()
      return res.json(newData)
    }
    res.json(latestData)
  } catch (error) {
    // Return mock data if database fails
    res.json(generateMockData())
  }
})

app.get('/api/soil/history', async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000)
    
    const data = await SoilData.find({
      timestamp: { $gte: startTime }
    }).sort({ timestamp: 1 }).limit(100)
    
    if (data.length === 0) {
      // Generate mock history data
      const mockHistory = []
      for (let i = 0; i < 10; i++) {
        const mockData = generateMockData()
        mockData.timestamp = new Date(Date.now() - (i * 30 * 60 * 1000))
        mockHistory.push(mockData)
      }
      return res.json(mockHistory.reverse())
    }
    
    res.json(data)
  } catch (error) {
    // Return mock data if database fails
    const mockHistory = []
    for (let i = 0; i < 10; i++) {
      const mockData = generateMockData()
      mockData.timestamp = new Date(Date.now() - (i * 30 * 60 * 1000))
      mockHistory.push(mockData)
    }
    res.json(mockHistory.reverse())
  }
})

app.post('/api/soil/data', async (req, res) => {
  try {
    const soilData = new SoilData(req.body)
    await soilData.save()
    io.emit('soilUpdate', soilData)
    res.status(201).json(soilData)
  } catch (error) {
    res.status(400).json({ error: 'Failed to save soil data' })
  }
})

// Socket.IO
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Serve HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Auto-generate mock data every 5 minutes
setInterval(async () => {
  try {
    const mockData = generateMockData()
    const newData = new SoilData(mockData)
    await newData.save()
    io.emit('soilUpdate', newData)
    console.log('Generated new soil data')
  } catch (error) {
    console.log('Mock data generated (no DB)')
  }
}, 5 * 60 * 1000)

// Database connection (optional)
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(() => console.log('MongoDB not connected, using mock data'))
}

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})