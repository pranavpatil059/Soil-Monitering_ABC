import React, { useState, useEffect } from 'react'
import { 
  Thermometer, 
  Droplets, 
  Zap, 
  Battery,
  Wifi,
  MapPin,
  Calendar,
  Download,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts'

interface SensorReading {
  id: string
  sensorId: string
  location: {
    name: string
    coordinates: { latitude: number; longitude: number }
    cropType: string
  }
  readings: {
    temperature: { value: number; status: string; unit: string }
    moisture: { value: number; status: string; unit: string }
    pH: { value: number; status: string }
    nutrients: {
      nitrogen: number
      phosphorus: number
      potassium: number
    }
    conductivity: { value: number; unit: string }
    light: { value: number; unit: string }
  }
  batteryLevel: number
  signalStrength: number
  healthStatus: string
  createdAt: string
}

const SoilMonitoring: React.FC = () => {
  const [selectedSensor, setSelectedSensor] = useState<string>('all')
  const [timeRange, setTimeRange] = useState<string>('24h')
  const [sensorData, setSensorData] = useState<SensorReading[]>([])
  const [historicalData, setHistoricalData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Mock data
  useEffect(() => {
    const mockSensors: SensorReading[] = [
      {
        id: '1',
        sensorId: 'SENSOR_001',
        location: {
          name: 'North Field - Block A',
          coordinates: { latitude: 28.6139, longitude: 77.2090 },
          cropType: 'Wheat'
        },
        readings: {
          temperature: { value: 24.5, status: 'optimal', unit: 'celsius' },
          moisture: { value: 65, status: 'optimal', unit: 'percentage' },
          pH: { value: 6.8, status: 'neutral' },
          nutrients: { nitrogen: 45, phosphorus: 25, potassium: 35 },
          conductivity: { value: 1200, unit: 'µS/cm' },
          light: { value: 45000, unit: 'lux' }
        },
        batteryLevel: 85,
        signalStrength: -45,
        healthStatus: 'excellent',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        sensorId: 'SENSOR_002',
        location: {
          name: 'South Field - Block B',
          coordinates: { latitude: 28.6129, longitude: 77.2080 },
          cropType: 'Rice'
        },
        readings: {
          temperature: { value: 28.2, status: 'warning', unit: 'celsius' },
          moisture: { value: 35, status: 'dry', unit: 'percentage' },
          pH: { value: 7.2, status: 'neutral' },
          nutrients: { nitrogen: 30, phosphorus: 15, potassium: 20 },
          conductivity: { value: 800, unit: 'µS/cm' },
          light: { value: 52000, unit: 'lux' }
        },
        batteryLevel: 42,
        signalStrength: -62,
        healthStatus: 'fair',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        sensorId: 'SENSOR_003',
        location: {
          name: 'East Field - Block C',
          coordinates: { latitude: 28.6149, longitude: 77.2100 },
          cropType: 'Corn'
        },
        readings: {
          temperature: { value: 26.8, status: 'optimal', unit: 'celsius' },
          moisture: { value: 72, status: 'optimal', unit: 'percentage' },
          pH: { value: 6.5, status: 'neutral' },
          nutrients: { nitrogen: 55, phosphorus: 30, potassium: 40 },
          conductivity: { value: 1400, unit: 'µS/cm' },
          light: { value: 48000, unit: 'lux' }
        },
        batteryLevel: 78,
        signalStrength: -38,
        healthStatus: 'excellent',
        createdAt: new Date().toISOString()
      }
    ]

    const mockHistorical = [
      { time: '00:00', temp: 22, moisture: 70, pH: 6.5, sensor1: 22, sensor2: 25, sensor3: 24 },
      { time: '04:00', temp: 20, moisture: 72, pH: 6.6, sensor1: 20, sensor2: 23, sensor3: 22 },
      { time: '08:00', temp: 25, moisture: 68, pH: 6.7, sensor1: 25, sensor2: 28, sensor3: 27 },
      { time: '12:00', temp: 30, moisture: 60, pH: 6.8, sensor1: 30, sensor2: 32, sensor3: 31 },
      { time: '16:00', temp: 28, moisture: 55, pH: 6.9, sensor1: 28, sensor2: 30, sensor3: 29 },
      { time: '20:00', temp: 24, moisture: 65, pH: 6.8, sensor1: 24, sensor2: 26, sensor3: 25 },
    ]

    setTimeout(() => {
      setSensorData(mockSensors)
      setHistoricalData(mockHistorical)
      setLoading(false)
    }, 1000)
  }, [])

  const refreshData = async () => {
    setRefreshing(true)
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false)
    }, 2000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-600 bg-green-100 border-green-200'
      case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200'
      case 'critical': return 'text-red-600 bg-red-100 border-red-200'
      case 'dry': return 'text-orange-600 bg-orange-100 border-orange-200'
      case 'wet': return 'text-blue-600 bg-blue-100 border-blue-200'
      default: return 'text-gray-600 bg-gray-100 border-gray-200'
    }
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent': return 'text-green-600 bg-green-100'
      case 'good': return 'text-blue-600 bg-blue-100'
      case 'fair': return 'text-yellow-600 bg-yellow-100'
      case 'poor': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const exportData = () => {
    // Implement data export functionality
    console.log('Exporting data...')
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Soil Monitoring Dashboard 🌱
            </h1>
            <p className="text-gray-600">
              Real-time soil health monitoring with IoT sensors
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <button
              onClick={refreshData}
              disabled={refreshing}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={exportData}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sensor
            </label>
            <select
              value={selectedSensor}
              onChange={(e) => setSelectedSensor(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Sensors</option>
              {sensorData.map((sensor) => (
                <option key={sensor.id} value={sensor.sensorId}>
                  {sensor.location.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Range
            </label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>
      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {sensorData.map((sensor) => (
          <div key={sensor.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-blue-500 px-6 py-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  <div>
                    <h3 className="font-semibold">{sensor.location.name}</h3>
                    <p className="text-sm opacity-90">{sensor.location.cropType}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getHealthColor(sensor.healthStatus)}`}>
                  {sensor.healthStatus}
                </span>
              </div>
            </div>

            {/* Readings */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                {/* Temperature */}
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Thermometer className="h-5 w-5 text-red-500 mr-1" />
                    <span className="text-sm font-medium text-gray-600">Temperature</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {sensor.readings.temperature.value}°C
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(sensor.readings.temperature.status)}`}>
                    {sensor.readings.temperature.status}
                  </span>
                </div>

                {/* Moisture */}
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Droplets className="h-5 w-5 text-blue-500 mr-1" />
                    <span className="text-sm font-medium text-gray-600">Moisture</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {sensor.readings.moisture.value}%
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(sensor.readings.moisture.status)}`}>
                    {sensor.readings.moisture.status}
                  </span>
                </div>

                {/* pH */}
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Zap className="h-5 w-5 text-purple-500 mr-1" />
                    <span className="text-sm font-medium text-gray-600">pH Level</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {sensor.readings.pH.value}
                  </p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(sensor.readings.pH.status)}`}>
                    {sensor.readings.pH.status}
                  </span>
                </div>

                {/* Light */}
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <div className="h-5 w-5 bg-yellow-500 rounded-full mr-1"></div>
                    <span className="text-sm font-medium text-gray-600">Light</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {(sensor.readings.light.value / 1000).toFixed(1)}k
                  </p>
                  <span className="text-xs text-gray-500">lux</span>
                </div>
              </div>

              {/* Nutrients */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Nutrient Levels</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Nitrogen (N)</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${sensor.readings.nutrients.nitrogen}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{sensor.readings.nutrients.nitrogen}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Phosphorus (P)</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${sensor.readings.nutrients.phosphorus}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{sensor.readings.nutrients.phosphorus}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Potassium (K)</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full" 
                          style={{ width: `${sensor.readings.nutrients.potassium}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{sensor.readings.nutrients.potassium}%</span>
                    </div>
                  </div>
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
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                  <span>Live</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Temperature Trends (24h)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="sensor1" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="North Field"
              />
              <Line 
                type="monotone" 
                dataKey="sensor2" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="South Field"
              />
              <Line 
                type="monotone" 
                dataKey="sensor3" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                name="East Field"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Nutrient Comparison
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sensorData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="location.name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="readings.nutrients.nitrogen" fill="#10b981" name="Nitrogen" />
              <Bar dataKey="readings.nutrients.phosphorus" fill="#3b82f6" name="Phosphorus" />
              <Bar dataKey="readings.nutrients.potassium" fill="#8b5cf6" name="Potassium" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">AI Recommendations</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-start p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
              <div>
                <p className="font-medium text-blue-800">Irrigation Recommendation</p>
                <p className="text-sm text-blue-600 mt-1">
                  South Field moisture is low (35%). Consider irrigation within the next 6 hours to maintain optimal crop health.
                </p>
              </div>
            </div>

            <div className="flex items-start p-4 bg-green-50 border border-green-200 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600 mr-3 mt-0.5" />
              <div>
                <p className="font-medium text-green-800">Nutrient Status</p>
                <p className="text-sm text-green-600 mt-1">
                  East Field shows excellent nutrient balance. Continue current fertilization schedule.
                </p>
              </div>
            </div>

            <div className="flex items-start p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Battery className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Maintenance Alert</p>
                <p className="text-sm text-yellow-600 mt-1">
                  SENSOR_002 battery level is at 42%. Schedule maintenance within the next week.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SoilMonitoring