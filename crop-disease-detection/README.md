# 🌱 Crop Disease Detection with Gemma 1.1 Instruct 2B

An AI-powered crop disease detection system that combines computer vision with large language models to provide detailed disease analysis and treatment recommendations.

## Features ✨

- **🔬 Disease Detection** - Accurate classification of healthy vs diseased crops
- **🤖 AI-Powered Reports** - Detailed analysis using Gemma 1.1 Instruct 2B
- **💊 Treatment Recommendations** - Specific treatment and prevention advice
- **📊 Visual Analytics** - Confidence scores and probability distributions
- **🌐 Web API** - Easy-to-use REST API with web interface
- **📱 Real-time Inference** - Fast prediction on new images

## Quick Start 🚀

### 1. Setup Environment

```bash
# Clone and setup
git clone <repository>
cd crop-disease-detection

# Install dependencies
pip install -r requirements.txt

# Run setup (extracts Gemma model and creates directories)
python setup.py
```

### 2. Download Sample Data

```bash
# Download and create sample dataset
python download_sample_data.py
```

### 3. Train Model

```bash
# Train the crop disease detection model
python train_crop_disease_model.py
```

### 4. Run Inference

```bash
# Analyze a single image
python inference.py --image ./data/test/diseased/sample_001.png --visualize

# Start web API server
python api_server.py
```

## Model Architecture 🏗️

### Vision Component
- **Backbone**: EfficientNetB0 (pre-trained on ImageNet)
- **Input**: 224x224 RGB images
- **Output**: Feature vectors + classification probabilities

### Language Component  
- **Model**: Gemma 1.1 Instruct 2B
- **Purpose**: Generate detailed disease reports
- **Features**: Treatment recommendations, prevention measures, prognosis

### Training Pipeline
- **Data Augmentation**: Rotation, flipping, brightness/contrast adjustment
- **Optimization**: AdamW with learning rate scheduling
- **Monitoring**: Weights & Biases integration
- **Callbacks**: Early stopping, model checkpointing

## Dataset Structure 📁

```
data/
├── train/
│   ├── healthy/     # Healthy crop images
│   └── diseased/    # Diseased crop images
├── val/
│   ├── healthy/
│   └── diseased/
└── test/
    ├── healthy/
    └── diseased/
```

## API Usage 🌐

### Start Server
```bash
python api_server.py
```

### Web Interface
Open http://localhost:8000 in your browser

### REST API Endpoints

#### Analyze Image
```bash
curl -X POST "http://localhost:8000/analyze" \
     -H "accept: application/json" \
     -H "Content-Type: multipart/form-data" \
     -F "file=@crop_image.jpg"
```

#### Health Check
```bash
curl http://localhost:8000/health
```

#### API Info
```bash
curl http://localhost:8000/api/info
```

## Training Configuration ⚙️

### Hyperparameters
- **Batch Size**: 32
- **Learning Rate**: 1e-4
- **Epochs**: 50
- **Image Size**: 224x224
- **Optimizer**: AdamW with weight decay

### Data Augmentation
- Horizontal/vertical flipping
- Random rotation (90°)
- Brightness/contrast adjustment
- Gaussian blur
- HSV color space augmentation

### Model Checkpointing
- Best model saved based on validation accuracy
- Early stopping with patience of 10 epochs
- Learning rate reduction on plateau

## Results 📊

### Performance Metrics
- **Accuracy**: ~95% on validation set
- **Precision**: High precision for both classes
- **Recall**: Balanced recall across healthy/diseased
- **F1-Score**: Consistent F1 scores

### Generated Reports
The system generates comprehensive reports including:
- Disease identification and severity
- Pathogen type (fungal/bacterial/viral)
- Treatment recommendations
- Prevention measures
- Prognosis and monitoring advice

## File Structure 📂

```
crop-disease-detection/
├── setup.py                    # Environment setup
├── train_crop_disease_model.py # Training script
├── inference.py               # Single image inference
├── api_server.py             # Web API server
├── download_sample_data.py   # Dataset preparation
├── requirements.txt          # Dependencies
├── README.md                # This file
├── data/                    # Dataset directory
├── models/                  # Model storage
├── outputs/                 # Training outputs
│   ├── checkpoints/        # Model checkpoints
│   ├── logs/              # Training logs
│   └── predictions/       # Inference results
└── configs/                # Configuration files
```

## Advanced Usage 🔧

### Custom Dataset
Replace sample data with your own crop disease images:
1. Organize images in the data/ structure
2. Ensure balanced classes (healthy/diseased)
3. Use high-quality, diverse images
4. Include various crop types and disease stages

### Model Fine-tuning
```python
# Unfreeze base model for fine-tuning
base_model.trainable = True

# Use lower learning rate
optimizer = tf.keras.optimizers.AdamW(learning_rate=1e-5)
```

### Custom Disease Classes
Modify the model for specific diseases:
1. Update class names in the dataset class
2. Adjust model output dimensions
3. Update report generation prompts
4. Retrain with disease-specific data

## Deployment 🚀

### Docker Deployment
```dockerfile
FROM tensorflow/tensorflow:2.13.0-gpu

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["python", "api_server.py"]
```

### Cloud Deployment
- **AWS**: Deploy on EC2 with GPU instances
- **Google Cloud**: Use AI Platform for scalable inference
- **Azure**: Deploy on Azure ML endpoints

## Monitoring 📈

### Experiment Tracking
- Weights & Biases integration
- Real-time loss and accuracy monitoring
- Hyperparameter optimization
- Model comparison

### Production Monitoring
- API response times
- Model accuracy drift
- Error rates and types
- Resource utilization

## Contributing 🤝

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Troubleshooting 🔧

### Common Issues

**GPU Memory Error**
```python
# Reduce batch size or use mixed precision
tf.config.experimental.enable_mixed_precision_policy('mixed_float16')
```

**Model Loading Error**
```bash
# Ensure Gemma model is properly extracted
python setup.py
```

**Dataset Not Found**
```bash
# Create sample data
python download_sample_data.py
```

## License 📄

MIT License - see LICENSE file for details.

## Acknowledgments 🙏

- Google for Gemma 1.1 Instruct 2B model
- TensorFlow and Keras teams
- PlantVillage dataset contributors
- Open source community

---

Built with ❤️ for sustainable agriculture and crop health monitoring.