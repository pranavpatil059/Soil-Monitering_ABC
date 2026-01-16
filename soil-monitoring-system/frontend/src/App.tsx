import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import SoilMonitoring from './pages/SoilMonitoring'
import Feedback from './pages/Feedback'
import FeedbackDashboard from './pages/FeedbackDashboard'

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/soil-monitoring" replace />} />
              
              <Route path="/soil-monitoring" element={
                <ProtectedRoute>
                  <SoilMonitoring />
                </ProtectedRoute>
              } />
              
              <Route path="/feedback" element={
                <ProtectedRoute>
                  <Feedback />
                </ProtectedRoute>
              } />
              
              <Route path="/feedback-dashboard" element={
                <ProtectedRoute requiredRole="admin">
                  <FeedbackDashboard />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App