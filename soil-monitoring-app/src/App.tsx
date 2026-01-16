import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import SoilMonitoring from './pages/SoilMonitoring'
import Feedback from './pages/Feedback'
import FeedbackDashboard from './pages/FeedbackDashboard'
import { Toaster } from './components/ui/toaster'

export interface User {
  id: string
  name: string
  email: string
  role: 'farmer' | 'admin'
}

function App() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('soilMonitorUser')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const login = (userData: User) => {
    setUser(userData)
    localStorage.setItem('soilMonitorUser', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('soilMonitorUser')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Navbar user={user} onLogout={logout} />
      <main className="pt-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={login} />} />
          <Route path="/register" element={<Register onLogin={login} />} />
          <Route path="/soil-monitoring" element={<SoilMonitoring user={user} />} />
          <Route path="/feedback" element={<Feedback user={user} />} />
          <Route path="/dashboard" element={<FeedbackDashboard user={user} />} />
        </Routes>
      </main>
      <Toaster />
    </div>
  )
}

export default App