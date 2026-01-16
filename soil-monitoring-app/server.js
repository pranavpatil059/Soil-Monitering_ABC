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
app.use(express.static(path.join(__dirname, 'client/dist')))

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
    temperature: Math.round((Math.random() * 15 + 20) * 10) / 10, // 20-35°C
    humidity: Math.round((Math.random() * 40 + 40) * 10) / 10,    // 40-80%
    ph: Math.round((Math.random() * 4 + 5) * 10) / 10,           // 5-9 pH
    moisture: Math.round((Math.random() * 60 + 20) * 10) / 10,   // 20-80%
    nitrogen: Math.round(Math.random() * 100),                   // 0-100 ppm
    phosphorus: Math.round(Math.random() * 50),                  // 0-50 ppm
    potassium: Math.round(Math.random() * 200)                   // 0-200 ppm
  }
}

// API Routes
app.get('/api/soil/current', async (req, res) => {
  try {
    const latestData = await SoilData.findOne().sort({ timestamp: -1 })
    if (!latestData) {
      // Generate and save mock data if no data exists
      const mockData = generateMockData()
      const newData = new SoilData(mockData)
      await newData.save()
      return res.json(newData)
    }
    res.json(latestData)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch soil data' })
  }
})

app.get('/api/soil/history', async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000)
    
    const data = await SoilData.find({
      timestamp: { $gte: startTime }
    }).sort({ timestamp: 1 }).limit(100)
    
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch soil history' })
  }
})

app.post('/api/soil/data', async (req, res) => {
  try {
    const soilData = new SoilData(req.body)
    await soilData.save()
    
    // Emit real-time update
    io.emit('soilUpdate', soilData)
    
    res.status(201).json(soilData)
  } catch (error) {
    res.status(400).json({ error: 'Failed to save soil data' })
  }
})

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'))
})

// Auto-generate mock data every 5 minutes
setInterval(async () => {
  try {
    const mockData = generateMockData()
    const newData = new SoilData(mockData)
    await newData.save()
    
    // Emit to all connected clients
    io.emit('soilUpdate', newData)
    console.log('Generated new soil data:', mockData)
  } catch (error) {
    console.error('Error generating mock data:', error)
  }
}, 5 * 60 * 1000) // 5 minutes

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/soil-monitoring')
  .then(() => {
    console.log('Connected to MongoDB')
    
    // Generate initial data if database is empty
    SoilData.countDocuments().then(count => {
      if (count === 0) {
        console.log('Generating initial soil data...')
        const initialData = []
        for (let i = 0; i < 10; i++) {
          const data = generateMockData()
          data.timestamp = new Date(Date.now() - (i * 30 * 60 * 1000)) // 30 min intervals
          initialData.push(data)
        }
        SoilData.insertMany(initialData)
          .then(() => console.log('Initial data generated'))
          .catch(err => console.error('Error generating initial data:', err))
      }
    })
    
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch(error => {
    console.error('Database connection error:', error)
    process.exit(1)
  })