#!/usr/bin/env python3
"""
Crop Disease Detection Model Training
Fine-tuning Gemma 1.1 Instruct 2B for crop health analysis
"""

import os
import json
import numpy as np
import pandas as pd
import tensorflow as tf
import keras_nlp
from pathlib import Path
import cv2
from PIL import Image
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
import albumentations as A
from tqdm import tqdm
import wandb
from datetime import datetime

# Configure GPU
gpus = tf.config.experimental.list_physical_devices('GPU')
if gpus:
    try:
        for gpu in gpus:
            tf.config.experimental.set_memory_growth(gpu, True)
        print(f"✅ Found {len(gpus)} GPU(s)")
    except RuntimeError as e:
        print(f"GPU configuration error: {e}")
else:
    print("⚠️ No GPU found, using CPU")

class CropDiseaseDataset:
    """Dataset class for crop disease images"""
    
    def __init__(self, data_dir="./data", img_size=(224, 224)):
        self.data_dir = Path(data_dir)
        self.img_size = img_size
        self.classes = ["healthy", "diseased"]
        self.class_to_idx = {cls: idx for idx, cls in enumerate(self.classes)}
        
        # Image augmentation pipeline
        self.train_transform = A.Compose([
            A.Resize(img_size[0], img_size[1]),
            A.HorizontalFlip(p=0.5),
            A.VerticalFlip(p=0.3),
            A.RandomRotate90(p=0.5),
            A.RandomBrightnessContrast(p=0.4),
            A.HueSaturationValue(p=0.3),
            A.GaussianBlur(blur_limit=3, p=0.2),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        self.val_transform = A.Compose([
            A.Resize(img_size[0], img_size[1]),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
    
    def load_image(self, image_path):
        """Load and preprocess image"""
        image = cv2.imread(str(image_path))
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        return image
    
    def create_dataset(self, split="train"):
        """Create TensorFlow dataset"""
        split_dir = self.data_dir / split
        
        images = []
        labels = []
        image_paths = []
        
        for class_name in self.classes:
            class_dir = split_dir / class_name
            if not class_dir.exists():
                print(f"⚠️ Directory not found: {class_dir}")
                continue
                
            class_images = list(class_dir.glob("*.jpg")) + list(class_dir.glob("*.png")) + list(class_dir.glob("*.jpeg"))
            
            for img_path in tqdm(class_images, desc=f"Loading {class_name} images"):
                try:
                    image = self.load_image(img_path)
                    
                    # Apply transforms
                    if split == "train":
                        transformed = self.train_transform(image=image)
                    else:
                        transformed = self.val_transform(image=image)
                    
                    images.append(transformed["image"])
                    labels.append(self.class_to_idx[class_name])
                    image_paths.append(str(img_path))
                    
                except Exception as e:
                    print(f"Error loading {img_path}: {e}")
                    continue
        
        print(f"✅ Loaded {len(images)} images for {split} split")
        
        # Convert to numpy arrays
        images = np.array(images, dtype=np.float32)
        labels = np.array(labels, dtype=np.int32)
        
        # Create TensorFlow dataset
        dataset = tf.data.Dataset.from_tensor_slices((images, labels))
        
        if split == "train":
            dataset = dataset.shuffle(buffer_size=1000)
        
        dataset = dataset.batch(32).prefetch(tf.data.AUTOTUNE)
        
        return dataset, len(images)

class GemmaCropDiseaseModel:
    """Gemma-based crop disease detection model"""
    
    def __init__(self, model_path="./models/gemma", num_classes=2):
        self.model_path = Path(model_path)
        self.num_classes = num_classes
        self.model = None
        self.vision_model = None
        
    def load_gemma_model(self):
        """Load pre-trained Gemma model"""
        try:
            print("Loading Gemma 1.1 Instruct 2B model...")
            
            # Load Gemma model for text understanding
            self.model = keras_nlp.models.GemmaCausalLM.from_preset(
                str(self.model_path),
                dtype="float16"  # Use half precision for memory efficiency
            )
            
            print("✅ Gemma model loaded successfully!")
            return True
            
        except Exception as e:
            print(f"❌ Error loading Gemma model: {e}")
            return False
    
    def create_vision_model(self, input_shape=(224, 224, 3)):
        """Create vision model for image processing"""
        
        # Vision backbone (EfficientNet or ResNet)
        base_model = tf.keras.applications.EfficientNetB0(
            input_shape=input_shape,
            include_top=False,
            weights='imagenet'
        )
        
        # Freeze base model initially
        base_model.trainable = False
        
        # Add custom head
        inputs = tf.keras.Input(shape=input_shape)
        x = base_model(inputs, training=False)
        x = tf.keras.layers.GlobalAveragePooling2D()(x)
        x = tf.keras.layers.Dropout(0.3)(x)
        
        # Feature extraction for text generation
        features = tf.keras.layers.Dense(512, activation='relu', name='features')(x)
        
        # Classification head
        predictions = tf.keras.layers.Dense(
            self.num_classes, 
            activation='softmax', 
            name='predictions'
        )(features)
        
        self.vision_model = tf.keras.Model(inputs, [features, predictions])
        
        print("✅ Vision model created!")
        return self.vision_model
    
    def compile_model(self, learning_rate=1e-4):
        """Compile the model"""
        optimizer = tf.keras.optimizers.AdamW(
            learning_rate=learning_rate,
            weight_decay=1e-5
        )
        
        self.vision_model.compile(
            optimizer=optimizer,
            loss={
                'features': 'mse',  # For feature consistency
                'predictions': 'sparse_categorical_crossentropy'
            },
            metrics={
                'predictions': ['accuracy']
            },
            loss_weights={
                'features': 0.1,
                'predictions': 1.0
            }
        )
        
        print("✅ Model compiled!")
    
    def generate_disease_report(self, image_features, prediction_class):
        """Generate detailed disease report using Gemma"""
        
        class_names = ["healthy", "diseased"]
        predicted_class = class_names[prediction_class]
        
        # Create prompt for Gemma
        prompt = f"""
        Crop Health Analysis Report:
        
        Classification: {predicted_class}
        Image Features: {image_features[:5].tolist()}  # First 5 features
        
        Please provide a detailed analysis including:
        1. Crop health status
        2. Possible diseases (if any)
        3. Recommended treatments
        4. Prevention measures
        5. Confidence assessment
        
        Analysis:
        """
        
        try:
            # Generate response using Gemma
            response = self.model.generate(prompt, max_length=500)
            return response
        except Exception as e:
            print(f"Error generating report: {e}")
            return f"Classification: {predicted_class}\nBasic analysis available."

def train_model():
    """Main training function"""
    
    # Initialize wandb for experiment tracking
    wandb.init(
        project="crop-disease-detection",
        config={
            "model": "gemma-1.1-instruct-2b",
            "image_size": (224, 224),
            "batch_size": 32,
            "learning_rate": 1e-4,
            "epochs": 50
        }
    )
    
    print("🌱 Starting Crop Disease Detection Training")
    print("=" * 60)
    
    # Create dataset
    dataset = CropDiseaseDataset()
    
    # Load data
    train_ds, train_size = dataset.create_dataset("train")
    val_ds, val_size = dataset.create_dataset("val")
    
    print(f"Training samples: {train_size}")
    print(f"Validation samples: {val_size}")
    
    # Create model
    model = GemmaCropDiseaseModel()
    
    # Load Gemma for text generation
    gemma_loaded = model.load_gemma_model()
    
    # Create vision model
    vision_model = model.create_vision_model()
    model.compile_model()
    
    # Print model summary
    vision_model.summary()
    
    # Callbacks
    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            "./outputs/checkpoints/best_model.h5",
            monitor='val_predictions_accuracy',
            save_best_only=True,
            verbose=1
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor='val_predictions_loss',
            factor=0.5,
            patience=5,
            verbose=1
        ),
        tf.keras.callbacks.EarlyStopping(
            monitor='val_predictions_loss',
            patience=10,
            restore_best_weights=True
        ),
        wandb.keras.WandbCallback()
    ]
    
    # Train model
    print("\n🚀 Starting training...")
    
    history = vision_model.fit(
        train_ds,
        epochs=50,
        validation_data=val_ds,
        callbacks=callbacks,
        verbose=1
    )
    
    # Save final model
    vision_model.save("./outputs/crop_disease_model_final.h5")
    
    # Plot training history
    plot_training_history(history)
    
    # Evaluate model
    evaluate_model(vision_model, val_ds, dataset.classes)
    
    print("✅ Training completed successfully!")
    
    # Test disease report generation
    if gemma_loaded:
        print("\n🔬 Testing disease report generation...")
        dummy_features = np.random.randn(512)
        report = model.generate_disease_report(dummy_features, 1)
        print("Sample Disease Report:")
        print(report)
    
    wandb.finish()

def plot_training_history(history):
    """Plot training metrics"""
    fig, axes = plt.subplots(2, 2, figsize=(15, 10))
    
    # Accuracy
    axes[0, 0].plot(history.history['predictions_accuracy'], label='Train Accuracy')
    axes[0, 0].plot(history.history['val_predictions_accuracy'], label='Val Accuracy')
    axes[0, 0].set_title('Model Accuracy')
    axes[0, 0].set_xlabel('Epoch')
    axes[0, 0].set_ylabel('Accuracy')
    axes[0, 0].legend()
    
    # Loss
    axes[0, 1].plot(history.history['predictions_loss'], label='Train Loss')
    axes[0, 1].plot(history.history['val_predictions_loss'], label='Val Loss')
    axes[0, 1].set_title('Model Loss')
    axes[0, 1].set_xlabel('Epoch')
    axes[0, 1].set_ylabel('Loss')
    axes[0, 1].legend()
    
    # Learning Rate
    if 'lr' in history.history:
        axes[1, 0].plot(history.history['lr'])
        axes[1, 0].set_title('Learning Rate')
        axes[1, 0].set_xlabel('Epoch')
        axes[1, 0].set_ylabel('LR')
    
    plt.tight_layout()
    plt.savefig('./outputs/training_history.png', dpi=300, bbox_inches='tight')
    plt.show()

def evaluate_model(model, test_ds, class_names):
    """Evaluate model performance"""
    print("\n📊 Evaluating model...")
    
    # Get predictions
    y_true = []
    y_pred = []
    
    for batch_images, batch_labels in test_ds:
        _, predictions = model(batch_images)
        pred_classes = tf.argmax(predictions, axis=1)
        
        y_true.extend(batch_labels.numpy())
        y_pred.extend(pred_classes.numpy())
    
    # Classification report
    report = classification_report(y_true, y_pred, target_names=class_names)
    print("Classification Report:")
    print(report)
    
    # Confusion matrix
    cm = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=class_names, yticklabels=class_names)
    plt.title('Confusion Matrix')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.savefig('./outputs/confusion_matrix.png', dpi=300, bbox_inches='tight')
    plt.show()

if __name__ == "__main__":
    train_model()