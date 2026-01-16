import React, { useState, useEffect } from 'react'
import { 
  BarChart3, 
  MessageSquare, 
  Users, 
  TrendingUp,
  Filter,
  Search,
  Eye,
  MessageCircle,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Star,
  Calendar
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'

interface FeedbackItem {
  id: string
  userId: string
  userName: string
  userEmail: string
  type: string
  category: string
  title: string
  description: string
  priority: string
  status: string
  rating: number
  createdAt: string
  adminResponse?: {
    message: string
    respondedBy: string
    respondedAt: string
  }
}

const FeedbackDashboard: React.FC = () => {
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([])
  const [filteredFeedback, setFilteredFeedback] = useState<FeedbackItem[]>([])
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null)
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    category: 'all',
    priority: 'all'
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  // Fetch feedback data
  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const token = localStorage.getItem('token')
        const queryParams = new URLSearchParams()
        
        // Add filters to query params
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== 'all') {
            queryParams.append(key, value)
          }
        })
        
        if (searchTerm) {
          queryParams.append('search', searchTerm)
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL}/feedback?${queryParams}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (data.success) {
          setFeedbackList(data.data.feedback)
          setFilteredFeedback(data.data.feedback)
        } else {
          console.error('Failed to fetch feedback:', data.message)
          // Fallback to mock data if API fails
          const mockFeedback: FeedbackItem[] = [
            {
              id: '1',
              userId: 'user1',
              userName: 'राज पटेल',
              userEmail: 'raj@example.com',
              type: 'bug',
              category: 'soil_monitoring',
              title: 'Sensor data not updating',
              description: 'The soil moisture sensor data has not been updating for the past 2 hours. The last reading was at 2:30 PM.',
              priority: 'high',
              status: 'open',
              rating: 3,
              createdAt: '2024-01-15T10:30:00Z'
            },
            {
              id: '2',
              userId: 'user2',
              userName: 'सुनीता शर्मा',
              userEmail: 'sunita@example.com',
              type: 'feature',
              category: 'dashboard',
              title: 'Add export functionality',
              description: 'It would be great to have an option to export soil data as CSV or PDF reports for record keeping.',
              priority: 'medium',
              status: 'in_progress',
              rating: 5,
              createdAt: '2024-01-14T15:45:00Z',
              adminResponse: {
                message: 'Great suggestion! We are working on this feature and it will be available in the next update.',
                respondedBy: 'Admin',
                respondedAt: '2024-01-14T16:30:00Z'
              }
            },
            {
              id: '3',
              userId: 'user3',
              userName: 'अमित कुमार',
              userEmail: 'amit@example.com',
              type: 'improvement',
              category: 'mobile_app',
              title: 'Better mobile interface',
              description: 'The mobile app interface could be improved for better usability on smaller screens.',
              priority: 'low',
              status: 'resolved',
              rating: 4,
              createdAt: '2024-01-13T09:15:00Z',
              adminResponse: {
                message: 'Thank you for the feedback. We have improved the mobile interface in version 1.2.',
                respondedBy: 'Admin',
                respondedAt: '2024-01-13T14:20:00Z'
              }
            },
            {
              id: '4',
              userId: 'user4',
              userName: 'प्रिया गुप्ता',
              userEmail: 'priya@example.com',
              type: 'complaint',
              category: 'sensors',
              title: 'Inaccurate pH readings',
              description: 'The pH sensor is showing inconsistent readings. Sometimes it shows 8.5, then suddenly drops to 6.2.',
              priority: 'high',
              status: 'open',
              rating: 2,
              createdAt: '2024-01-12T14:20:00Z'
            },
            {
              id: '5',
              userId: 'user5',
              userName: 'विकास यादव',
              userEmail: 'vikas@example.com',
              type: 'compliment',
              category: 'general',
              title: 'Excellent system!',
              description: 'This soil monitoring system has helped me increase my crop yield by 25%. Thank you for this amazing tool!',
              priority: 'low',
              status: 'closed',
              rating: 5,
              createdAt: '2024-01-11T11:10:00Z',
              adminResponse: {
                message: 'Thank you so much for your kind words! We are thrilled to hear about your success.',
                respondedBy: 'Admin',
                respondedAt: '2024-01-11T12:00:00Z'
              }
            }
          ]
          setFeedbackList(mockFeedback)
          setFilteredFeedback(mockFeedback)
        }
      } catch (error) {
        console.error('Error fetching feedback:', error)
        // Fallback to mock data
        const mockFeedback: FeedbackItem[] = [
          {
            id: '1',
            userId: 'user1',
            userName: 'राज पटेल',
            userEmail: 'raj@example.com',
            type: 'bug',
            category: 'soil_monitoring',
            title: 'Sensor data not updating',
            description: 'The soil moisture sensor data has not been updating for the past 2 hours. The last reading was at 2:30 PM.',
            priority: 'high',
            status: 'open',
            rating: 3,
            createdAt: '2024-01-15T10:30:00Z'
          }
        ]
        setFeedbackList(mockFeedback)
        setFilteredFeedback(mockFeedback)
      } finally {
        setLoading(false)
      }
    }

    fetchFeedback()
  }, [filters, searchTerm])

  // Filter and search logic
  useEffect(() => {
    let filtered = feedbackList

    // Apply filters
    if (filters.status !== 'all') {
      filtered = filtered.filter(item => item.status === filters.status)
    }
    if (filters.type !== 'all') {
      filtered = filtered.filter(item => item.type === filters.type)
    }
    if (filters.category !== 'all') {
      filtered = filtered.filter(item => item.category === filters.category)
    }
    if (filters.priority !== 'all') {
      filtered = filtered.filter(item => item.priority === filters.priority)
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.userName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredFeedback(filtered)
  }, [feedbackList, filters, searchTerm])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-800'
      case 'in_progress': return 'bg-yellow-100 text-yellow-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'feature': return <Star className="h-4 w-4 text-blue-500" />
      case 'improvement': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'complaint': return <XCircle className="h-4 w-4 text-orange-500" />
      case 'compliment': return <CheckCircle className="h-4 w-4 text-purple-500" />
      default: return <MessageCircle className="h-4 w-4 text-gray-500" />
    }
  }

  // Statistics
  const stats = {
    total: feedbackList.length,
    open: feedbackList.filter(f => f.status === 'open').length,
    inProgress: feedbackList.filter(f => f.status === 'in_progress').length,
    resolved: feedbackList.filter(f => f.status === 'resolved').length,
    avgRating: feedbackList.reduce((acc, f) => acc + f.rating, 0) / feedbackList.length || 0
  }

  // Chart data
  const statusData = [
    { name: 'Open', value: stats.open, color: '#ef4444' },
    { name: 'In Progress', value: stats.inProgress, color: '#f59e0b' },
    { name: 'Resolved', value: stats.resolved, color: '#10b981' },
    { name: 'Closed', value: feedbackList.filter(f => f.status === 'closed').length, color: '#6b7280' }
  ]

  const typeData = [
    { name: 'Bug', value: feedbackList.filter(f => f.type === 'bug').length },
    { name: 'Feature', value: feedbackList.filter(f => f.type === 'feature').length },
    { name: 'Improvement', value: feedbackList.filter(f => f.type === 'improvement').length },
    { name: 'Complaint', value: feedbackList.filter(f => f.type === 'complaint').length },
    { name: 'Compliment', value: feedbackList.filter(f => f.type === 'compliment').length }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Feedback Dashboard 📊
            </h1>
            <p className="text-gray-600">
              Manage user feedback and support requests
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-600">{stats.total}</p>
            <p className="text-sm text-gray-600">Total Feedback</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Open</p>
              <p className="text-2xl font-bold text-gray-900">{stats.open}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">{stats.resolved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Star className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-gray-900">{stats.avgRating.toFixed(1)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Users</p>
              <p className="text-2xl font-bold text-gray-900">{new Set(feedbackList.map(f => f.userId)).size}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feedback by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feedback by Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search feedback..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Types</option>
              <option value="bug">Bug</option>
              <option value="feature">Feature</option>
              <option value="improvement">Improvement</option>
              <option value="complaint">Complaint</option>
              <option value="compliment">Compliment</option>
            </select>

            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Feedback List ({filteredFeedback.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredFeedback.map((feedback) => (
            <div key={feedback.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {getTypeIcon(feedback.type)}
                    <h4 className="text-lg font-medium text-gray-900">{feedback.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(feedback.status)}`}>
                      {feedback.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(feedback.priority)}`}>
                      {feedback.priority}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-3 line-clamp-2">{feedback.description}</p>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {feedback.userName}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(feedback.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      {feedback.rating}/5
                    </div>
                  </div>

                  {feedback.adminResponse && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                      <p className="text-sm text-green-800">
                        <strong>Admin Response:</strong> {feedback.adminResponse.message}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        Responded by {feedback.adminResponse.respondedBy} on{' '}
                        {new Date(feedback.adminResponse.respondedAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>

                <div className="ml-4 flex space-x-2">
                  <button
                    onClick={() => setSelectedFeedback(feedback)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-green-600">
                    <MessageCircle className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback Detail Modal */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Feedback Details</h2>
                <button
                  onClick={() => setSelectedFeedback(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900">{selectedFeedback.title}</h3>
                  <p className="text-gray-600 mt-2">{selectedFeedback.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">User:</span>
                    <p className="font-medium">{selectedFeedback.userName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Email:</span>
                    <p className="font-medium">{selectedFeedback.userEmail}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Type:</span>
                    <p className="font-medium capitalize">{selectedFeedback.type}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Category:</span>
                    <p className="font-medium">{selectedFeedback.category.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Priority:</span>
                    <p className="font-medium capitalize">{selectedFeedback.priority}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Rating:</span>
                    <p className="font-medium">{selectedFeedback.rating}/5 stars</p>
                  </div>
                </div>

                {selectedFeedback.adminResponse && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                    <h4 className="font-medium text-green-900 mb-2">Admin Response</h4>
                    <p className="text-green-800">{selectedFeedback.adminResponse.message}</p>
                    <p className="text-sm text-green-600 mt-2">
                      By {selectedFeedback.adminResponse.respondedBy} on{' '}
                      {new Date(selectedFeedback.adminResponse.respondedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button className="px-4 py-2 text-gray-600 hover:text-gray-800">
                    Mark as Resolved
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                    Send Response
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FeedbackDashboard