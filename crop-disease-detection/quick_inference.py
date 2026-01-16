#!/usr/bin/env python3
"""
Quick Crop Disease Detection Inference
Test the trained model on new images
"""

import os
import numpy as np
import tensorflow as tf
from PIL import Image
import matplotlib.pyplot as plt
from pathlib import Path
import argparse

class QuickCropDiseaseDetector:
    """Simple crop disease detector"""
    
    def __init__(self, model_path="./outputs/crop_disease_model_final.h5"):
        self.model_path = model_path
        self.model = None
        self.class_names = ["Healthy", "Diseased"]
        self.load_model()
    
    def load_model(self):
        """Load trained model"""
        try:
            print(f"Loading model from {self.model_path}...")
            self.model = tf.keras.models.load_model(self.model_path)
            print("✅ Model loaded successfully!")
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            print("Please train the model first: python quick_train.py")
    
    def preprocess_image(self, image_path):
        """Preprocess image for prediction"""
        # Load image
        img = Image.open(image_path).convert('RGB')
        
        # Resize to model input size
        img = img.resize((224, 224))
        
        # Convert to numpy array and normalize
        img_array = np.array(img) / 255.0
        
        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array, img
    
    def predict(self, image_path):
        """Predict disease from image"""
        if self.model is None:
            return None
        
        # Preprocess image
        img_array, original_img = self.preprocess_image(image_path)
        
        # Make prediction
        predictions = self.model.predict(img_array, verbose=0)
        
        # Get results
        predicted_class = np.argmax(predictions[0])
        confidence = predictions[0][predicted_class]
        
        result = {
            "image_path": str(image_path),
            "predicted_class": self.class_names[predicted_class],
            "predicted_class_id": int(predicted_class),
            "confidence": float(confidence),
            "probabilities": {
                self.class_names[i]: float(prob) 
                for i, prob in enumerate(predictions[0])
            },
            "original_image": original_img
        }
        
        return result
    
    def generate_report(self, prediction_result):
        """Generate simple disease report"""
        predicted_class = prediction_result["predicted_class"]
        confidence = prediction_result["confidence"]
        
        report = f"""
🌱 CROP HEALTH ANALYSIS REPORT
{'='*50}

📸 Image: {Path(prediction_result['image_path']).name}
🔬 Classification: {predicted_class.upper()}
📊 Confidence: {confidence:.1%}

DETAILED ANALYSIS:
"""
        
        if predicted_class == "Healthy":
            report += """
✅ HEALTHY CROP DETECTED
- No visible signs of disease
- Crop appears to be in good condition
- Continue regular monitoring and care

RECOMMENDATIONS:
• Maintain current watering schedule
• Continue regular fertilization
• Monitor for early signs of stress
• Ensure proper air circulation
• Keep area clean of debris

PREVENTION MEASURES:
• Regular inspection (weekly)
• Proper spacing between plants
• Avoid overhead watering
• Use disease-resistant varieties
• Rotate crops seasonally
"""
        else:
            report += """
⚠️ DISEASE DETECTED
- Visible signs of crop disease present
- Immediate attention recommended
- Consider consulting agricultural expert

IMMEDIATE ACTIONS:
• Isolate affected plants if possible
• Remove diseased plant parts
• Improve air circulation
• Adjust watering practices
• Apply appropriate treatment

TREATMENT OPTIONS:
• Organic fungicides (neem oil, copper spray)
• Biological controls (beneficial bacteria)
• Chemical treatments (consult expert)
• Soil amendments (improve drainage)
• Environmental modifications

MONITORING:
• Check daily for spread
• Document changes with photos
• Monitor surrounding plants
• Track treatment effectiveness
• Consider laboratory testing for specific pathogen
"""
        
        report += f"""

CONFIDENCE BREAKDOWN:
• Healthy: {prediction_result['probabilities']['Healthy']:.1%}
• Diseased: {prediction_result['probabilities']['Diseased']:.1%}

⚠️ Note: This is an AI-based analysis. For critical decisions,
consult with agricultural experts or plant pathologists.
"""
        
        return report
    
    def visualize_prediction(self, prediction_result, save_path=None):
        """Visualize prediction results"""
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))
        
        # Original image
        axes[0].imshow(prediction_result["original_image"])
        axes[0].set_title(f"Original Image\n{Path(prediction_result['image_path']).name}")
        axes[0].axis('off')
        
        # Prediction results
        probabilities = prediction_result["probabilities"]
        classes = list(probabilities.keys())
        probs = list(probabilities.values())
        colors = ['green' if cls == 'Healthy' else 'red' for cls in classes]
        
        bars = axes[1].bar(classes, probs, color=colors, alpha=0.7)
        axes[1].set_title(f'Disease Detection Results\nPredicted: {prediction_result["predicted_class"]} ({prediction_result["confidence"]:.1%})')
        axes[1].set_ylabel('Probability')
        axes[1].set_ylim(0, 1)
        
        # Add value labels on bars
        for bar, prob in zip(bars, probs):
            axes[1].text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.02,
                        f'{prob:.3f}', ha='center', va='bottom', fontweight='bold')
        
        plt.tight_layout()
        
        if save_path:
            plt.savefig(save_path, dpi=300, bbox_inches='tight')
            print(f"📊 Visualization saved to: {save_path}")
        
        plt.show()

def main():
    """Main inference function"""
    parser = argparse.ArgumentParser(description="Quick Crop Disease Detection")
    parser.add_argument("--image", type=str, help="Path to crop image")
    parser.add_argument("--model", type=str, default="./outputs/crop_disease_model_final.h5", 
                       help="Path to trained model")
    parser.add_argument("--visualize", action="store_true", help="Show visualization")
    parser.add_argument("--test-all", action="store_true", help="Test on all sample images")
    
    args = parser.parse_args()
    
    # Initialize detector
    detector = QuickCropDiseaseDetector(args.model)
    
    if detector.model is None:
        return
    
    if args.test_all:
        # Test on sample images
        print("🔬 Testing on sample images...")
        
        test_images = []
        test_images.extend(list(Path("./data/test/healthy").glob("*.png"))[:3])
        test_images.extend(list(Path("./data/test/diseased").glob("*.png"))[:3])
        
        for img_path in test_images:
            print(f"\n{'='*60}")
            print(f"🔬 Analyzing: {img_path.name}")
            
            # Predict
            result = detector.predict(img_path)
            
            if result:
                # Generate report
                report = detector.generate_report(result)
                print(report)
                
                # Visualize if requested
                if args.visualize:
                    detector.visualize_prediction(result)
    
    elif args.image:
        # Test single image
        if not os.path.exists(args.image):
            print(f"❌ Image not found: {args.image}")
            return
        
        print(f"🔬 Analyzing image: {args.image}")
        
        # Predict
        result = detector.predict(args.image)
        
        if result:
            # Generate report
            report = detector.generate_report(result)
            print(report)
            
            # Visualize if requested
            if args.visualize:
                save_path = f"./outputs/prediction_{Path(args.image).stem}.png"
                detector.visualize_prediction(result, save_path)
    
    else:
        print("Please specify --image path or use --test-all")
        print("Example: python quick_inference.py --image ./data/test/diseased/sample_001.png --visualize")

if __name__ == "__main__":
    main()