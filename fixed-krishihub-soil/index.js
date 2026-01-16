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

// Generate demo history data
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

// Store data
let sensorData = generateSensorData()
let historyData = generateHistoryData()

// Update data every 5 minutes
setInterval(() => {
  sensorData = generateSensorData()
  const newReading = {
    time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
    moisture: sensorData.soilMoisture,
    timestamp: new Date().toISOString()
  }
  historyData.push(newReading)
  if (historyData.length > 7) historyData.shift()
}, 5 * 60 * 1000)

// API Routes
app.get('/api/current', (req, res) => {
  res.json(sensorData)
})

app.get('/api/history', (req, res) => {
  res.json(historyData)
})

// Main page
app.get('/', (req, res) => {
  const htmlContent = `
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
        .animate-fade-in { animation: fade-in 0.6s ease-out forwards; }
        .gradient-bg { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
        .card-shadow { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }
    </style>
</head>
<body class="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-cyan-50">
    <div class="min-h-screen p-6">
        <div class="max-w-7xl mx-auto">
            <!-- Header -->
            <div class="text-center mb-8">
                <div class="flex justify-center items-center mb-4">
                    <div class="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full mr-4">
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
                    <div class="bg-white rounded-lg shadow-lg p-4">
                        <div class="flex items-center gap-4">
                            <span class="text-sm font-semibold text-gray-700">Data Source:</span>
                            <div class="flex items-center gap-3">
                                <button class="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium">
                                    🎬 Demo Mode
                                </button>
                                <div class="w-12 h-6 bg-purple-600 rounded-full relative">
                                    <div class="absolute top-0.5 left-0.5 bg-white rounded-full h-5 w-5 transition-transform transform translate-x-6"></div>
                                </div>
                                <button class="bg-gray-200 text-gray-600 px-4 py-2 rounded-md text-sm font-medium">
                                    📡 Raspberry Pi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Connection Status -->
                <div class="flex justify-center items-center gap-4 mt-4">
                    <div class="bg-purple-100 text-purple-800 px-4 py-2 rounded-full flex items-center">
                        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                        Demo Mode Active
                    </div>
                    <button onclick="refreshData()" id="refreshBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm flex items-center">
                        <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                        </svg>
                        Refresh
                    </button>
                </div>
            </div>

            <!-- Current Moisture Status -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <!-- Main Moisture Card -->
                <div class="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-lg card-shadow overflow-hidden">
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
                            <div class="text-6xl font-bold text-green-600 mb-3">
                                <span id="moistureValue">61.0</span>
                                <span class="text-3xl ml-2">%</span>
                            </div>
                            <div class="flex items-center justify-center gap-2 mb-4">
                                <div id="moistureStatus" class="bg-green-100 text-green-800 px-4 py-2 rounded-full flex items-center gap-2 text-base">
                                    <span>✅</span>
                                    Optimal
                                </div>
                            </div>
                            
                            <!-- Moisture Level Bar -->
                            <div class="w-full bg-gray-200 rounded-full h-6 mb-4 overflow-hidden">
                                <div id="moistureBar" class="h-full rounded-full transition-all duration-500 bg-green-500" style="width: 61%"></div>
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
                <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow overflow-hidden">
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
                            <div class="p-3 bg-blue-50 rounded-lg">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2">💧</span>
                                        <span class="text-sm font-medium">Moisture</span>
                                    </div>
                                    <span id="quickMoisture" class="text-lg font-bold text-blue-600">61.0%</span>
                                </div>
                                <div id="quickCategory" class="text-xs text-gray-600">Optimal Moisture</div>
                            </div>

                            <div class="p-3 bg-green-50 rounded-lg">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2">🌱</span>
                                        <span class="text-sm font-medium">Soil Type</span>
                                    </div>
                                </div>
                                <div id="soilType" class="text-xs text-gray-600">Loamy</div>
                            </div>

                            <div class="p-3 bg-purple-50 rounded-lg">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2">📡</span>
                                        <span class="text-sm font-medium">Device</span>
                                    </div>
                                </div>
                                <div class="text-xs text-gray-600">DEMO-MODE</div>
                            </div>

                            <div class="p-3 bg-orange-50 rounded-lg">
                                <div class="flex items-center justify-between mb-1">
                                    <div class="flex items-center">
                                        <span class="text-2xl mr-2">⚡</span>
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
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden">
                <div class="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                            Real-Time Moisture Trend
                        </div>
                        <div class="bg-white/20 text-white px-3 py-1 rounded-full text-sm">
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

            <!-- Crop Recommendations -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden">
                <div class="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
                    <div class="flex items-center">
                        <svg class="mr-2 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                        Recommended Crops for Current Conditions
                    </div>
                </div>
                <div class="p-6">
                    <div class="mb-6">
                        <div class="flex items-center justify-between mb-4">
                            <div>
                                <h3 id="cropCategory" class="text-2xl font-bold text-gray-800">Optimal Moisture</h3>
                                <p id="cropDescription" class="text-gray-600 mt-1">Ideal for most crops</p>
                            </div>
                            <div class="text-4xl">🌱</div>
                        </div>

                        <div class="p-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg mb-4">
                            <p class="text-lg font-semibold text-green-800 flex items-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <span id="cropAction">✅ Perfect moisture level</span>
                            </p>
                        </div>

                        <!-- Crop Cards -->
                        <div id="cropCards" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <!-- Default crops for optimal moisture -->
                            <div class="p-4 rounded-xl border-2 bg-gradient-to-br from-green-50 to-emerald-50 border-green-400">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-3xl">🌾</span>
                                    <div class="bg-green-600 text-white text-xs px-2 py-1 rounded-full">🥇</div>
                                </div>
                                <h5 class="font-bold text-gray-800 mb-2">Rice</h5>
                                <div class="mb-2">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="text-gray-600">Match</span>
                                        <span class="font-bold text-green-600">98%</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2">
                                        <div class="h-2 rounded-full bg-green-500" style="width: 98%"></div>
                                    </div>
                                </div>
                            </div>

                            <div class="p-4 rounded-xl border-2 bg-gradient-to-br from-green-50 to-emerald-50 border-green-400">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-3xl">🌽</span>
                                    <div class="bg-green-600 text-white text-xs px-2 py-1 rounded-full">🥈</div>
                                </div>
                                <h5 class="font-bold text-gray-800 mb-2">Maize</h5>
                                <div class="mb-2">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="text-gray-600">Match</span>
                                        <span class="font-bold text-green-600">90%</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2">
                                        <div class="h-2 rounded-full bg-green-500" style="width: 90%"></div>
                                    </div>
                                </div>
                            </div>

                            <div class="p-4 rounded-xl border-2 bg-gradient-to-br from-green-50 to-emerald-50 border-green-400">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-3xl">🍅</span>
                                    <div class="bg-green-600 text-white text-xs px-2 py-1 rounded-full">🥉</div>
                                </div>
                                <h5 class="font-bold text-gray-800 mb-2">Tomato</h5>
                                <div class="mb-2">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="text-gray-600">Match</span>
                                        <span class="font-bold text-green-600">85%</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2">
                                        <div class="h-2 rounded-full bg-green-500" style="width: 85%"></div>
                                    </div>
                                </div>
                            </div>

                            <div class="p-4 rounded-xl border-2 bg-white border-gray-300">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-3xl">🥔</span>
                                </div>
                                <h5 class="font-bold text-gray-800 mb-2">Potato</h5>
                                <div class="mb-2">
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="text-gray-600">Match</span>
                                        <span class="font-bold text-green-600">82%</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-2">
                                        <div class="h-2 rounded-full bg-green-500" style="width: 82%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border-l-4 border-yellow-500">
                            <div class="flex items-start">
                                <svg class="h-5 w-5 text-yellow-600 mr-3 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

            <!-- IoT Demo Video Section -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg card-shadow mb-8 overflow-hidden">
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
                            <div class="relative bg-black rounded-xl overflow-hidden card-shadow">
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
        let moistureChart;
        let currentData = { soilMoisture: 61.0, temperature: 25, humidity: 65 };
        let historyData = [];

        // Initialize chart
        function initChart() {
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
                        pointRadius: 5
                    }]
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
                                stepSize: 20,
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    }
                }
            });
        }

        // Update UI with current data
        function updateUI(data) {
            document.getElementById('moistureValue').textContent = data.soilMoisture.toFixed(1);
            document.getElementById('quickMoisture').textContent = data.soilMoisture.toFixed(1) + '%';

            // Update moisture bar
            const moistureBar = document.getElementById('moistureBar');
            moistureBar.style.width = Math.min(data.soilMoisture, 100) + '%';

            // Update timestamp
            document.getElementById('lastUpdate').textContent = 
                'Last updated: ' + new Date(data.lastUpdate).toLocaleTimeString();
        }

        // Fetch current data
        async function fetchCurrentData() {
            try {
                const response = await fetch('/api/current');
                const data = await response.json();
                currentData = data;
                updateUI(data);
            } catch (error) {
                console.error('Error fetching current data:', error);
            }
        }

        // Fetch history data
        async function fetchHistoryData() {
            try {
                const response = await fetch('/api/history');
                const data = await response.json();
                historyData = data;
                
                // Update chart
                moistureChart.data.labels = data.map(d => d.time);
                moistureChart.data.datasets[0].data = data.map(d => d.moisture);
                moistureChart.update();
                
                document.getElementById('readingCount').textContent = data.length;
            } catch (error) {
                console.error('Error fetching history data:', error);
            }
        }

        // Refresh data
        async function refreshData() {
            const btn = document.getElementById('refreshBtn');
            btn.innerHTML = '<svg class="mr-2 h-4 w-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refreshing...';
            
            await Promise.all([fetchCurrentData(), fetchHistoryData()]);
            
            setTimeout(() => {
                btn.innerHTML = '<svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refresh';
            }, 1000);
        }

        // Initialize app
        document.addEventListener('DOMContentLoaded', () => {
            initChart();
            fetchCurrentData();
            fetchHistoryData();
            
            // Auto refresh every 30 seconds
            setInterval(() => {
                fetchCurrentData();
                fetchHistoryData();
            }, 30000);
        });
    </script>
</body>
</html>
  `;
  
  res.send(htmlContent);
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('Fixed KrishiHub Soil Monitor running on port ' + PORT)
})

module.exports = app