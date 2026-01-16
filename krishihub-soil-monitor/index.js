const express = require('express')
const app = express()

// Generate mock sensor data like KrishiHub
function generateSensorData() {
  const sensors = [
    {
      id: '1',
      sensorId: 'SENSOR_001',
      location: {
        name: 'North Field - Block A',
        coordinates: { latitude: 28.6139, longitude: 77.2090 },
        cropType: 'Wheat'
      },
      readings: {
        temperature: { value: (Math.random() * 10 + 20).toFixed(1), status: 'optimal', unit: 'celsius' },
        moisture: { value: Math.floor(Math.random() * 40 + 50), status: 'optimal', unit: 'percentage' },
        pH: { value: (Math.random() * 2 + 6).toFixed(1), status: 'neutral' },
        nutrients: { 
          nitrogen: Math.floor(Math.random() * 30 + 40), 
          phosphorus: Math.floor(Math.random() * 20 + 20), 
          potassium: Math.floor(Math.random() * 25 + 30) 
        },
        conductivity: { value: Math.floor(Math.random() * 600 + 1000), unit: 'µS/cm' },
        light: { value: Math.floor(Math.random() * 10000 + 40000), unit: 'lux' }
      },
      batteryLevel: Math.floor(Math.random() * 40 + 60),
      signalStrength: Math.floor(Math.random() * 30 + 30) * -1,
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
        temperature: { value: (Math.random() * 8 + 26).toFixed(1), status: 'warning', unit: 'celsius' },
        moisture: { value: Math.floor(Math.random() * 20 + 30), status: 'dry', unit: 'percentage' },
        pH: { value: (Math.random() * 1.5 + 6.5).toFixed(1), status: 'neutral' },
        nutrients: { 
          nitrogen: Math.floor(Math.random() * 20 + 25), 
          phosphorus: Math.floor(Math.random() * 15 + 10), 
          potassium: Math.floor(Math.random() * 15 + 15) 
        },
        conductivity: { value: Math.floor(Math.random() * 400 + 600), unit: 'µS/cm' },
        light: { value: Math.floor(Math.random() * 8000 + 48000), unit: 'lux' }
      },
      batteryLevel: Math.floor(Math.random() * 30 + 30),
      signalStrength: Math.floor(Math.random() * 40 + 50) * -1,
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
        temperature: { value: (Math.random() * 6 + 24).toFixed(1), status: 'optimal', unit: 'celsius' },
        moisture: { value: Math.floor(Math.random() * 25 + 65), status: 'optimal', unit: 'percentage' },
        pH: { value: (Math.random() * 1 + 6.2).toFixed(1), status: 'neutral' },
        nutrients: { 
          nitrogen: Math.floor(Math.random() * 25 + 50), 
          phosphorus: Math.floor(Math.random() * 15 + 25), 
          potassium: Math.floor(Math.random() * 20 + 35) 
        },
        conductivity: { value: Math.floor(Math.random() * 600 + 1200), unit: 'µS/cm' },
        light: { value: Math.floor(Math.random() * 8000 + 44000), unit: 'lux' }
      },
      batteryLevel: Math.floor(Math.random() * 30 + 70),
      signalStrength: Math.floor(Math.random() * 20 + 30) * -1,
      healthStatus: 'excellent',
      createdAt: new Date().toISOString()
    }
  ]
  return sensors
}

// Store data
let sensorData = generateSensorData()

// Update data every 5 minutes
setInterval(() => {
  sensorData = generateSensorData()
}, 5 * 60 * 1000)

// API Routes
app.get('/api/sensors', (req, res) => {
  res.json(sensorData)
})

app.get('/api/historical', (req, res) => {
  const historical = [
    { time: '00:00', sensor1: 22, sensor2: 25, sensor3: 24 },
    { time: '04:00', sensor1: 20, sensor2: 23, sensor3: 22 },
    { time: '08:00', sensor1: 25, sensor2: 28, sensor3: 27 },
    { time: '12:00', sensor1: 30, sensor2: 32, sensor3: 31 },
    { time: '16:00', sensor1: 28, sensor2: 30, sensor3: 29 },
    { time: '20:00', sensor1: 24, sensor2: 26, sensor3: 25 },
  ]
  res.json(historical)
})

// Main page
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Soil Monitoring Dashboard 🌱</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        .sensor-card { transition: transform 0.2s; }
        .sensor-card:hover { transform: translateY(-2px); }
        .gradient-bg { background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%); }
        .status-optimal { @apply text-green-600 bg-green-100 border-green-200; }
        .status-warning { @apply text-yellow-600 bg-yellow-100 border-yellow-200; }
        .status-dry { @apply text-orange-600 bg-orange-100 border-orange-200; }
        .health-excellent { @apply text-green-600 bg-green-100; }
        .health-fair { @apply text-yellow-600 bg-yellow-100; }
    </style>
</head>
<body class="bg-gray-100">
    <div class="min-h-screen p-4">
        <div class="max-w-7xl mx-auto space-y-6">
            <!-- Header -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">
                            Soil Monitoring Dashboard 🌱
                        </h1>
                        <p class="text-gray-600">Real-time soil health monitoring with IoT sensors</p>
                    </div>
                    <div class="mt-4 sm:mt-0 flex space-x-3">
                        <button onclick="refreshData()" id="refreshBtn" class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                            </svg>
                            Refresh
                        </button>
                        <button onclick="exportData()" class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- Filters -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Sensor</label>
                        <select class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500">
                            <option value="all">All Sensors</option>
                            <option value="sensor1">North Field - Block A</option>
                            <option value="sensor2">South Field - Block B</option>
                            <option value="sensor3">East Field - Block C</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Time Range</label>
                        <select class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500">
                            <option value="1h">Last Hour</option>
                            <option value="24h" selected>Last 24 Hours</option>
                            <option value="7d">Last 7 Days</option>
                            <option value="30d">Last 30 Days</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                        <input type="date" class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500">
                    </div>
                </div>
            </div>

            <!-- Sensor Cards -->
            <div id="sensorCards" class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                <!-- Cards will be populated by JavaScript -->
            </div>

            <!-- Charts -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Temperature Trends (24h)</h3>
                    <canvas id="tempChart" width="400" height="300"></canvas>
                </div>
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Nutrient Comparison</h3>
                    <canvas id="nutrientChart" width="400" height="300"></canvas>
                </div>
            </div>

            <!-- Recommendations -->
            <div class="bg-white rounded-lg shadow">
                <div class="px-6 py-4 border-b border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-900">AI Recommendations</h3>
                </div>
                <div class="p-6">
                    <div class="space-y-4">
                        <div class="flex items-start p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <svg class="h-5 w-5 text-blue-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                            </svg>
                            <div>
                                <p class="font-medium text-blue-800">Irrigation Recommendation</p>
                                <p class="text-sm text-blue-600 mt-1">South Field moisture is low. Consider irrigation within the next 6 hours to maintain optimal crop health.</p>
                            </div>
                        </div>
                        <div class="flex items-start p-4 bg-green-50 border border-green-200 rounded-lg">
                            <svg class="h-5 w-5 text-green-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                            </svg>
                            <div>
                                <p class="font-medium text-green-800">Nutrient Status</p>
                                <p class="text-sm text-green-600 mt-1">East Field shows excellent nutrient balance. Continue current fertilization schedule.</p>
                            </div>
                        </div>
                        <div class="flex items-start p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <svg class="h-5 w-5 text-yellow-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z"></path>
                            </svg>
                            <div>
                                <p class="font-medium text-yellow-800">Maintenance Alert</p>
                                <p class="text-sm text-yellow-600 mt-1">SENSOR_002 battery level is low. Schedule maintenance within the next week.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        let tempChart, nutrientChart;
        let sensorData = [];

        // Initialize charts
        function initCharts() {
            // Temperature Chart
            const tempCtx = document.getElementById('tempChart').getContext('2d');
            tempChart = new Chart(tempCtx, {
                type: 'line',
                data: {
                    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
                    datasets: [
                        {
                            label: 'North Field',
                            data: [22, 20, 25, 30, 28, 24],
                            borderColor: '#ef4444',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            tension: 0.4
                        },
                        {
                            label: 'South Field',
                            data: [25, 23, 28, 32, 30, 26],
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            tension: 0.4
                        },
                        {
                            label: 'East Field',
                            data: [24, 22, 27, 31, 29, 25],
                            borderColor: '#8b5cf6',
                            backgroundColor: 'rgba(139, 92, 246, 0.1)',
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 15,
                            max: 35
                        }
                    }
                }
            });

            // Nutrient Chart
            const nutrientCtx = document.getElementById('nutrientChart').getContext('2d');
            nutrientChart = new Chart(nutrientCtx, {
                type: 'bar',
                data: {
                    labels: ['North Field', 'South Field', 'East Field'],
                    datasets: [
                        {
                            label: 'Nitrogen',
                            data: [45, 30, 55],
                            backgroundColor: '#10b981'
                        },
                        {
                            label: 'Phosphorus',
                            data: [25, 15, 30],
                            backgroundColor: '#3b82f6'
                        },
                        {
                            label: 'Potassium',
                            data: [35, 20, 40],
                            backgroundColor: '#8b5cf6'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    }
                }
            });
        }

        // Create sensor card HTML
        function createSensorCard(sensor) {
            const getStatusClass = (status) => {
                switch(status) {
                    case 'optimal': return 'text-green-600 bg-green-100 border-green-200';
                    case 'warning': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
                    case 'dry': return 'text-orange-600 bg-orange-100 border-orange-200';
                    default: return 'text-gray-600 bg-gray-100 border-gray-200';
                }
            };

            const getHealthClass = (health) => {
                switch(health) {
                    case 'excellent': return 'text-green-600 bg-green-100';
                    case 'fair': return 'text-yellow-600 bg-yellow-100';
                    default: return 'text-gray-600 bg-gray-100';
                }
            };

            return \`
                <div class="bg-white rounded-lg shadow-lg overflow-hidden sensor-card">
                    <!-- Header -->
                    <div class="gradient-bg px-6 py-4 text-white">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                                <div>
                                    <h3 class="font-semibold">\${sensor.location.name}</h3>
                                    <p class="text-sm opacity-90">\${sensor.location.cropType}</p>
                                </div>
                            </div>
                            <span class="px-3 py-1 rounded-full text-xs font-medium \${getHealthClass(sensor.healthStatus)}">
                                \${sensor.healthStatus}
                            </span>
                        </div>
                    </div>

                    <!-- Readings -->
                    <div class="p-6">
                        <div class="grid grid-cols-2 gap-4 mb-6">
                            <!-- Temperature -->
                            <div class="text-center">
                                <div class="flex items-center justify-center mb-2">
                                    <span class="text-2xl mr-1">🌡️</span>
                                    <span class="text-sm font-medium text-gray-600">Temperature</span>
                                </div>
                                <p class="text-2xl font-bold text-gray-900">\${sensor.readings.temperature.value}°C</p>
                                <span class="inline-block px-2 py-1 rounded-full text-xs font-medium border \${getStatusClass(sensor.readings.temperature.status)}">
                                    \${sensor.readings.temperature.status}
                                </span>
                            </div>

                            <!-- Moisture -->
                            <div class="text-center">
                                <div class="flex items-center justify-center mb-2">
                                    <span class="text-2xl mr-1">💧</span>
                                    <span class="text-sm font-medium text-gray-600">Moisture</span>
                                </div>
                                <p class="text-2xl font-bold text-gray-900">\${sensor.readings.moisture.value}%</p>
                                <span class="inline-block px-2 py-1 rounded-full text-xs font-medium border \${getStatusClass(sensor.readings.moisture.status)}">
                                    \${sensor.readings.moisture.status}
                                </span>
                            </div>

                            <!-- pH -->
                            <div class="text-center">
                                <div class="flex items-center justify-center mb-2">
                                    <span class="text-2xl mr-1">⚗️</span>
                                    <span class="text-sm font-medium text-gray-600">pH Level</span>
                                </div>
                                <p class="text-2xl font-bold text-gray-900">\${sensor.readings.pH.value}</p>
                                <span class="inline-block px-2 py-1 rounded-full text-xs font-medium border \${getStatusClass(sensor.readings.pH.status)}">
                                    \${sensor.readings.pH.status}
                                </span>
                            </div>

                            <!-- Light -->
                            <div class="text-center">
                                <div class="flex items-center justify-center mb-2">
                                    <span class="text-2xl mr-1">☀️</span>
                                    <span class="text-sm font-medium text-gray-600">Light</span>
                                </div>
                                <p class="text-2xl font-bold text-gray-900">\${(sensor.readings.light.value / 1000).toFixed(1)}k</p>
                                <span class="text-xs text-gray-500">lux</span>
                            </div>
                        </div>

                        <!-- Nutrients -->
                        <div class="mb-6">
                            <h4 class="text-sm font-medium text-gray-700 mb-3">Nutrient Levels</h4>
                            <div class="space-y-2">
                                <div class="flex items-center justify-between">
                                    <span class="text-sm text-gray-600">Nitrogen (N)</span>
                                    <div class="flex items-center">
                                        <div class="w-20 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-green-500 h-2 rounded-full" style="width: \${sensor.readings.nutrients.nitrogen}%"></div>
                                        </div>
                                        <span class="text-sm font-medium">\${sensor.readings.nutrients.nitrogen}%</span>
                                    </div>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-sm text-gray-600">Phosphorus (P)</span>
                                    <div class="flex items-center">
                                        <div class="w-20 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-blue-500 h-2 rounded-full" style="width: \${sensor.readings.nutrients.phosphorus}%"></div>
                                        </div>
                                        <span class="text-sm font-medium">\${sensor.readings.nutrients.phosphorus}%</span>
                                    </div>
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-sm text-gray-600">Potassium (K)</span>
                                    <div class="flex items-center">
                                        <div class="w-20 bg-gray-200 rounded-full h-2 mr-2">
                                            <div class="bg-purple-500 h-2 rounded-full" style="width: \${sensor.readings.nutrients.potassium}%"></div>
                                        </div>
                                        <span class="text-sm font-medium">\${sensor.readings.nutrients.potassium}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Device Status -->
                        <div class="flex items-center justify-between text-sm text-gray-600 pt-4 border-t border-gray-100">
                            <div class="flex items-center">
                                <span class="text-lg mr-1">🔋</span>
                                <span>\${sensor.batteryLevel}%</span>
                            </div>
                            <div class="flex items-center">
                                <span class="text-lg mr-1">📶</span>
                                <span>\${sensor.signalStrength} dBm</span>
                            </div>
                            <div class="flex items-center">
                                <div class="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                                <span>Live</span>
                            </div>
                        </div>
                    </div>
                </div>
            \`;
        }

        // Load sensor data
        async function loadSensorData() {
            try {
                const response = await fetch('/api/sensors');
                sensorData = await response.json();
                
                const container = document.getElementById('sensorCards');
                container.innerHTML = sensorData.map(sensor => createSensorCard(sensor)).join('');
                
                // Update charts
                updateCharts();
            } catch (error) {
                console.error('Error loading sensor data:', error);
            }
        }

        // Update charts with new data
        function updateCharts() {
            if (sensorData.length > 0) {
                // Update nutrient chart
                nutrientChart.data.datasets[0].data = sensorData.map(s => s.readings.nutrients.nitrogen);
                nutrientChart.data.datasets[1].data = sensorData.map(s => s.readings.nutrients.phosphorus);
                nutrientChart.data.datasets[2].data = sensorData.map(s => s.readings.nutrients.potassium);
                nutrientChart.update();
            }
        }

        // Refresh data
        async function refreshData() {
            const btn = document.getElementById('refreshBtn');
            btn.innerHTML = '<svg class="h-4 w-4 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refreshing...';
            
            await loadSensorData();
            
            setTimeout(() => {
                btn.innerHTML = '<svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>Refresh';
            }, 1000);
        }

        // Export data
        function exportData() {
            const dataStr = JSON.stringify(sensorData, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'soil-sensor-data.json';
            link.click();
        }

        // Initialize app
        document.addEventListener('DOMContentLoaded', () => {
            initCharts();
            loadSensorData();
            
            // Auto refresh every 30 seconds
            setInterval(loadSensorData, 30000);
        });
    </script>
</body>
</html>
  `)
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('KrishiHub Soil Monitor running on port ' + PORT)
})

module.exports = app