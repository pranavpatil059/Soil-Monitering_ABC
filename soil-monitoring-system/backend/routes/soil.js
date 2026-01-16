const express = require('express')
const { body, validationResult } = require('express-validator')
const SoilData = require('../models/SoilData')
const { requireRole } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/soil/data
// @desc    Get soil sensor data for user
// @access  Private
router.get('/data', async (req, res) => {
  try {
    const { limit = 10, sensorId, startDate, endDate } = req.query
    
    let query = { userId: req.user.userId, isActive: true }
    
    if (sensorId) {
      query.sensorId = sensorId
    }
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }
    
    const soilData = await SoilData.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('userId', 'name email')
    
    res.json({
      success: true,
      count: soilData.length,
      data: soilData
    })
  } catch (error) {
    console.error('Get soil data error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// @route   POST /api/soil/data
// @desc    Add new soil sensor reading (for IoT devices)
// @access  Private
router.post('/data', [
  body('sensorId').notEmpty().withMessage('Sensor ID is required'),
  body('location.name').notEmpty().withMessage('Location name is required'),
  body('readings.temperature.value').isNumeric().withMessage('Temperature value must be numeric'),
  body('readings.moisture.value').isNumeric().withMessage('Moisture value must be numeric'),
  body('readings.pH.value').isNumeric().withMessage('pH value must be numeric')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const soilData = new SoilData({
      userId: req.user.userId,
      ...req.body
    })

    await soilData.save()

    // Emit real-time update via Socket.IO
    const io = req.app.get('io')
    io.to(`user-${req.user.userId}`).emit('soilDataUpdate', soilData)

    res.status(201).json({
      success: true,
      message: 'Soil data added successfully',
      data: soilData
    })
  } catch (error) {
    console.error('Add soil data error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// @route   GET /api/soil/sensors
// @desc    Get list of user's sensors
// @access  Private
router.get('/sensors', async (req, res) => {
  try {
    const sensors = await SoilData.aggregate([
      { $match: { userId: req.user.userId, isActive: true } },
      {
        $group: {
          _id: '$sensorId',
          location: { $first: '$location' },
          lastReading: { $max: '$createdAt' },
          totalReadings: { $sum: 1 }
        }
      },
      { $sort: { lastReading: -1 } }
    ])

    res.json({
      success: true,
      count: sensors.length,
      data: sensors
    })
  } catch (error) {
    console.error('Get sensors error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// @route   GET /api/soil/alerts
// @desc    Get active alerts for user
// @access  Private
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await SoilData.getActiveAlerts(req.user.userId)
    
    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    })
  } catch (error) {
    console.error('Get alerts error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// @route   PUT /api/soil/alerts/:id/acknowledge
// @desc    Acknowledge an alert
// @access  Private
router.put('/alerts/:id/acknowledge', async (req, res) => {
  try {
    const soilData = await SoilData.findOne({
      _id: req.params.id,
      userId: req.user.userId
    })

    if (!soilData) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      })
    }

    // Mark alerts as acknowledged
    soilData.alerts.forEach(alert => {
      if (!alert.acknowledged) {
        alert.acknowledged = true
        alert.acknowledgedAt = new Date()
        alert.acknowledgedBy = req.user.userId
      }
    })

    await soilData.save()

    res.json({
      success: true,
      message: 'Alert acknowledged successfully'
    })
  } catch (error) {
    console.error('Acknowledge alert error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// @route   GET /api/soil/statistics
// @desc    Get soil data statistics
// @access  Private
router.get('/statistics', async (req, res) => {
  try {
    const { period = '7d' } = req.query
    
    let startDate = new Date()
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24)
        break
      case '7d':
        startDate.setDate(startDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(startDate.getDate() - 30)
        break
      default:
        startDate.setDate(startDate.getDate() - 7)
    }

    const stats = await SoilData.aggregate([
      {
        $match: {
          userId: req.user.userId,
          isActive: true,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          avgTemperature: { $avg: '$readings.temperature.value' },
          avgMoisture: { $avg: '$readings.moisture.value' },
          avgPH: { $avg: '$readings.pH.value' },
          totalReadings: { $sum: 1 },
          activeSensors: { $addToSet: '$sensorId' }
        }
      }
    ])

    const result = stats[0] || {
      avgTemperature: 0,
      avgMoisture: 0,
      avgPH: 0,
      totalReadings: 0,
      activeSensors: []
    }

    result.activeSensorCount = result.activeSensors.length

    res.json({
      success: true,
      period,
      data: result
    })
  } catch (error) {
    console.error('Get statistics error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

module.exports = router