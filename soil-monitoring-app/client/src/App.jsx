import React, { useState, useEffect } from 'react'
import { 
  Thermometer, 
  Droplets, 
  Activity, 
  Beaker,
  Leaf,
  Zap,
  TrendingUp,
  RefreshCw
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import io from 'socket.io-client'

function App() {
  const [currentData, setCurrentData] = useState(null)
  const [historyData, setHistoryData] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    // Fetch initial data
    fetchCurrentData()
    fetchHistoryData()

    // Setup socket connection for real-time updates
    const socket = io()
    
    socket.on('soilUpdate', (data) => {
      setCurrentData(data)
      setLastUpdate(new Date())
      // Add to history data
      setHistoryData(prev => [...prev.slice(-99), data])
    })

    return () => socket.disconnect()
  }, [])

  const fetchCurrentData = async () => {
    try {
      const response = await fetch('/api/soil/current')
      const data = await response.json()
      setCurrentData(data)
      setLastUpdate(new Date(data.timestamp))
    } catch (error) {
      console.error('Error fetching current data:', error)
    }
  }

  const fetchHistoryData = async () => {
    try {
      const response = await fetch('/api/soil/history?hours=24')
      const data = await response.json()
      setHistoryData(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching history data:', error)
      setLoading(false)
    }
  }

  const getStatusColor = (value, min, max, optimal) => {
    if (value >= optimal[0] && value <= optimal[1]) return 'text-green-600'
    if (value < min || value > max) return 'text-red-600'
    return 'text-yellow-600'
  }

  const getStatusBg = (value, min, max, optimal) => {
    if (value >= optimal[0] && value <= optimal[1]) return 'bg-green-100'
    if (value < min || value > max) return 'bg-red-100'
    return 'bg-yellow-100'
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('hi-IN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading soil data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                🌱 Soil Monitoring Dashboard
              </h1>
              <p className="text-gray-600">
                Real-time soil condition monitoring system
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="text-lg font-semibold text-green-600">
                {lastUpdate ? lastUpdate.toLocaleTimeString('hi-IN') : 'Loading...'}
              </p>
            </div>
          </div>
        </div>

        {/* Current Data Cards */}
        {currentData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {/* Temperature */}
            <div className={`bg-white rounded-lg shadow-md p-6 ${getStatusBg(currentData.temperature, 15, 40, [20, 30])}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Temperature</p>
                  <p className={`text-2xl font-bold ${getStatusColor(currentData.temperature, 15, 40, [20, 30])}`}>
                    {currentData.temperature}°C
                  </p>
                </div>
                <Thermometer className={`h-8 w-8 ${getStatusColor(currentData.temperature, 15, 40, [20, 30])}`} />
              </div>
              <p className="text-xs text-gray-500 mt-2">Optimal: 20-30°C</p>
            </div>

            {/* Humidity */}
            <div className={`bg-white rounded-lg shadow-md p-6 ${getStatusBg(currentData.humidity, 30, 90, [50, 70])}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Humidity</p>
                  <p className={`text-2xl font-bold ${getStatusColor(currentData.humidity, 30, 90, [50, 70])}`}>
                    {currentData.humidity}%
                  </p>
                </div>
                <Droplets className={`h-8 w-8 ${getStatusColor(currentData.humidity, 30, 90, [50, 70])}`} />
              </div>
              <p className="text-xs text-gray-500 mt-2">Optimal: 50-70%</p>
            </div>

            {/* pH Level */}
            <div className={`bg-white rounded-lg shadow-md p-6 ${getStatusBg(currentData.ph, 4, 10, [6, 7.5])}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">pH Level</p>
                  <p className={`text-2xl font-bold ${getStatusColor(currentData.ph, 4, 10, [6, 7.5])}`}>
                    {currentData.ph}
                  </p>
                </div>
                <Beaker className={`h-8 w-8 ${getStatusColor(currentData.ph, 4, 10, [6, 7.5])}`} />
              </div>
              <p className="text-xs text-gray-500 mt-2">Optimal: 6.0-7.5</p>
            </div>

            {/* Moisture */}
            <div className={`bg-white rounded-lg shadow-md p-6 ${getStatusBg(currentData.moisture, 10, 90, [40, 70])}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Soil Moisture</p>
                  <p className={`text-2xl font-bold ${getStatusColor(currentData.moisture, 10, 90, [40, 70])}`}>
                    {currentData.moisture}%
                  </p>
                </div>
                <Activity className={`h-8 w-8 ${getStatusColor(currentData.moisture, 10, 90, [40, 70])}`} />
              </div>
              <p className="text-xs text-gray-500 mt-2">Optimal: 40-70%</p>
            </div>
          </div>
        )}

        {/* Nutrient Levels */}
        {currentData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Nitrogen */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Nitrogen (N)</p>
                  <p className="text-2xl font-bold text-blue-600">{currentData.nitrogen} ppm</p>
                </div>
                <Leaf className="h-8 w-8 text-blue-600" />
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${Math.min(currentData.nitrogen, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Good: 50-100 ppm</p>
            </div>

            {/* Phosphorus */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Phosphorus (P)</p>
                  <p className="text-2xl font-bold text-purple-600">{currentData.phosphorus} ppm</p>
                </div>
                <Zap className="h-8 w-8 text-purple-600" />
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full" 
                  style={{ width: `${Math.min(currentData.phosphorus * 2, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Good: 25-50 ppm</p>
            </div>

            {/* Potassium */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Potassium (K)</p>
                  <p className="text-2xl font-bold text-orange-600">{currentData.potassium} ppm</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-orange-600 h-2 rounded-full" 
                  style={{ width: `${Math.min(currentData.potassium / 2, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Good: 100-200 ppm</p>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Temperature & Humidity Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Temperature & Humidity (24h)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTime}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString('hi-IN')}
                />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="Temperature (°C)"
                />
                <Line 
                  type="monotone" 
                  dataKey="humidity" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Humidity (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* pH & Moisture Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              pH & Moisture Levels (24h)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTime}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString('hi-IN')}
                />
                <Area 
                  type="monotone" 
                  dataKey="ph" 
                  stackId="1"
                  stroke="#10b981" 
                  fill="#10b981"
                  fillOpacity={0.6}
                  name="pH Level"
                />
                <Area 
                  type="monotone" 
                  dataKey="moisture" 
                  stackId="2"
                  stroke="#8b5cf6" 
                  fill="#8b5cf6"
                  fillOpacity={0.6}
                  name="Moisture (%)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500">
          <p>🌾 Soil Monitoring System - Real-time agricultural data</p>
          <p className="text-sm mt-1">Data updates every 5 minutes automatically</p>
        </div>
      </div>
    </div>
  )
}

export default App