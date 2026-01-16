const express = require('express')
const app = express()

// Generate realistic sensor data
function generateSensorData() {
  return {
    soilMoisture: Math.round((Math.random() * 40 + 40) * 10) / 10,
    temperature: Math.round((Math.random() * 10 + 20) * 10) / 10,
    humidity: Math.round((Math.random() * 30 + 50) * 10) / 10,
    lastUpdate: new Date().toISOString(),
    deviceId: 'DEMO-MODE'
  }
}

// Generate demo history data (7 readings)
function generateHistoryData() {
  const data = []
  for (let i = 6; i >= 0; i--) {
    const time = new Date(Date.now() - (i * 5 * 60 * 1000))
    data.push({
      time: time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      moisture: Math.round((Math.random() * 20 + 50) * 10) / 10,
      timestamp: time.toISOString()
    })
  }
  return data
}

// Crop moisture patterns for comparison
const cropMoisturePatterns = {
  rice: { name: 'Rice', color: '#10b981', icon: '🌾', avgMoisture: 81, pattern: [80, 85, 90, 85, 80, 75, 70] },
  wheat: { name: 'Wheat', color: '#f59e0b', icon: '🌾', avgMoisture: 51, pattern: [50, 55, 60, 55, 50, 45, 40] },
  cotton: { name: 'Cotton', color: '#ec4899', icon: '🌸', avgMoisture: 61, pattern: [55, 60, 65, 70, 65, 60, 55] },
  maize: { name: 'Maize', color: '#eab308', icon: '🌽', avgMoisture: 61, pattern: [60, 65, 70, 65, 60, 55, 50] },
  sugarcane: { name: 'Sugarcane', color: '#8b5cf6', icon: '🎋', avgMoisture: 76, pattern: [70, 75, 80, 85, 80, 75, 70] },
  tomato: { name: 'Tomato', color: '#ef4444', icon: '🍅', avgMoisture: 56, pattern: [55, 60, 65, 60, 55, 50, 50] },
  potato: { name: 'Potato', color: '#a855f7', icon: '🥔', avgMoisture: 61, pattern: [60, 65, 70, 65, 60, 55, 50] },
  chickpea: { name: 'Chickpea', color: '#14b8a6', icon: '🫘', avgMoisture: 41, pattern: [40, 45, 50, 45, 40, 35, 35] }
}

// Store data
let sensorData = generateSensorData()
let historyData = generateHistoryData()

// Update data every 30 seconds for demo
setInterval(() => {
  sensorData = generateSensorData()
  const newReading = {
    time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
    moisture: sensorData.soilMoisture,
    timestamp: new Date().toISOString()
  }
  historyData.push(newReading)
  if (historyData.length > 7) historyData.shift()
}, 30000) // 30 seconds for demo

// API Routes
app.get('/api/current', (req, res) => {
  res.json(sensorData)
})

app.get('/api/history', (req, res) => {
  res.json(historyData)
})

app.get('/api/crops', (req, res) => {
  const currentMoisture = sensorData.soilMoisture
  const cropMatches = Object.entries(cropMoisturePatterns).map(([key, crop]) => {
    const moistureDiff = Math.abs(currentMoisture - crop.avgMoisture)
    const matchScore = Math.max(0, 100 - moistureDiff * 2)
    return {
      cropKey: key,
      ...crop,
      matchScore: matchScore.toFixed(1),
      moistureDiff: moistureDiff.toFixed(1)
    }
  }).sort((a, b) => parseFloat(b.matchScore) - parseFloat(a.matchScore))
  
  res.json(cropMatches)
})

app.get('/api/comparison', (req, res) => {
  const comparisonData = historyData.map((item, index) => {
    const dataPoint = {
      day: index,
      time: item.time,
      actualMoisture: item.moisture
    }
    
    Object.entries(cropMoisturePatterns).forEach(([key, crop]) => {
      if (crop.pattern[index]) {
        dataPoint[key] = crop.pattern[index]
      }
    })
    
    return dataPoint
  })
  
  res.json(comparisonData)
})

