import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { 
  Activity, 
  Droplets, 
  Thermometer, 
  Zap, 
  BarChart3, 
  MessageSquare,
  Users,
  TrendingUp,
  Shield,
  Smartphone
} from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: <Activity className="h-8 w-8 text-green-600" />,
      title: "Real-time Monitoring",
      description: "Monitor soil pH, moisture, temperature, and nutrients in real-time with IoT sensors"
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-blue-600" />,
      title: "Advanced Analytics",
      description: "Get detailed insights and trends about your soil health with AI-powered analytics"
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-purple-600" />,
      title: "Farmer Feedback",
      description: "Collect and manage feedback from farmers to improve soil monitoring services"
    },
    {
      icon: <Smartphone className="h-8 w-8 text-orange-600" />,
      title: "Mobile Friendly",
      description: "Access your soil data anywhere, anytime with our responsive mobile interface"
    }
  ]

  const stats = [
    { icon: <Users className="h-6 w-6" />, label: "Active Farmers", value: "2,500+" },
    { icon: <Activity className="h-6 w-6" />, label: "Sensors Deployed", value: "5,000+" },
    { icon: <TrendingUp className="h-6 w-6" />, label: "Data Points/Day", value: "1M+" },
    { icon: <Shield className="h-6 w-6" />, label: "Uptime", value: "99.9%" }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 bg-green-100 rounded-full text-green-800 text-sm font-medium mb-6">
              <Activity className="h-4 w-4 mr-2" />
              Smart Soil Monitoring System
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Monitor Your Soil
              <span className="block text-green-600">Health in Real-Time</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Advanced IoT-based soil monitoring system that helps farmers optimize crop yield 
              through real-time soil health data, analytics, and actionable insights.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register">
              <Button size="lg" className="bg-green-600 hover:bg-green-700 px-8 py-3 text-lg">
                <Activity className="mr-2 h-5 w-5" />
                Start Monitoring
              </Button>
            </Link>
            <Link to="/soil-monitoring">
              <Button variant="outline" size="lg" className="px-8 py-3 text-lg">
                <BarChart3 className="mr-2 h-5 w-5" />
                View Demo
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => (
              <Card key={index} className="border-2 hover:border-green-300 transition-colors">
                <CardContent className="p-6 text-center">
                  <div className="flex justify-center mb-2 text-green-600">
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Soil Monitoring
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to monitor, analyze, and optimize your soil health in one platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-green-300 transition-all duration-300 hover:shadow-lg">
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-center">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Monitoring Parameters */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What We Monitor
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive soil health parameters tracked 24/7
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-2 border-green-200">
              <CardContent className="p-6 text-center">
                <Droplets className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Soil Moisture</h3>
                <p className="text-gray-600 text-sm">Monitor water content levels for optimal irrigation</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-2 border-orange-200">
              <CardContent className="p-6 text-center">
                <Thermometer className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Temperature</h3>
                <p className="text-gray-600 text-sm">Track soil temperature for crop growth optimization</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-2 border-purple-200">
              <CardContent className="p-6 text-center">
                <Zap className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">pH Levels</h3>
                <p className="text-gray-600 text-sm">Measure soil acidity for nutrient availability</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-2 border-green-200">
              <CardContent className="p-6 text-center">
                <Activity className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Nutrients</h3>
                <p className="text-gray-600 text-sm">Analyze NPK and micronutrient levels</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Optimize Your Soil Health?
          </h2>
          <p className="text-xl mb-8 text-green-100">
            Join thousands of farmers who are already using our smart soil monitoring system 
            to increase crop yield and reduce costs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 px-8 py-3 text-lg">
                Get Started Free
              </Button>
            </Link>
            <Link to="/feedback">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-green-600 px-8 py-3 text-lg">
                <MessageSquare className="mr-2 h-5 w-5" />
                Share Feedback
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}