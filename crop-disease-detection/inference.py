#!/usr/bin/env python3
"""
Crop Disease Detection Inference
Real-time disease detection and report generation
"""

import os
import numpy as np
import tensorflow as tf
import keras_nlp
import cv2
from PIL import Image
import matplotlib.pyplot as plt
import json
from pathlib import Path
import argparse
from datetime import datetime

class CropDiseaseInference:
    """Inference class for crop disease detection"""
    
    def __init__(self, model_path="./outputs/crop_disease_model_final.h5", 
                 gemma_path="./models/gemma"):
        self.model_path = model_path
        self.gemma_path = Path(gemma_path)
        self.vision_model = None
        self.gemma_model = None
        self.class_names = ["healthy", "diseased"]
        
        self.load_models()
    
    def load_models(self):
        """Load trained models"""
        try:
            # Load vision model
            print("Loading vision model...")
            self.vision_model = tf.keras.models.load_model(self.model_path)
            print("✅ Vision model loaded!")
            
            # Load Gemma model
            print("Loading Gemma model...")
            self.gemma_model = keras_nlp.models.GemmaCausalLM.from_preset(
                str(self.gemma_path),
                dtype="float16"
            )
            print("✅ Gemma model loaded!")
            
        except Exception as e:
            print(f"❌ Error loading models: {e}")
    
    def preprocess_image(self, image_path):
        """Preprocess image for inference"""
        # Load image
        image = cv2.imread(str(image_path))
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Resize and normalize
        image = cv2.resize(image, (224, 224))
        image = image.astype(np.float32) / 255.0
        
        # Normalize with ImageNet stats
        mean = np.array([0.485, 0.456, 0.406])
        std = np.array([0.229, 0.224, 0.225])
        image = (image - mean) / std
        
        # Add batch dimension
        image = np.expand_dims(image, axis=0)
        
        return image
    
    def predict_disease(self, image_path):
        """Predict disease from image"""
        # Preprocess image
        image = self.preprocess_image(image_path)
        
        # Get predictions
        features, predictions = self.vision_model(image)
        
        # Get class probabilities
        probabilities = tf.nn.softmax(predictions[0]).numpy()
        predicted_class = np.argmax(probabilities)
        confidence = probabilities[predicted_class]
        
        result = {
            "image_path": str(image_path),
            "predicted_class": self.class_names[predicted_class],
            "confidence": float(confidence),
            "probabilities": {
                self.class_names[i]: float(prob) 
                for i, prob in enumerate(probabilities)
            },
            "features": features[0].numpy().tolist()
        }
        
        return result
    
    def generate_detailed_report(self, prediction_result):
        """Generate detailed disease report using Gemma"""
        
        predicted_class = prediction_result["predicted_class"]
        confidence = prediction_result["confidence"]
        features = prediction_result["features"][:10]  # First 10 features
        
        # Create comprehensive prompt
        prompt = f"""You are an expert agricultural pathologist. Analyze this crop health data:

Classification: {predicted_class}
Confidence: {confidence:.2%}
Image Features: {features}

Provide a comprehensive crop health analysis report including:

1. HEALTH STATUS:
   - Overall crop condition
   - Disease severity (if applicable)

2. DISEASE IDENTIFICATION:
   - Specific disease name (if diseased)
   - Pathogen type (fungal/bacterial/viral/pest)
   - Common symptoms to look for

3. TREATMENT RECOMMENDATIONS:
   - Immediate actions needed
   - Recommended fungicides/pesticides
   - Application methods and timing

4. PREVENTION MEASURES:
   - Cultural practices
   - Crop rotation suggestions
   - Environmental management

5. PROGNOSIS:
   - Expected recovery time
   - Yield impact assessment
   - Monitoring recommendations

Report:"""
        
        try:
            # Generate detailed report
            response = self.gemma_model.generate(
                prompt, 
                max_length=800,
                temperature=0.7
            )
            
            return response
            
        except Exception as e:
            print(f"Error generating detailed report: {e}")
            
            # Fallback basic report
            basic_report = f"""
CROP HEALTH ANALYSIS REPORT
Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

CLASSIFICATION: {predicted_class.upper()}
CONFIDENCE: {confidence:.2%}

BASIC ANALYSIS:
"""
            
            if predicted_class == "healthy":
                basic_report += """
✅ HEALTHY CROP DETECTED
- No visible signs of disease
- Continue regular monitoring
- Maintain current care practices
- Consider preventive measures during high-risk seasons
"""
            else:
                basic_report += """
⚠️ DISEASE DETECTED
- Immediate attention required
- Consult local agricultural extension officer
- Consider laboratory testing for specific pathogen identification
- Implement quarantine measures if necessary
- Monitor surrounding crops for spread

GENERAL RECOMMENDATIONS:
- Remove affected plant parts
- Improve air circulation
- Adjust watering practices
- Apply appropriate treatments
"""
            
            return basic_report
    
    def analyze_image(self, image_path, save_report=True):
        """Complete analysis pipeline"""
        print(f"🔬 Analyzing image: {image_path}")
        
        # Get prediction
        prediction = self.predict_disease(image_path)
        
        # Generate detailed report
        detailed_report = self.generate_detailed_report(prediction)
        
        # Create complete analysis
        analysis = {
            "timestamp": datetime.now().isoformat(),
            "image_path": str(image_path),
            "prediction": prediction,
            "detailed_report": detailed_report
        }
        
        # Save report if requested
        if save_report:
            report_path = f"./outputs/predictions/analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
            os.makedirs(os.path.dirname(report_path), exist_ok=True)
            
            with open(report_path, 'w') as f:
                json.dump(analysis, f, indent=2)
            
            print(f"📄 Report saved to: {report_path}")
        
        return analysis
    
    def visualize_prediction(self, image_path, analysis):
        """Visualize prediction results"""
        # Load original image
        image = cv2.imread(str(image_path))
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Create visualization
        fig, axes = plt.subplots(1, 2, figsize=(15, 6))
        
        # Original image
        axes[0].imshow(image)
        axes[0].set_title(f"Original Image\n{Path(image_path).name}")
        axes[0].axis('off')
        
        # Prediction results
        prediction = analysis["prediction"]
        probabilities = prediction["probabilities"]
        
        classes = list(probabilities.keys())
        probs = list(probabilities.values())
        colors = ['green' if cls == 'healthy' else 'red' for cls in classes]
        
        bars = axes[1].bar(classes, probs, color=colors, alpha=0.7)
        axes[1].set_title(f'Disease Detection Results\nPredicted: {prediction["predicted_class"]} ({prediction["confidence"]:.2%})')
        axes[1].set_ylabel('Probability')
        axes[1].set_ylim(0, 1)
        
        # Add value labels on bars
        for bar, prob in zip(bars, probs):
            axes[1].text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.01,
                        f'{prob:.3f}', ha='center', va='bottom')
        
        plt.tight_layout()
        
        # Save visualization
        viz_path = f"./outputs/predictions/visualization_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png"
        plt.savefig(viz_path, dpi=300, bbox_inches='tight')
        plt.show()
        
        print(f"📊 Visualization saved to: {viz_path}")

