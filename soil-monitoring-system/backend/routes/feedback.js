const express = require('express')
const router = express.Router()
const Feedback = require('../models/Feedback')
const User = require('../models/User')
const { body, validationResult, query } = require('express-validator')

// Validation middleware
const validateFeedback = [
  body('type')
    .isIn(['bug', 'feature', 'improvement', 'complaint', 'compliment', 'question'])
    .withMessage('Invalid feedback type'),
  body('category')
    .isIn(['soil_monitoring', 'dashboard', 'mobile_app', 'sensors', 'alerts', 'general'])
    .withMessage('Invalid feedback category'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
]

const validateAdminResponse = [
  body('message')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Response message must be between 5 and 500 characters')
]

// @route   POST /api/feedback
// @desc    Submit new feedback
// @access  Private
router.post('/', validateFeedback, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const {
      type,
      category,
      title,
      description,
      rating,
      deviceInfo,
      location,
      tags
    } = req.body

    const feedback = new Feedback({
      userId: req.user.id,
      type,
      category,
      title,
      description,
      rating,
      deviceInfo,
      location,
      tags: tags || []
    })

    await feedback.save()
    await feedback.populate('userId', 'name email')

    // Emit real-time notification to admins
    const io = req.app.get('io')
    io.emit('new-feedback', {
      id: feedback._id,
      type: feedback.type,
      title: feedback.title,
      userName: feedback.userId.name,
      priority: feedback.priority,
      createdAt: feedback.createdAt
    })

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: feedback
    })
  } catch (error) {
    console.error('Submit feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   GET /api/feedback
// @desc    Get user's feedback or all feedback (admin)
// @access  Private
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed', 'rejected']),
  query('type').optional().isIn(['bug', 'feature', 'improvement', 'complaint', 'compliment', 'question']),
  query('category').optional().isIn(['soil_monitoring', 'dashboard', 'mobile_app', 'sensors', 'alerts', 'general']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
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

    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    // Build filter object
    let filter = {}
    
    // If not admin, only show user's own feedback
    if (req.user.role !== 'admin') {
      filter.userId = req.user.id
    }

    // Apply filters
    if (req.query.status) filter.status = req.query.status
    if (req.query.type) filter.type = req.query.type
    if (req.query.category) filter.category = req.query.category
    if (req.query.priority) filter.priority = req.query.priority
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ]
    }

    const [feedback, total] = await Promise.all([
      Feedback.find(filter)
        .populate('userId', 'name email')
        .populate('adminResponse.respondedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Feedback.countDocuments(filter)
    ])

    res.json({
      success: true,
      data: {
        feedback,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    })
  } catch (error) {
    console.error('Get feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   GET /api/feedback/statistics
// @desc    Get feedback statistics (admin only)
// @access  Private (Admin)
router.get('/statistics', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      })
    }

    const [stats, categoryStats] = await Promise.all([
      Feedback.getStatistics(),
      Feedback.getByCategory()
    ])

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          total: 0,
          open: 0,
          inProgress: 0,
          resolved: 0,
          closed: 0,
          avgRating: 0
        },
        byCategory: categoryStats
      }
    })
  } catch (error) {
    console.error('Get feedback statistics error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   GET /api/feedback/:id
// @desc    Get specific feedback by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('adminResponse.respondedBy', 'name')

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    // Check if user can access this feedback
    if (req.user.role !== 'admin' && !feedback.userId._id.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    res.json({
      success: true,
      data: feedback
    })
  } catch (error) {
    console.error('Get feedback by ID error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   PUT /api/feedback/:id/response
// @desc    Add admin response to feedback
// @access  Private (Admin)
router.put('/:id/response', validateAdminResponse, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      })
    }

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const feedback = await Feedback.findById(req.params.id)
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    await feedback.addAdminResponse(req.body.message, req.user.id)
    await feedback.populate('userId', 'name email')
    await feedback.populate('adminResponse.respondedBy', 'name')

    // Emit real-time notification to user
    const io = req.app.get('io')
    io.to(`user-${feedback.userId._id}`).emit('feedback-response', {
      feedbackId: feedback._id,
      title: feedback.title,
      response: feedback.adminResponse.message,
      respondedBy: feedback.adminResponse.respondedBy.name
    })

    res.json({
      success: true,
      message: 'Response added successfully',
      data: feedback
    })
  } catch (error) {
    console.error('Add admin response error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add response',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   PUT /api/feedback/:id/status
// @desc    Update feedback status
// @access  Private (Admin)
router.put('/:id/status', [
  body('status')
    .isIn(['open', 'in_progress', 'resolved', 'closed', 'rejected'])
    .withMessage('Invalid status')
], async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      })
    }

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const feedback = await Feedback.findById(req.params.id)
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    const oldStatus = feedback.status
    feedback.status = req.body.status

    // Set timestamps based on status
    if (req.body.status === 'resolved' && oldStatus !== 'resolved') {
      feedback.resolvedAt = new Date()
    } else if (req.body.status === 'closed' && oldStatus !== 'closed') {
      feedback.closedAt = new Date()
    }

    await feedback.save()
    await feedback.populate('userId', 'name email')

    // Emit real-time notification
    const io = req.app.get('io')
    io.to(`user-${feedback.userId._id}`).emit('feedback-status-update', {
      feedbackId: feedback._id,
      title: feedback.title,
      oldStatus,
      newStatus: feedback.status
    })

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: feedback
    })
  } catch (error) {
    console.error('Update feedback status error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   PUT /api/feedback/:id/priority
// @desc    Update feedback priority
// @access  Private (Admin)
router.put('/:id/priority', [
  body('priority')
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority')
], async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      })
    }

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { priority: req.body.priority },
      { new: true }
    ).populate('userId', 'name email')

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    res.json({
      success: true,
      message: 'Priority updated successfully',
      data: feedback
    })
  } catch (error) {
    console.error('Update feedback priority error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update priority',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   POST /api/feedback/:id/vote
// @desc    Vote on feedback (upvote/downvote)
// @access  Private
router.post('/:id/vote', [
  body('vote')
    .isIn(['up', 'down'])
    .withMessage('Vote must be either "up" or "down"')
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

    const feedback = await Feedback.findById(req.params.id)
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    // Check if feedback is public or user owns it
    if (!feedback.isPublic && !feedback.userId.equals(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot vote on private feedback'
      })
    }

    await feedback.addVote(req.user.id, req.body.vote)

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      data: {
        upvotes: feedback.votes.upvotes,
        downvotes: feedback.votes.downvotes,
        totalVotes: feedback.totalVotes
      }
    })
  } catch (error) {
    console.error('Vote on feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to record vote',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback (user can delete own, admin can delete any)
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    // Check permissions
    if (req.user.role !== 'admin' && !feedback.userId.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    await Feedback.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    })
  } catch (error) {
    console.error('Delete feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    })
  }
})

module.exports = router