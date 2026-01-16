const express = require('express')
const app = express()

// Generate random soil data
function getSoilData() {
  return {
    temperature: (Math.random() * 15 + 20).toFixed(1),
    humidity: (Math.random() * 40 + 40).toFixed(1),
    ph: (Math.random() * 4 + 5).toFixed(1),
    moisture: (Math.random() * 60 + 20).toFixed(1),
    nitrogen: Math.floor(Math.random() * 100),
    phosphorus: Math.floor(Math.random() * 50),
    potassium: Math.floor(Math.random() * 200)
  }
}

app.get('/api/data', (req, res) => {
  res.json(getSoilData())
})

app.get('/', (req, res) => {
  const data = getSoilData()
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>🌱 Soil Monitor</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 20px; }
        .card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .value { font-size: 2em; font-weight: bold; margin: 10px 0; }
        .temp { color: #e74c3c; }
        .humidity { color: #3498db; }
        .ph { color: #27ae60; }
        .moisture { color: #9b59b6; }
        .nutrient { color: #f39c12; }
        .refresh { background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-size: 16px; }
        .refresh:hover { background: #219a52; }
        .status { text-align: center; padding: 20px; background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌱 Soil Monitoring Dashboard</h1>
            <p>Real-time soil condition monitoring system</p>
            <button class="refresh" onclick="location.reload()">🔄 Refresh Data</button>
        </div>
        
        <div class="grid">
            <div class="card">
                <h3>🌡️ Temperature</h3>
                <div class="value temp">${data.temperature}°C</div>
                <p>Optimal: 20-30°C</p>
            </div>
            
            <div class="card">
                <h3>💧 Humidity</h3>
                <div class="value humidity">${data.humidity}%</div>
                <p>Optimal: 50-70%</p>
            </div>
            
            <div class="card">
                <h3>⚗️ pH Level</h3>
                <div class="value ph">${data.ph}</div>
                <p>Optimal: 6.0-7.5</p>
            </div>
            
            <div class="card">
                <h3>🌊 Soil Moisture</h3>
                <div class="value moisture">${data.moisture}%</div>
                <p>Optimal: 40-70%</p>
            </div>
            
            <div class="card">
                <h3>🍃 Nitrogen (N)</h3>
                <div class="value nutrient">${data.nitrogen} ppm</div>
                <p>Good: 50-100 ppm</p>
            </div>
            
            <div class="card">
                <h3>⚡ Phosphorus (P)</h3>
                <div class="value nutrient">${data.phosphorus} ppm</div>
                <p>Good: 25-50 ppm</p>
            </div>
            
            <div class="card">
                <h3>📈 Potassium (K)</h3>
                <div class="value nutrient">${data.potassium} ppm</div>
                <p>Good: 100-200 ppm</p>
            </div>
        </div>
        
        <div class="status">
            <h3>🟢 System Status: Online</h3>
            <p>Last updated: ${new Date().toLocaleString()}</p>
            <p>Data refreshes on page reload</p>
        </div>
    </div>
    
    <script>
        // Auto refresh every 30 seconds
        setTimeout(() => {
            location.reload();
        }, 30000);
    </script>
</body>
</html>
  `)
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('Soil Monitor running on port ' + PORT)
})

module.exports = app