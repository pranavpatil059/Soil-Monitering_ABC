import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { 
  Activity, 
  Droplets, 
  Thermometer, 
  Zap, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  RefreshCw
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import type { User } from '../App'

interface SoilMonitoringProps {
  user: User | null
}

interface SensorData {
  timestamp: string
  moisture: number
  temperature: number
  ph: number
  nitrogen: number
  phosphorus: number
  potassium: number
}

export default function SoilMonitoring({ user }: SoilMonitoringProps) {
  const [sensorData, setSensorData] = useState<SensorData[]>([])
  const [currentData, setCurrentData] = useState<SensorData | null>(null)
  const [loading, setLoading] = useState(false)

  // Generate mock sensor data
  const generateMockData = () => {
    const data: SensorData[] = []
    const now = new Date()
    
    for (let i = 23; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000)
      data.push({
        timestamp: timestamp.toISOString(),
        moisture: 45 + Math.random() * 20,
        temperature: 22 + Math.random() * 8,
        ph: 6.0 + Math.random() * 2,
        nitrogen: 20 + Math.random() * 30,
        phosphorus: 15 + Math.random() * 25,
        potassium: 25 + Math.random() * 35
      })
    }
    
    setSensorData(data)
    setCurrentData(data[data.length - 1])
  }

  useEffect(() => {
    generateMockData()
    
    // Simulate real-time updates
    const interval = setInterval(() => {
      const now = new Date()
      const newData: SensorData = {
        timestamp: now.toISOString(),
        moisture: 45 + Math.random() * 20,
        temperature: 22 + Math.random() * 8,
        ph: 6.0 + Math.random() * 2,
        nitrogen: 20 + Math.random() * 30,
        phosphorus: 15 + Math.random() * 25,
        potassium: 25 + Math.random() * 35
      }
      
      setSensorData(prev => [...prev.slice(1), newData])
      setCurrentData(newData)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const refreshData = () => {
    setLoading(true)
    setTimeout(() => {
      generateMockData()
      setLoading(false)
    }, 1000)
  }

  const getStatusColor = (value: number, min: number, max: number) => {
    if (value < min || value > max) return 'text-red-600 bg-red-100'
    if (value < min + (max - min) * 0.2 || value > max - (max - min) * 0.2) return 'text-yellow-600 bg-yellow-100'
    return 'text-green-600 bg-green-100'
  }

  const getStatusIcon = (value: number, min: number, max: number) => {
    if (value < min || value > max) return <AlertTriangle className="h-4 w-4" />
    return <CheckCircle className="h-4 w-4" />
  }

  const chartData = sensorData.map(data => ({
    time: new Date(data.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    moisture: data.moisture,
    temperature: data.temperature,
    ph: data.ph
  }))

  const nutrientData = currentData ? [
    { name: 'Nitrogen', value: currentData.nitrogen, color: '#10B981' },
    { name: 'Phosphorus', value: currentData.phosphorus, color: '#3B82F6' },
    { name: 'Potassium', value: currentData.potassium, color: '#8B5CF6' }
  ] : []

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">Please login to access soil monitoring data</p>
            <Button className="bg-green-600 hover:bg-green-700">
              <a href="/login">Login Now</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Soil Monitoring Dashboard</h1>
            <p className="text-gray-600">Real-time soil health monitoring for {user.name}</p>
          </div>
          <Button onClick={refreshData} disabled={loading} className="bg-green-600 hover:bg-green-700">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>

        {/* Current Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {currentData && (
            <>
              <Card className="border-2 border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Droplets className="h-4 w-4 text-blue-600" />
                      <span>Soil Moisture</span>
                    </div>
                    {getStatusIcon(currentData.moisture, 40, 70)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {currentData.moisture.toFixed(1)}%
                  </div>
                  <Badge className={getStatusColor(currentData.moisture, 40, 70)}>
                    {currentData.moisture >= 40 && currentData.moisture <= 70 ? 'Optimal' : 
                     currentData.moisture < 40 ? 'Too Low' : 'Too High'}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-2 border-orange-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Thermometer className="h-4 w-4 text-orange-600" />
                      <span>Temperature</span>
                    </div>
                    {getStatusIcon(currentData.temperature, 20, 30)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {currentData.temperature.toFixed(1)}°C
                  </div>
                  <Badge className={getStatusColor(currentData.temperature, 20, 30)}>
                    {currentData.temperature >= 20 && currentData.temperature <= 30 ? 'Optimal' : 
                     currentData.temperature < 20 ? 'Too Cold' : 'Too Hot'}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Zap className="h-4 w-4 text-purple-600" />
                      <span>pH Level</span>
                    </div>
                    {getStatusIcon(currentData.ph, 6.0, 7.5)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {currentData.ph.toFixed(1)}
                  </div>
                  <Badge className={getStatusColor(currentData.ph, 6.0, 7.5)}>
                    {currentData.ph >= 6.0 && currentData.ph <= 7.5 ? 'Optimal' : 
                     currentData.ph < 6.0 ? 'Too Acidic' : 'Too Alkaline'}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-2 border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-4 w-4 text-green-600" />
                      <span>Overall Health</span>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    85%
                  </div>
                  <Badge className="text-green-600 bg-green-100">
                    Good
                  </Badge>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trend Chart */}
          <Card className="border-2 border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <span>24-Hour Trends</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="moisture" stroke="#3B82F6" strokeWidth={2} name="Moisture %" />
                  <Line type="monotone" dataKey="temperature" stroke="#F59E0B" strokeWidth={2} name="Temperature °C" />
                  <Line type="monotone" dataKey="ph" stroke="#8B5CF6" strokeWidth={2} name="pH Level" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Nutrient Levels */}
          <Card className="border-2 border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>Nutrient Levels (ppm)</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={nutrientData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <Card className="border-2 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              <span>AI Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">Irrigation</h4>
                <p className="text-sm text-green-700">
                  Soil moisture is optimal. Continue current irrigation schedule.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">Fertilization</h4>
                <p className="text-sm text-green-700">
                  Consider adding phosphorus-rich fertilizer to boost levels.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">pH Management</h4>
                <p className="text-sm text-green-700">
                  pH levels are within optimal range. No action needed.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">Next Steps</h4>
                <p className="text-sm text-green-700">
                  Monitor temperature trends as weather changes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}