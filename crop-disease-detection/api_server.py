#!/usr/bin/env python3
"""
FastAPI server for crop disease detection
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
import uvicorn
import os
import tempfile
from pathlib import Path
import json
from datetime import datetime
import base64
from io import BytesIO
from PIL import Image

from inference import CropDiseaseInference

# Initialize FastAPI app
app = FastAPI(
    title="Crop Disease Detection API",
    description="AI-powered crop disease detection using Gemma 1.1 Instruct 2B",
    version="1.0.0"
)

# Initialize model (global variable for efficiency)
detector = None

@app.on_event("startup")
async def startup_event():
    """Initialize model on startup"""
    global detector
    try:
        print("🚀 Loading crop disease detection models...")
        detector = CropDiseaseInference()
        print("✅ Models loaded successfully!")
    except Exception as e:
        print(f"❌ Error loading models: {e}")
        detector = None

@app.get("/", response_class=HTMLResponse)
async def root():
    """Serve main page"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>Crop Disease Detection</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .upload-area { border: 2px dashed #ccc; padding: 40px; text-align: center; margin: 20px 0; }
            .result { margin: 20px 0; padding: 20px; background: #f5f5f5; border-radius: 5px; }
            .healthy { border-left: 5px solid #4CAF50; }
            .diseased { border-left: 5px solid #f44336; }
            button { background: #4CAF50; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; }
            button:hover { background: #45a049; }
            .loading { display: none; }
            img { max-width: 300px; height: auto; }
        </style>
    </head>
    <body>
        <h1>🌱 Crop Disease Detection</h1>
        <p>Upload a crop image to detect diseases and get AI-powered recommendations.</p>
        
        <div class="upload-area" onclick="document.getElementById('fileInput').click()">
            <p>Click here to upload an image or drag and drop</p>
            <input type="file" id="fileInput" accept="image/*" style="display: none;" onchange="uploadImage()">
        </div>
        
        <div id="loading" class="loading">
            <p>🔬 Analyzing image... Please wait.</p>
        </div>
        
        <div id="result"></div>
        
        <script>
            async function uploadImage() {
                const fileInput = document.getElementById('fileInput');
                const file = fileInput.files[0];
                
                if (!file) return;
                
                document.getElementById('loading').style.display = 'block';
                document.getElementById('result').innerHTML = '';
                
                const formData = new FormData();
                formData.append('file', file);
                
                try {
                    const response = await fetch('/analyze', {
                        method: 'POST',
                        body: formData
                    });
                    
                    const result = await response.json();
                    displayResult(result, file);
                } catch (error) {
                    document.getElementById('result').innerHTML = '<div class="result">Error: ' + error.message + '</div>';
                } finally {
                    document.getElementById('loading').style.display = 'none';
                }
            }
            
            function displayResult(result, file) {
                const resultDiv = document.getElementById('result');
                const prediction = result.prediction;
                const isHealthy = prediction.predicted_class === 'healthy';
                
                // Create image preview
                const reader = new FileReader();
                reader.onload = function(e) {
                    resultDiv.innerHTML = `
                        <div class="result ${isHealthy ? 'healthy' : 'diseased'}">
                            <h3>Analysis Results</h3>
                            <img src="${e.target.result}" alt="Uploaded image">
                            <h4>Classification: ${prediction.predicted_class.toUpperCase()}</h4>
                            <p><strong>Confidence:</strong> ${(prediction.confidence * 100).toFixed(1)}%</p>
                            
                            <h4>Probabilities:</h4>
                            <ul>
                                ${Object.entries(prediction.probabilities).map(([cls, prob]) => 
                                    `<li>${cls}: ${(prob * 100).toFixed(1)}%</li>`
                                ).join('')}
                            </ul>
                            
                            <h4>Detailed Report:</h4>
                            <pre style="white-space: pre-wrap; font-family: Arial, sans-serif;">${result.detailed_report}</pre>
                        </div>
                    `;
                };
                reader.readAsDataURL(file);
            }
        </script>
    </body>
    </html>
    """

@app.post("/analyze")
async def analyze_crop_image(file: UploadFile = File(...)):
    """Analyze uploaded crop image"""
    if detector is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_path = temp_file.name
        
        # Analyze image
        analysis = detector.analyze_image(temp_path, save_report=False)
        
        # Clean up temp file
        os.unlink(temp_path)
        
        return JSONResponse(content=analysis)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy" if detector is not None else "unhealthy",
        "model_loaded": detector is not None,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/info")
async def api_info():
    """API information"""
    return {
        "name": "Crop Disease Detection API",
        "version": "1.0.0",
        "model": "Gemma 1.1 Instruct 2B + EfficientNet",
        "classes": ["healthy", "diseased"],
        "features": [
            "Image-based disease detection",
            "AI-powered detailed reports",
            "Treatment recommendations",
            "Prevention measures"
        ]
    }

if __name__ == "__main__":
    print("🌱 Starting Crop Disease Detection API Server")
    print("=" * 50)
    
    # Check if models exist
    model_path = "./outputs/crop_disease_model_final.h5"
    gemma_path = "./models/gemma"
    
    if not os.path.exists(model_path):
        print(f"⚠️ Vision model not found at: {model_path}")
        print("Please train the model first: python train_crop_disease_model.py")
    
    if not os.path.exists(gemma_path):
        print(f"⚠️ Gemma model not found at: {gemma_path}")
        print("Please run setup.py first to extract the Gemma model")
    
    # Start server
    uvicorn.run(
        "api_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )