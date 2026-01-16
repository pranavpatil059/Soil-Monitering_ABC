const express = require('express')
const app = express()
const PORT = process.env.PORT || 3000

// Generate mock soil data
function generateSoilData() {
  return {
    temperature: Math.round((Math.random() * 15 + 20) * 10) / 10,
    humidity: Math.round((Math.random() * 40 + 40) * 10) / 10,
    ph: Math.round((Math.random() * 4 + 5) * 10) / 10,
    moisture: Math.round((Math.random() * 60 + 20) * 10) / 10,
    nitrogen: Math.round(Math.random() * 100),
    phosphorus: Math.round(Math.random() * 50),
    potassium: Math.round(Math.random() * 200),
    timestamp: new Date().toISOString()
  }
}

// Store data in memory
let currentData = generateSoilData()
let historyData = []

// Generate initial history
for (let i = 0; i < 24; i++) {
  const data = generateSoilData()
  data.timestamp = new Date(Date.now() - (i * 60 * 60 * 1000)).toISOString()
  historyData.push(data)
}

// Update data every 5 minutes
setInterval(() => {
  currentData = generateSoilData()
  historyData.push(currentData)
  if (historyData.length > 24) historyData.shift()
}, 5 * 60 * 1000)

// API Routes
app.get('/api/current', (req, res) => {
  res.json(currentData)
})

app.get('/api/history', (req, res) => {
  res.json(historyData)
})

// Serve HTML
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🌱 Soil Monitor</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="bg-gray-100">
    <div class="min-h-screen p-4">
        <div class="max-w-6xl mx-auto">
            <!-- Header -->
            <div class="bg-white rounded-lg shadow p-6 mb-6">
                <h1 class="text-3xl font-bold text-green-600 mb-2">🌱 Soil Monitoring Dashboard</h1>
                <p class="text-gray-600">Real-time soil condition monitoring</p>
                <p id="lastUpdate" class="text-sm text-gray-500 mt-2">Last updated: Loading...</p>
            </div>

            <!-- Data Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600">Temperature</p>
                            <p id="temp" class="text-2xl font-bold text-red-600">--°C</p>
                        </div>
                        <div class="text-3xl">🌡️</div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600">Humidity</p>
                            <p id="humidity" class="text-2xl font-bold text-blue-600">--%</p>
                        </div>
                        <div class="text-3xl">💧</div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600">pH Level</p>
                            <p id="ph" class="text-2xl font-bold text-green-600">--</p>
                        </div>
                        <div class="text-3xl">⚗️</div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600">Moisture</p>
                            <p id="moisture" class="text-2xl font-bold text-purple-600">--%</p>
                        </div>
                        <div class="text-3xl">🌊</div>
                    </div>
                </div>
            </div>

            <!-- Nutrients -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-semibold mb-2">Nitrogen (N)</h3>
                    <p id="nitrogen" class="text-xl font-bold text-blue-600">-- ppm</p>
                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div id="nBar" class="bg-blue-600 h-2 rounded-full" style="width: 0%"></div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-semibold mb-2">Phosphorus (P)</h3>
                    <p id="phosphorus" class="text-xl font-bold text-purple-600">-- ppm</p>
                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div id="pBar" class="bg-purple-600 h-2 rounded-full" style="width: 0%"></div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-semibold mb-2">Potassium (K)</h3>
                    <p id="potassium" class="text-xl font-bold text-orange-600">-- ppm</p>
                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div id="kBar" class="bg-orange-600 h-2 rounded-full" style="width: 0%"></div>
                    </div>
                </div>
            </div>

            <!-- Chart -->
            <div class="bg-white rounded-lg shadow p-6">
                <h3 class="text-lg font-semibold mb-4">24 Hour Trends</h3>
                <canvas id="chart" width="400" height="200"></canvas>
            </div>
        </div>
    </div>

    <script>
        let chart;
        
        function initChart() {
            const ctx = document.getElementById('chart').getContext('2d');
            chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Temperature (°C)',
                            data: [],
                            borderColor: 'rgb(239, 68, 68)',
                            tension: 0.4
                        },
                        {
                            label: 'Humidity (%)',
                            data: [],
                            borderColor: 'rgb(59, 130, 246)',
                            tension: 0.4
                        },
                        {
                            label: 'Moisture (%)',
                            data: [],
                            borderColor: 'rgb(147, 51, 234)',
                            tension: 0.4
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

        function updateData() {
            fetch('/api/current')
                .then(res => res.json())
                .then(data => {
                    document.getElementById('temp').textContent = data.temperature + '°C';
                    document.getElementById('humidity').textContent = data.humidity + '%';
                    document.getElementById('ph').textContent = data.ph;
                    document.getElementById('moisture').textContent = data.moisture + '%';
                    document.getElementById('nitrogen').textContent = data.nitrogen + ' ppm';
                    document.getElementById('phosphorus').textContent = data.phosphorus + ' ppm';
                    document.getElementById('potassium').textContent = data.potassium + ' ppm';
                    
                    document.getElementById('nBar').style.width = Math.min(data.nitrogen, 100) + '%';
                    document.getElementById('pBar').style.width = Math.min(data.phosphorus * 2, 100) + '%';
                    document.getElementById('kBar').style.width = Math.min(data.potassium / 2, 100) + '%';
                    
                    document.getElementById('lastUpdate').textContent = 'Last updated: ' + new Date().toLocaleTimeString();
                });

            fetch('/api/history')
                .then(res => res.json())
                .then(data => {
                    const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
                    chart.data.labels = labels;
                    chart.data.datasets[0].data = data.map(d => d.temperature);
                    chart.data.datasets[1].data = data.map(d => d.humidity);
                    chart.data.datasets[2].data = data.map(d => d.moisture);
                    chart.update();
                });
        }

        document.addEventListener('DOMContentLoaded', () => {
            initChart();
            updateData();
            setInterval(updateData, 30000); // Update every 30 seconds
        });
    </script>
</body>
</html>
  `)
})

app.listen(PORT, () => {
  console.log('🌱 Soil Monitor running on port ' + PORT)
})