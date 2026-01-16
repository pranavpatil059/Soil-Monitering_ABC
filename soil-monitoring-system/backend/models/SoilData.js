const mongoose = require('mongoose')

const soilDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sensorId: {
    type: String,
    required: [true, 'Sensor ID is required'],
    trim: true
  },
  location: {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true
    },
    coordinates: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    },
    fieldSize: {
      type: Number,
      min: [0, 'Field size cannot be negative']
    },
    cropType: {
      type: String,
      trim: true
    }
  },
  readings: {
    temperature: {
      value: {
        type: Number,
        required: [true, 'Temperature reading is required'],
        min: [-50, 'Temperature cannot be below -50°C'],
        max: [80, 'Temperature cannot be above 80°C']
      },
      unit: {
        type: String,
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius'
      },
      status: {
        type: String,
        enum: ['optimal', 'warning', 'critical'],
        default: 'optimal'
      }
    },
    moisture: {
      value: {
        type: Number,
        required: [true, 'Moisture reading is required'],
        min: [0, 'Moisture cannot be below 0%'],
        max: [100, 'Moisture cannot be above 100%']
      },
      unit: {
        type: String,
        enum: ['percentage', 'volumetric'],
        default: 'percentage'
      },
      status: {
        type: String,
        enum: ['dry', 'optimal', 'wet'],
        default: 'optimal'
      }
    },
    pH: {
      value: {
        type: Number,
        required: [true, 'pH reading is required'],
        min: [0, 'pH cannot be below 0'],
        max: [14, 'pH cannot be above 14']
      },
      status: {
        type: String,
        enum: ['acidic', 'neutral', 'alkaline'],
        default: 'neutral'
      }
    },
    nutrients: {
      nitrogen: {
        type: Number,
        min: [0, 'Nitrogen level cannot be negative'],
        max: [1000, 'Nitrogen level too high']
      },
      phosphorus: {
        type: Number,
        min: [0, 'Phosphorus level cannot be negative'],
        max: [1000, 'Phosphorus level too high']
      },
      potassium: {
        type: Number,
        min: [0, 'Potassium level cannot be negative'],
        max: [1000, 'Potassium level too high']
      }
    },
    conductivity: {
      value: {
        type: Number,
        min: [0, 'Conductivity cannot be negative']
      },
      unit: {
        type: String,
        default: 'µS/cm'
      }
    },
    light: {
      value: {
        type: Number,
        min: [0, 'Light intensity cannot be negative']
      },
      unit: {
        type: String,
        default: 'lux'
      }
    }
  },
  batteryLevel: {
    type: Number,
    min: [0, 'Battery level cannot be below 0%'],
    max: [100, 'Battery level cannot be above 100%']
  },
  signalStrength: {
    type: Number,
    min: [-120, 'Signal strength too low'],
    max: [0, 'Signal strength too high']
  },
  alerts: [{
    type: {
      type: String,
      enum: ['low_moisture', 'high_temperature', 'low_battery', 'ph_imbalance', 'nutrient_deficiency'],
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    message: {
      type: String,
      required: true
    },
    acknowledged: {
      type: Boolean,
      default: false
    },
    acknowledgedAt: Date,
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  metadata: {
    firmware: String,
    hardwareVersion: String,
    calibrationDate: Date,
    lastMaintenance: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better query performance
soilDataSchema.index({ userId: 1, createdAt: -1 })
soilDataSchema.index({ sensorId: 1 })
soilDataSchema.index({ 'location.coordinates': '2dsphere' })
soilDataSchema.index({ createdAt: -1 })
soilDataSchema.index({ 'alerts.acknowledged': 1 })

// Virtual for overall health status
soilDataSchema.virtual('healthStatus').get(function() {
  const { temperature, moisture, pH } = this.readings
  
  let score = 0
  let factors = 0
  
  // Temperature scoring
  if (temperature.status === 'optimal') score += 100
  else if (temperature.status === 'warning') score += 60
  else score += 20
  factors++
  
  // Moisture scoring
  if (moisture.status === 'optimal') score += 100
  else if (moisture.status === 'dry' || moisture.status === 'wet') score += 40
  factors++
  
  // pH scoring
  if (pH.status === 'neutral') score += 100
  else score += 50
  factors++
  
  const averageScore = score / factors
  
  if (averageScore >= 80) return 'excellent'
  if (averageScore >= 60) return 'good'
  if (averageScore >= 40) return 'fair'
  return 'poor'
})

// Method to determine pH status
soilDataSchema.methods.determinePHStatus = function() {
  const pH = this.readings.pH.value
  if (pH < 6.0) return 'acidic'
  if (pH > 8.0) return 'alkaline'
  return 'neutral'
}

// Method to determine moisture status
soilDataSchema.methods.determineMoistureStatus = function() {
  const moisture = this.readings.moisture.value
  if (moisture < 30) return 'dry'
  if (moisture > 80) return 'wet'
  return 'optimal'
}

// Method to determine temperature status
soilDataSchema.methods.determineTemperatureStatus = function() {
  const temp = this.readings.temperature.value
  if (temp < 10 || temp > 35) return 'critical'
  if (temp < 15 || temp > 30) return 'warning'
  return 'optimal'
}

// Pre-save middleware to auto-determine statuses
soilDataSchema.pre('save', function(next) {
  this.readings.pH.status = this.determinePHStatus()
  this.readings.moisture.status = this.determineMoistureStatus()
  this.readings.temperature.status = this.determineTemperatureStatus()
  next()
})

// Static method to get latest readings for a user
soilDataSchema.statics.getLatestReadings = function(userId, limit = 10) {
  return this.find({ userId, isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email')
}

// Static method to get readings by date range
soilDataSchema.statics.getReadingsByDateRange = function(userId, startDate, endDate) {
  return this.find({
    userId,
    isActive: true,
    createdAt: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }).sort({ createdAt: -1 })
}

// Static method to get active alerts
soilDataSchema.statics.getActiveAlerts = function(userId) {
  return this.find({
    userId,
    isActive: true,
    'alerts.acknowledged': false
  }).select('alerts sensorId location.name createdAt')
}

module.exports = mongoose.model('SoilData', soilDataSchema)