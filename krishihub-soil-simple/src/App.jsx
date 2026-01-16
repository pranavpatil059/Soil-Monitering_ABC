import { useState, useEffect } from 'react'

function App() {
  const [moisture, setMoisture] = useState(61)
  const [isDemo, setIsDemo] = useState(true)

  // Demo data simulation
  useEffect(() => {
    if (isDemo) {
      const interval = setInterval(() => {
        setMoisture(prev => {
          const change = (Math.random() - 0.5) * 4
          return Math.max(30, Math.min(90, prev + change))
        })
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [isDemo])

  const getStatus = (value) => {
    if (value < 40) return { text: 'Dry - Need Water', color: 'text-red-600', bg: 'bg-red-100' }
    if (value < 70) return { text: 'Optimal', color: 'text-green-600', bg: 'bg-green-100' }
    return { text: 'Wet - Good', color: 'text-blue-600', bg: 'bg-blue-100' }
  }

  const status = getStatus(moisture)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-cyan-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <div className="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full mr-4">
              <span className="text-white text-2xl">🌱</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                KrishiHub Soil Monitoring
              </h1>
              <p className="text-gray-600 text-lg mt-2">Real-time moisture analysis & crop recommendations</p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex justify-center items-center gap-4 mt-6">
            <div className="bg-white rounded-lg shadow-lg p-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">Data Source:</span>
                <button
                  onClick={() => setIsDemo(true)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    isDemo 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  🎬 Demo Mode
                </button>
                <button
                  onClick={() => setIsDemo(false)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    !isDemo 
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  📡 Raspberry Pi
                </button>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="flex justify-center mt-4">
            <div className={`px-4 py-2 rounded-full ${isDemo ? 'bg-purple-100 text-purple-800' : 'bg-red-100 text-red-800'}`}>
              {isDemo ? '🎬 Demo Mode Active' : '📡 Waiting for Sensor'}
            </div>
          </div>
        </div>

        {/* Main Moisture Card */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
            <div className="flex items-center">
              <span className="mr-2 text-2xl">💧</span>
              <h2 className="text-xl font-semibold">Current Soil Moisture</h2>
              <span className="ml-auto animate-pulse">⚡</span>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="text-6xl font-bold text-green-600 mb-3">
                {moisture.toFixed(1)}
                <span className="text-3xl ml-2">%</span>
              </div>
              <div className={`inline-flex items-center px-4 py-2 rounded-full ${status.bg} ${status.color} text-base font-medium`}>
                {status.text}
              </div>
            </div>
            
            {/* Moisture Level Bar */}
            <div className="w-full bg-gray-200 rounded-full h-6 mb-4 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out ${
                  moisture < 40 ? 'bg-red-500' :
                  moisture < 70 ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${Math.min(moisture, 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 mb-4">
              <div className="text-left">
                <div className="font-semibold">0%</div>
                <div>Dry</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">50%</div>
                <div>Optimal</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">100%</div>
                <div>Saturated</div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
              <p className="text-sm font-semibold text-gray-800 mb-2">
                {moisture < 40 ? '💧 Consider irrigation soon' : 
                 moisture < 70 ? '✅ Perfect moisture level' : 
                 '⚠️ Monitor for waterlogging'}
              </p>
              <p className="text-xs text-gray-600">
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>

        {/* Crop Recommendations */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
            <div className="flex items-center">
              <span className="mr-2 text-2xl">🌱</span>
              <h2 className="text-xl font-semibold">Recommended Crops</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: 'Rice', icon: '🌾', match: moisture > 60 ? 95 : 45 },
                { name: 'Wheat', icon: '🌾', match: moisture < 60 ? 90 : 50 },
                { name: 'Cotton', icon: '🌸', match: moisture > 50 && moisture < 80 ? 85 : 40 },
                { name: 'Maize', icon: '🌽', match: moisture > 45 && moisture < 75 ? 88 : 45 },
                { name: 'Tomato', icon: '🍅', match: moisture > 40 && moisture < 70 ? 82 : 35 },
                { name: 'Potato', icon: '🥔', match: moisture > 45 && moisture < 75 ? 80 : 40 },
                { name: 'Sugarcane', icon: '🎋', match: moisture > 65 ? 92 : 30 },
                { name: 'Chickpea', icon: '🫘', match: moisture < 50 ? 85 : 60 }
              ].sort((a, b) => b.match - a.match).map((crop, index) => (
                <div 
                  key={crop.name}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-xl ${
                    index < 3 
                      ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-400' 
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl">{crop.icon}</span>
                    {index < 3 && (
                      <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                      </span>
                    )}
                  </div>
                  <h5 className="font-bold text-gray-800 mb-2">{crop.name}</h5>
                  
                  <div className="mb-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">Match</span>
                      <span className="font-bold text-green-600">{crop.match}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          crop.match > 80 ? 'bg-green-500' :
                          crop.match > 60 ? 'bg-yellow-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${crop.match}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Demo Video */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white p-6">
            <div className="flex items-center">
              <span className="mr-2 text-2xl">🎥</span>
              <h2 className="text-xl font-semibold">IoT System Demo</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                🎥 Smart Agriculture IoT System
              </h3>
              <p className="text-gray-600 mb-6">
                Real-time soil monitoring with Raspberry Pi sensors and AI-powered crop recommendations.
              </p>
            </div>
            
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl">
                  <iframe
                    src="https://www.youtube.com/embed/sGkovl13OOg"
                    title="IoT Soil Monitoring System Demo"
                    className="w-full h-96 rounded-xl"
                    style={{ border: 'none' }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App