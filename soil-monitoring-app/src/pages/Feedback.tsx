import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { useToast } from '../hooks/use-toast'
import { MessageSquare, Star, Send, User } from 'lucide-react'
import type { User as UserType } from '../App'

interface FeedbackProps {
  user: UserType | null
}

export default function Feedback({ user }: FeedbackProps) {
  const [feedback, setFeedback] = useState({
    rating: 0,
    subject: '',
    message: '',
    category: 'general'
  })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleRatingClick = (rating: number) => {
    setFeedback({ ...feedback, rating })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to submit feedback",
        variant: "destructive"
      })
      return
    }

    if (!feedback.rating || !feedback.subject || !feedback.message) {
      toast({
        title: "Incomplete Form",
        description: "Please fill all fields and provide a rating",
        variant: "destructive"
      })
      return
    }

    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      // Store feedback in localStorage for demo
      const existingFeedback = JSON.parse(localStorage.getItem('soilMonitorFeedback') || '[]')
      const newFeedback = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        ...feedback,
        timestamp: new Date().toISOString(),
        status: 'pending'
      }
      
      existingFeedback.push(newFeedback)
      localStorage.setItem('soilMonitorFeedback', JSON.stringify(existingFeedback))

      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback! We'll review it soon.",
      })

      // Reset form
      setFeedback({
        rating: 0,
        subject: '',
        message: '',
        category: 'general'
      })
      setLoading(false)
    }, 1000)
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">Please login to submit feedback</p>
            <Button className="bg-green-600 hover:bg-green-700">
              <a href="/login">Login Now</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-blue-600 rounded-full flex items-center justify-center">
              <MessageSquare className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Share Your Feedback</h1>
          <p className="text-gray-600">Help us improve our soil monitoring system</p>
        </div>

        {/* Feedback Form */}
        <Card className="border-2 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5 text-green-600" />
              <span>Feedback from {user.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Rating */}
              <div>
                <Label className="text-base font-medium">Overall Rating</Label>
                <div className="flex items-center space-x-1 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      className={`p-1 rounded transition-colors ${
                        star <= feedback.rating
                          ? 'text-yellow-500 hover:text-yellow-600'
                          : 'text-gray-300 hover:text-gray-400'
                      }`}
                    >
                      <Star className={`h-8 w-8 ${star <= feedback.rating ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {feedback.rating > 0 && `${feedback.rating} out of 5 stars`}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={feedback.category}
                  onChange={(e) => setFeedback({ ...feedback, category: e.target.value })}
                  className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="general">General Feedback</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="sensor">Sensor Issues</option>
                  <option value="ui">User Interface</option>
                  <option value="data">Data Accuracy</option>
                </select>
              </div>

              {/* Subject */}
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  type="text"
                  value={feedback.subject}
                  onChange={(e) => setFeedback({ ...feedback, subject: e.target.value })}
                  placeholder="Brief description of your feedback"
                  className="mt-1"
                  required
                />
              </div>

              {/* Message */}
              <div>
                <Label htmlFor="message">Message</Label>
                <textarea
                  id="message"
                  value={feedback.message}
                  onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                  placeholder="Please provide detailed feedback..."
                  rows={6}
                  className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4" />
                    <span>Submit Feedback</span>
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Your feedback helps us improve our soil monitoring system. 
            We typically respond within 24-48 hours.
          </p>
        </div>
      </div>
    </div>
  )
}