def main():
    """Main inference function"""
    parser = argparse.ArgumentParser(description="Crop Disease Detection Inference")
    parser.add_argument("--image", type=str, required=True, help="Path to crop image")
    parser.add_argument("--model", type=str, default="./outputs/crop_disease_model_final.h5", 
                       help="Path to trained model")
    parser.add_argument("--gemma", type=str, default="./models/gemma", 
                       help="Path to Gemma model")
    parser.add_argument("--visualize", action="store_true", help="Show visualization")
    
    args = parser.parse_args()
    
    # Check if image exists
    if not os.path.exists(args.image):
        print(f"❌ Image not found: {args.image}")
        return
    
    # Initialize inference
    detector = CropDiseaseInference(args.model, args.gemma)
    
    # Analyze image
    analysis = detector.analyze_image(args.image)
    
    # Print results
    print("\n" + "="*60)
    print("🌱 CROP DISEASE ANALYSIS RESULTS")
    print("="*60)
    
    prediction = analysis["prediction"]
    print(f"Image: {prediction['image_path']}")
    print(f"Classification: {prediction['predicted_class'].upper()}")
    print(f"Confidence: {prediction['confidence']:.2%}")
    
    print(f"\nProbabilities:")
    for class_name, prob in prediction["probabilities"].items():
        print(f"  {class_name}: {prob:.3f}")
    
    print(f"\n📋 DETAILED REPORT:")
    print("-" * 40)
    print(analysis["detailed_report"])
    
    # Show visualization if requested
    if args.visualize:
        detector.visualize_prediction(args.image, analysis)

if __name__ == "__main__":
    main()