// Main page with complete interactive features
app.get('/', (req, res) => {
  res.send(\`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Soil Monitoring System 🌱</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in {
            from { transform: translateX(-100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes glow {
            0%, 100% { box-shadow: 0 0 5px rgba(99, 102, 241, 0.5); }
            50% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.8), 0 0 30px rgba(99, 102, 241, 0.6); }
        }
        @keyframes bounce-in {
            0% { transform: scale(0.3); opacity: 0; }
            50% { transform: scale(1.05); }
            70% { transform: scale(0.9); }
            100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse-grow {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
        .animate-slide-in { animation: slide-in 0.8s ease-out forwards; }
        .animate-glow { animation: glow 2s ease-in-out infinite; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out forwards; }
        .animate-pulse-grow { animation: pulse-grow 2s ease-in-out infinite; }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .gradient-bg { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
        .card-shadow { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }
        .hover-lift { transition: transform 0.3s ease; }
        .hover-lift:hover { transform: translateY(-5px); }
        .crop-card { transition: all 0.3s ease; }
        .crop-card:hover { transform: scale(1.05); box-shadow: 0 20px 40px rgba(0,0,0,0.2); }
        .sorting-animation { transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
    </style>
</head>
<body class="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-cyan-50">
    <div class="min-h-screen p-6">
        <div class="max-w-7xl mx-auto">
            <!-- Header -->
            <div class="text-center mb-8 animate-fade-in">
                <div class="flex justify-center items-center mb-4">
                    <div class="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full mr-4 animate-pulse-grow">
                        <svg class="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                            Soil Monitoring System
                        </h1>
                        <p class="text-gray-600 text-lg mt-2">Real-time moisture analysis & crop recommendations</p>
                    </div>
                </div>

                <!-- Mode Toggle -->
                <div class="flex justify-center items-center gap-4 mt-6 mb-4">
                    <div class="bg-white rounded-lg shadow-lg p-4 hover-lift">
                        <div class="flex items-center gap-4">
                            <span class="text-sm font-semibold text-gray-700">Data Source:</span>
                            <div class="flex items-center gap-3">
                                <button id="demoModeBtn" class="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all">
                                    🎬 Demo Mode
                                </button>
                                <div class="w-12 h-6 bg-purple-600 rounded-full relative cursor-pointer" onclick="toggleMode()">
                                    <div id="toggleSwitch" class="absolute top-0.5 left-0.5 bg-white rounded-full h-5 w-5 transition-transform transform translate-x-6"></div>
                                </div>
                                <button id="piModeBtn" class="bg-gray-200 text-gray-600 px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all">
                                    📡 Raspberry Pi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Connection Status -->
                <div class="flex justify-center items-center gap-4 mt-4">
                    <div id="connectionStatus" class="bg-purple-100 text-purple-800 px-4 py-2 rounded-full flex items-center animate-bounce-in">
                        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                        Demo Mode Active
                    </div>
                    <button onclick="refreshData()" id="refreshBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm flex items-center hover-lift transition-all">
                        <svg id="refreshIcon" class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                        </svg>
                        Refresh
                    </button>
                    <button onclick="toggleComparison()" id="comparisonBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm flex items-center hover-lift transition-all">
                        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                        Show Comparison
                    </button>
                </div>
            </div>

            <!-- Current Moisture Status -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <!-- Main Moisture Card -->
                <div class="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-lg card-shadow overflow-hidden hover-lift animate-slide-in">
                    <div class="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 7.172V5L8 4z"></path>
                                </svg>
                                Current Soil Moisture
                            </div>
                            <svg class="h-5 w-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="p-6">
                        <div class="text-center mb-4">
                            <div class="text-6xl font-bold text-green-600 mb-3 animate-float">
                                <span id="moistureValue">61.0</span>
                                <span class="text-3xl ml-2">%</span>
                            </div>
                            <div class="flex items-center justify-center gap-2 mb-4">
                                <div id="moistureStatus" class="bg-green-100 text-green-800 px-4 py-2 rounded-full flex items-center gap-2 text-base animate-bounce-in">
                                    <span>✅</span>
                                    Optimal
                                </div>
                            </div>
                            
                            <!-- Animated Moisture Level Bar -->
                            <div class="w-full bg-gray-200 rounded-full h-6 mb-4 overflow-hidden">
                                <div id="moistureBar" class="h-full rounded-full transition-all duration-1000 ease-out bg-green-500 animate-glow" style="width: 61%"></div>
                            </div>

                            <div class="grid grid-cols-3 gap-2 text-xs text-gray-600 mb-4">
                                <div class="text-left">
                                    <div class="font-semibold">0%</div>
                                    <div>Dry</div>
                                </div>
                                <div class="text-center">
                                    <div class="font-semibold">50%</div>
                                    <div>Optimal</div>
                                </div>
                                <div class="text-right">
                                    <div class="font-semibold">100%</div>
                                    <div>Saturated</div>
                                </div>
                            </div>

                            <div class="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                                <p id="actionText" class="text-sm font-semibold text-gray-800 mb-2">
                                    ✅ Perfect moisture level
                                </p>
                                <p id="lastUpdate" class="text-xs text-gray-600">
                                    Last updated: Loading...
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Quick Stats -->
                <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow overflow-hidden hover-lift animate-slide-in" style="animation-delay: 0.2s;">
                    <div class="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
                        <div class="flex items-center text-base">
                            <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                            Soil Conditions
                        </div>
                    </div>
                    <div class="p-4">
                        <div class="space-y-4">
                            <div class="p-3 bg-blue-50 rounded-lg hover-lift">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2 animate-float">💧</span>
                                        <span class="text-sm font-medium">Moisture</span>
                                    </div>
                                    <span id="quickMoisture" class="text-lg font-bold text-blue-600">61.0%</span>
                                </div>
                                <div id="quickCategory" class="text-xs text-gray-600">Optimal Moisture</div>
                            </div>

                            <div class="p-3 bg-green-50 rounded-lg hover-lift">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2 animate-float" style="animation-delay: 0.5s;">🌱</span>
                                        <span class="text-sm font-medium">Soil Type</span>
                                    </div>
                                </div>
                                <div id="soilType" class="text-xs text-gray-600">Loamy</div>
                            </div>

                            <div class="p-3 bg-purple-50 rounded-lg hover-lift">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2 animate-float" style="animation-delay: 1s;">📡</span>
                                        <span class="text-sm font-medium">Device</span>
                                    </div>
                                </div>
                                <div class="text-xs text-gray-600">DEMO-MODE</div>
                            </div>

                            <div class="p-3 bg-orange-50 rounded-lg hover-lift">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2 animate-pulse">⚡</span>
                                        <span class="text-sm font-medium">Status</span>
                                    </div>
                                </div>
                                <div class="text-xs text-green-600 font-semibold">● Live</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Real-time Moisture Chart -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden hover-lift animate-fade-in">
                <div class="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                            Real-Time Moisture Trend
                        </div>
                        <div class="bg-white/20 text-white px-3 py-1 rounded-full text-sm animate-pulse">
                            <span id="readingCount">7</span> readings
                        </div>
                    </div>
                </div>
                <div class="p-6">
                    <div class="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4">
                        <canvas id="moistureChart" width="400" height="400"></canvas>
                    </div>
                </div>
            </div>

            <!-- Crop Recommendations with Sorting Animation -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden hover-lift animate-fade-in">
                <div class="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                            </svg>
                            Recommended Crops for Current Conditions
                        </div>
                        <div id="sortingIndicator" class="bg-white/20 text-white px-3 py-1 rounded-full text-sm hidden">
                            <span class="animate-spin">🔄</span> Sorting...
                        </div>
                    </div>
                </div>
                <div class="p-6">
                    <div class="mb-6">
                        <div class="flex items-center justify-between mb-4">
                            <div>
                                <h3 id="cropCategory" class="text-2xl font-bold text-gray-800">Optimal Moisture</h3>
                                <p id="cropDescription" class="text-gray-600 mt-1">Ideal for most crops</p>
                            </div>
                            <div class="text-4xl animate-float">🌱</div>
                        </div>

                        <div class="p-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg mb-4">
                            <p class="text-lg font-semibold text-green-800 flex items-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <span id="cropAction">✅ Perfect moisture level</span>
                            </p>
                        </div>

                        <!-- Animated Crop Cards -->
                        <div id="cropCards" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <!-- Will be populated by JavaScript with animations -->
                        </div>

                        <div class="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border-l-4 border-yellow-500">
                            <div class="flex items-start">
                                <svg class="h-5 w-5 text-yellow-600 mr-3 mt-1 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                                </svg>
                                <div>
                                    <h4 class="font-semibold text-gray-800 mb-2">💡 Farming Tips:</h4>
                                    <ul class="text-sm text-gray-700 space-y-1">
                                        <li>• Monitor moisture levels daily for optimal crop growth</li>
                                        <li>• Adjust irrigation schedule based on real-time data</li>
                                        <li>• Consider crop rotation for better soil health</li>
                                        <li>• Use mulching to maintain consistent moisture levels</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Crop Comparison Charts (Hidden by default) -->
            <div id="comparisonSection" class="hidden">
                <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden animate-fade-in">
                    <div class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                                </svg>
                                Crop Moisture Requirements vs Your Soil
                            </div>
                            <div class="bg-white/20 text-white px-3 py-1 rounded-full text-sm">
                                Pattern Matching
                            </div>
                        </div>
                    </div>
                    <div class="p-6">
                        <canvas id="comparisonChart" width="400" height="400"></canvas>
                    </div>
                </div>
            </div>

            <!-- IoT Demo Video Section -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden hover-lift animate-fade-in">
                <div class="bg-gradient-to-r from-red-600 to-pink-600 text-white p-6">
                    <div class="flex items-center">
                        <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                        🎥 IoT System Demo Video
                    </div>
                </div>
                <div class="p-6">
                    <div class="text-center mb-4">
                        <h3 class="text-2xl font-bold text-gray-800 mb-2">
                            🎥 Watch Our Smart Agriculture IoT System in Action
                        </h3>
                        <p class="text-gray-600 mb-6">
                            See how our Raspberry Pi-based soil monitoring system works in real-time with live sensor data and crop recommendations.
                        </p>
                    </div>
                    
                    <div class="flex justify-center">
                        <div class="w-full max-w-md">
                            <div class="relative bg-black rounded-xl overflow-hidden card-shadow hover-lift">
                                <iframe
                                    src="https://www.youtube.com/embed/sGkovl13OOg"
                                    title="IoT Soil Monitoring System Demo"
                                    class="w-full h-96 rounded-xl"
                                    style="border: none;"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        let moistureChart, comparisonChart;
        let currentData = { soilMoisture: 61.0, temperature: 25, humidity: 65 };
        let historyData = [];
        let cropData = [];
        let comparisonData = [];
        let showComparison = false;
        let isSorting = false;

        // Initialize charts
        function initCharts() {
            // Moisture Chart
            const ctx = document.getElementById('moistureChart').getContext('2d');
            moistureChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Soil Moisture (%)',
                        data: [],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#3b82f6',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        },
                        tooltip: {
                            backgroundColor: '#fff',
                            titleColor: '#1e40af',
                            bodyColor: '#374151',
                            borderColor: '#3b82f6',
                            borderWidth: 2,
                            cornerRadius: 12,
                            padding: 12
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                stepSize: 20,
                                callback: function(value) {
                                    return value + '%';
                                }
                            },
                            grid: {
                                color: '#e5e7eb'
                            }
                        },
                        x: {
                            grid: {
                                color: '#e5e7eb'
                            }
                        }
                    },
                    animation: {
                        duration: 2000,
                        easing: 'easeInOutQuart'
                    }
                }
            });

            // Comparison Chart
            const compCtx = document.getElementById('comparisonChart').getContext('2d');
            comparisonChart = new Chart(compCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: []
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    },
                    animation: {
                        duration: 2000,
                        easing: 'easeInOutQuart'
                    }
                }
            });
        }

        // Get moisture status with animations
        function getMoistureStatus(value) {
            if (value < 20) return { status: 'Very Dry - Critical', color: 'red', icon: '🚨', bgColor: 'bg-red-100', textColor: 'text-red-800' };
            if (value < 30) return { status: 'Dry - Irrigation Needed', color: 'red', icon: '📉', bgColor: 'bg-red-100', textColor: 'text-red-800' };
            if (value < 60) return { status: 'Optimal', color: 'green', icon: '✅', bgColor: 'bg-green-100', textColor: 'text-green-800' };
            if (value < 80) return { status: 'Good - Well Hydrated', color: 'blue', icon: '💧', bgColor: 'bg-blue-100', textColor: 'text-blue-800' };
            return { status: 'Wet - Monitor Drainage', color: 'blue', icon: '🌊', bgColor: 'bg-blue-100', textColor: 'text-blue-800' };
        }

        // Update UI with animations
        function updateUI(data) {
            const moistureStatus = getMoistureStatus(data.soilMoisture);

            // Animate moisture value change
            animateValue('moistureValue', parseFloat(document.getElementById('moistureValue').textContent), data.soilMoisture, 1000);
            document.getElementById('quickMoisture').textContent = data.soilMoisture.toFixed(1) + '%';

            // Update moisture bar with animation
            const moistureBar = document.getElementById('moistureBar');
            moistureBar.style.width = Math.min(data.soilMoisture, 100) + '%';
            moistureBar.className = \`h-full rounded-full transition-all duration-1000 ease-out animate-glow \${
                data.soilMoisture < 30 ? 'bg-red-500' :
                data.soilMoisture < 60 ? 'bg-green-500' : 'bg-blue-500'
            }\`;

            // Update status with animation
            const statusElement = document.getElementById('moistureStatus');
            statusElement.className = \`\${moistureStatus.bgColor} \${moistureStatus.textColor} px-4 py-2 rounded-full flex items-center gap-2 text-base animate-bounce-in\`;
            statusElement.innerHTML = \`
                <span>\${moistureStatus.icon}</span>
                \${moistureStatus.status}
            \`;

            // Update timestamp
            document.getElementById('lastUpdate').textContent = 
                'Last updated: ' + new Date(data.lastUpdate).toLocaleTimeString();
        }

        // Animate number changes
        function animateValue(elementId, start, end, duration) {
            const element = document.getElementById(elementId);
            const range = end - start;
            const increment = range / (duration / 16);
            let current = start;
            
            const timer = setInterval(() => {
                current += increment;
                if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                    current = end;
                    clearInterval(timer);
                }
                element.textContent = current.toFixed(1);
            }, 16);
        }

        // Update crop cards with sorting animation
        function updateCropCards(crops) {
            const container = document.getElementById('cropCards');
            
            // Show sorting indicator
            document.getElementById('sortingIndicator').classList.remove('hidden');
            isSorting = true;
            
            // Clear existing cards
            container.innerHTML = '';
            
            // Add cards with staggered animation
            crops.slice(0, 8).forEach((crop, index) => {
                setTimeout(() => {
                    const card = document.createElement('div');
                    card.className = \`p-4 rounded-xl border-2 crop-card sorting-animation \${
                        index < 3 ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-400' : 'bg-white border-gray-300'
                    }\`;
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    
                    card.innerHTML = \`
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-3xl animate-bounce-in" style="animation-delay: \${index * 100}ms;">\${crop.icon}</span>
                            \${index < 3 ? \`<div class="bg-green-600 text-white text-xs px-2 py-1 rounded-full animate-bounce-in">
                                \${index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                            </div>\` : ''}
                        </div>
                        <h5 class="font-bold text-gray-800 mb-2">\${crop.name}</h5>
                        
                        <div class="mb-2">
                            <div class="flex justify-between text-xs mb-1">
                                <span class="text-gray-600">Match</span>
                                <span class="font-bold text-green-600">\${crop.matchScore}%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="h-2 rounded-full transition-all duration-1000 ease-out \${
                                    parseFloat(crop.matchScore) > 80 ? 'bg-green-500' :
                                    parseFloat(crop.matchScore) > 60 ? 'bg-yellow-500' : 'bg-orange-500'
                                }" style="width: 0%"></div>
                            </div>
                        </div>
                    \`;
                    
                    container.appendChild(card);
                    
                    // Animate card appearance
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                        
                        // Animate progress bar
                        const progressBar = card.querySelector('.h-2');
                        setTimeout(() => {
                            progressBar.style.width = crop.matchScore + '%';
                        }, 200);
                    }, 50);
                    
                }, index * 150);
            });
            
            // Hide sorting indicator after animation
            setTimeout(() => {
                document.getElementById('sortingIndicator').classList.add('hidden');
                isSorting = false;
            }, crops.length * 150 + 1000);
        }

        // Fetch and update all data
        async function fetchAllData() {
            try {
                const [currentResponse, historyResponse, cropsResponse] = await Promise.all([
                    fetch('/api/current'),
                    fetch('/api/history'),
                    fetch('/api/crops')
                ]);
                
                currentData = await currentResponse.json();
                historyData = await historyResponse.json();
                cropData = await cropsResponse.json();
                
                updateUI(currentData);
                updateCropCards(cropData);
                
                // Update moisture chart with animation
                moistureChart.data.labels = historyData.map(d => d.time);
                moistureChart.data.datasets[0].data = historyData.map(d => d.moisture);
                moistureChart.update('active');
                
                document.getElementById('readingCount').textContent = historyData.length;
                
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        }

        // Refresh data with animation
        async function refreshData() {
            const btn = document.getElementById('refreshBtn');
            const icon = document.getElementById('refreshIcon');
            
            btn.disabled = true;
            icon.classList.add('animate-spin');
            btn.innerHTML = '<svg id="refreshIcon" class="mr-2 h-4 w-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refreshing...';
            
            await fetchAllData();
            
            setTimeout(() => {
                btn.disabled = false;
                btn.innerHTML = '<svg id="refreshIcon" class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refresh';
            }, 1000);
        }

        // Toggle comparison view
        async function toggleComparison() {
            const section = document.getElementById('comparisonSection');
            const btn = document.getElementById('comparisonBtn');
            
            showComparison = !showComparison;
            
            if (showComparison) {
                section.classList.remove('hidden');
                btn.innerHTML = '<svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path></svg>Hide Comparison';
                
                // Fetch comparison data and update chart
                try {
                    const response = await fetch('/api/comparison');
                    comparisonData = await response.json();
                    
                    // Update comparison chart
                    comparisonChart.data.labels = comparisonData.map(d => d.time);
                    comparisonChart.data.datasets = [
                        {
                            label: 'Your Soil Moisture',
                            data: comparisonData.map(d => d.actualMoisture),
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            borderWidth: 4,
                            fill: true,
                            tension: 0.4
                        },
                        {
                            label: '🌾 Rice Pattern',
                            data: comparisonData.map(d => d.rice),
                            borderColor: '#10b981',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            fill: false,
                            tension: 0.4
                        },
                        {
                            label: '🌽 Maize Pattern',
                            data: comparisonData.map(d => d.maize),
                            borderColor: '#eab308',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            fill: false,
                            tension: 0.4
                        },
                        {
                            label: '🍅 Tomato Pattern',
                            data: comparisonData.map(d => d.tomato),
                            borderColor: '#ef4444',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            fill: false,
                            tension: 0.4
                        }
                    ];
                    comparisonChart.update('active');
                } catch (error) {
                    console.error('Error fetching comparison data:', error);
                }
            } else {
                section.classList.add('hidden');
                btn.innerHTML = '<svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>Show Comparison';
            }
        }

        // Toggle mode (demo/pi)
        function toggleMode() {
            // This is just visual for demo
            const toggle = document.getElementById('toggleSwitch');
            const demoBtn = document.getElementById('demoModeBtn');
            const piBtn = document.getElementById('piModeBtn');
            
            if (toggle.classList.contains('translate-x-6')) {
                toggle.classList.remove('translate-x-6');
                toggle.classList.add('translate-x-0');
                demoBtn.className = 'bg-gray-200 text-gray-600 px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all';
                piBtn.className = 'bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all';
            } else {
                toggle.classList.remove('translate-x-0');
                toggle.classList.add('translate-x-6');
                demoBtn.className = 'bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all';
                piBtn.className = 'bg-gray-200 text-gray-600 px-4 py-2 rounded-md text-sm font-medium hover:shadow-lg transition-all';
            }
        }

        // Initialize app
        document.addEventListener('DOMContentLoaded', () => {
            initCharts();
            fetchAllData();
            
            // Auto refresh every 30 seconds
            setInterval(fetchAllData, 30000);
        });
    </script>
</body>
</html>
  \`)
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('Complete Interactive KrishiHub Soil Monitor running on port ' + PORT)
})

module.exports = app