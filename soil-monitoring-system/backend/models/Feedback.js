const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['bug', 'feature', 'improvement', 'complaint', 'compliment', 'question'],
    required: [true, 'Feedback type is required']
  },
  category: {
    type: String,
    enum: ['soil_monitoring', 'dashboard', 'mobile_app', 'sensors', 'alerts', 'general'],
    required: [true, 'Feedback category is required']
  },
  title: {
    type: String,
    required: [true, 'Feedback title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Feedback description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'open'
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  attachments: [{
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    mimetype: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    url: {
      type: String,
      required: true
    }
  }],
  deviceInfo: {
    userAgent: String,
    platform: String,
    screenResolution: String,
    browserVersion: String
  },
  location: {
    ip: String,
    country: String,
    city: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  adminResponse: {
    message: {
      type: String,
      maxlength: [500, 'Admin response cannot exceed 500 characters']
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  votes: {
    upvotes: {
      type: Number,
      default: 0
    },
    downvotes: {
      type: Number,
      default: 0
    },
    voters: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      vote: {
        type: String,
        enum: ['up', 'down']
      }
    }]
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  resolvedAt: Date,
  closedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
feedbackSchema.index({ userId: 1, createdAt: -1 })
feedbackSchema.index({ status: 1, priority: -1 })
feedbackSchema.index({ type: 1, category: 1 })
feedbackSchema.index({ createdAt: -1 })
feedbackSchema.index({ tags: 1 })
feedbackSchema.index({ isPublic: 1 })

// Virtual for total votes
feedbackSchema.virtual('totalVotes').get(function() {
  return this.votes.upvotes - this.votes.downvotes
})

// Virtual for response time (in hours)
feedbackSchema.virtual('responseTime').get(function() {
  if (!this.adminResponse.respondedAt) return null
  
  const diffMs = this.adminResponse.respondedAt - this.createdAt
  return Math.round(diffMs / (1000 * 60 * 60)) // Convert to hours
})

// Virtual for resolution time (in hours)
feedbackSchema.virtual('resolutionTime').get(function() {
  if (!this.resolvedAt) return null
  
  const diffMs = this.resolvedAt - this.createdAt
  return Math.round(diffMs / (1000 * 60 * 60)) // Convert to hours
})

// Method to add admin response
feedbackSchema.methods.addAdminResponse = function(message, adminId) {
  this.adminResponse = {
    message,
    respondedBy: adminId,
    respondedAt: new Date()
  }
  
  if (this.status === 'open') {
    this.status = 'in_progress'
  }
  
  return this.save()
}

// Method to resolve feedback
feedbackSchema.methods.resolve = function(adminId) {
  this.status = 'resolved'
  this.resolvedAt = new Date()
  
  if (!this.adminResponse.respondedBy) {
    this.adminResponse.respondedBy = adminId
    this.adminResponse.respondedAt = new Date()
  }
  
  return this.save()
}

// Method to close feedback
feedbackSchema.methods.close = function() {
  this.status = 'closed'
  this.closedAt = new Date()
  return this.save()
}

// Method to add vote
feedbackSchema.methods.addVote = function(userId, voteType) {
  // Remove existing vote from this user
  this.votes.voters = this.votes.voters.filter(
    voter => !voter.userId.equals(userId)
  )
  
  // Add new vote
  this.votes.voters.push({
    userId,
    vote: voteType
  })
  
  // Recalculate vote counts
  this.votes.upvotes = this.votes.voters.filter(v => v.vote === 'up').length
  this.votes.downvotes = this.votes.voters.filter(v => v.vote === 'down').length
  
  return this.save()
}

// Static method to get feedback statistics
feedbackSchema.statics.getStatistics = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
        closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
        avgRating: { $avg: '$rating' }
      }
    }
  ])
}

// Static method to get feedback by category
feedbackSchema.statics.getByCategory = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    },
    { $sort: { count: -1 } }
  ])
}

// Static method to get trending feedback
feedbackSchema.statics.getTrending = function(limit = 10) {
  return this.find({ isPublic: true })
    .sort({ 'votes.upvotes': -1, createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name')
}

// Pre-save middleware to auto-set priority based on type
feedbackSchema.pre('save', function(next) {
  if (this.isNew) {
    switch (this.type) {
      case 'bug':
        if (!this.priority || this.priority === 'medium') {
          this.priority = 'high'
        }
        break
      case 'complaint':
        if (!this.priority || this.priority === 'medium') {
          this.priority = 'high'
        }
        break
      case 'feature':
      case 'improvement':
        if (!this.priority) {
          this.priority = 'medium'
        }
        break
      default:
        if (!this.priority) {
          this.priority = 'low'
        }
    }
  }
  next()
})

module.exports = mongoose.model('Feedback', feedbackSchema)