import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { 
  Thermometer, 
  Droplets, 
  Zap, 
  AlertTriangle, 
  TrendingUp,
  Battery,
  Wifi,
  MapPin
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

interface SensorReading {
  id: string
  sensorId: string
  location: {
    name: string
    coordinates: {
      latitude: number
      longitude: number
    }
  }
  readings: {
    temperature: { value: number; status: string }
    moisture: { value: number; status: string }
    pH: { value: number; status: string }
  }
  batteryLevel: number
  signalStrength: number
  createdAt: string
}

const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const [sensorData, setSensorData] = useState<SensorReading[]>([])
  const [loading, setLoading] = useState(true)
  const [alerts, setAlerts] = useState([])

  // Mock data for demonstration
  useEffect(() => {
    const mockData: SensorReading[] = [
      {
        id: '1',
        sensorId: 'SENSOR_001',
        location: {
          name: 'North Field',
          coordinates: { latitude: 28.6139, longitude: 77.2090 }
        },
        readings: {
          temperature: { value: 24.5, status: 'optimal' },
          moisture: { value: 65, status: 'optimal' },
          pH: { value: 6.8, status: 'neutral' }
        },
        batteryLevel: 85,
        signalStrength: -45,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        sensorId: 'SENSOR_002',
        location: {
          name: 'South Field',
          coordinates: { latitude: 28.6129, longitude: 77.2080 }
        },
        readings: {
          temperature: { value: 28.2, status: 'warning' },
          moisture: { value: 35, status: 'dry' },
          pH: { value: 7.2, status: 'neutral' }
        },
        batteryLevel: 42,
        signalStrength: -62,
        createdAt: new Date().toISOString()
      }
    ]

    setTimeout(() => {
      setSensorData(mockData)
      setLoading(false)
    }, 1000)
  }, [])

  // Mock chart data
  const chartData = [
    { time: '00:00', temperature: 22, moisture: 70, pH: 6.5 },
    { time: '04:00', temperature: 20, moisture: 72, pH: 6.6 },
    { time: '08:00', temperature: 25, moisture: 68, pH: 6.7 },
    { time: '12:00', temperature: 30, moisture: 60, pH: 6.8 },
    { time: '16:00', temperature: 28, moisture: 55, pH: 6.9 },
    { time: '20:00', temperature: 24, moisture: 65, pH: 6.8 },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-600 bg-green-100'
      case 'warning': return 'text-yellow-600 bg-yellow-100'
      case 'critical': return 'text-red-600 bg-red-100'
      case 'dry': return 'text-orange-600 bg-orange-100'
      case 'wet': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="h-5 w-5" />
      case 'moisture': return <Droplets className="h-5 w-5" />
      case 'pH': return <Zap className="h-5 w-5" />
      default: return <AlertTriangle className="h-5 w-5" />
    }
  }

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-600">
          Monitor your soil health in real-time with IoT sensors
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Thermometer className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Temperature</p>
              <p className="text-2xl font-bold text-gray-900">26.4°C</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Droplets className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Moisture</p>
              <p className="text-2xl font-bold text-gray-900">50%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg pH Level</p>
              <p className="text-2xl font-bold text-gray-900">7.0</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900">2</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Temperature & Moisture Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="temperature" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="Temperature (°C)"
              />
              <Line 
                type="monotone" 
                dataKey="moisture" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Moisture (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            pH Level Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[6, 8]} />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="pH" 
                stroke="#8b5cf6" 
                fill="#8b5cf6" 
                fillOpacity={0.3}
                name="pH Level"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sensor Status */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Sensor Status</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sensorData.map((sensor) => (
              <div key={sensor.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                    <h4 className="font-semibold text-gray-900">{sensor.location.name}</h4>
                  </div>
                  <span className="text-sm text-gray-500">{sensor.sensorId}</span>
                </div>

                {/* Readings */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Thermometer className="h-4 w-4 text-red-500 mr-1" />
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {sensor.readings.temperature.value}°C
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sensor.readings.temperature.status)}`}>
                      {sensor.readings.temperature.status}
                    </span>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Droplets className="h-4 w-4 text-blue-500 mr-1" />
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {sensor.readings.moisture.value}%
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sensor.readings.moisture.status)}`}>
                      {sensor.readings.moisture.status}
                    </span>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Zap className="h-4 w-4 text-purple-500 mr-1" />
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {sensor.readings.pH.value}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(sensor.readings.pH.status)}`}>
                      {sensor.readings.pH.status}
                    </span>
                  </div>
                </div>

                {/* Device Status */}
                <div className="flex items-center justify-between text-sm text-gray-600 pt-4 border-t border-gray-100">
                  <div className="flex items-center">
                    <Battery className="h-4 w-4 mr-1" />
                    <span>{sensor.batteryLevel}%</span>
                  </div>
                  <div className="flex items-center">
                    <Wifi className="h-4 w-4 mr-1" />
                    <span>{sensor.signalStrength} dBm</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                    <span>Online</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3" />
              <div className="flex-1">
                <p className="font-medium text-yellow-800">Low Moisture Alert</p>
                <p className="text-sm text-yellow-600">South Field moisture level dropped to 35%</p>
              </div>
              <span className="text-xs text-yellow-600">2 hours ago</span>
            </div>

            <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
              <div className="flex-1">
                <p className="font-medium text-red-800">Low Battery Warning</p>
                <p className="text-sm text-red-600">SENSOR_002 battery level at 42%</p>
              </div>
              <span className="text-xs text-red-600">4 hours ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard