#!/usr/bin/env python3
"""
Enhanced Crop Disease Detection with Specific Disease Names
Detects specific diseases like Blight, Rust, Powdery Mildew, etc.
"""

import os
import numpy as np
import tensorflow as tf
from PIL import Image, ImageDraw, ImageFilter
import random
from pathlib import Path
import matplotlib.pyplot as plt
from tqdm import tqdm
import json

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

# Disease database with specific information
DISEASE_DATABASE = {
    "healthy": {
        "name": "Healthy Crop",
        "hindi_name": "स्वस्थ फसल",
        "severity": "None",
        "pathogen_type": "None",
        "symptoms": ["Green healthy leaves", "No spots or discoloration", "Normal growth pattern"],
        "treatment": ["Continue regular care", "Maintain proper watering", "Regular fertilization"],
        "prevention": ["Regular monitoring", "Proper spacing", "Good air circulation"]
    },
    "early_blight": {
        "name": "Early Blight",
        "hindi_name": "अर्ली ब्लाइट",
        "severity": "Moderate",
        "pathogen_type": "Fungal (Alternaria solani)",
        "symptoms": ["Dark brown spots with concentric rings", "Yellow halos around spots", "Leaf yellowing and dropping"],
        "treatment": ["Copper-based fungicides", "Mancozeb spray", "Remove affected leaves"],
        "prevention": ["Crop rotation", "Avoid overhead watering", "Improve air circulation"]
    },
    "late_blight": {
        "name": "Late Blight",
        "hindi_name": "लेट ब्लाइट",
        "severity": "Severe",
        "pathogen_type": "Fungal (Phytophthora infestans)",
        "symptoms": ["Water-soaked dark spots", "White fuzzy growth on leaf undersides", "Rapid plant death"],
        "treatment": ["Metalaxyl fungicides", "Copper sulfate", "Immediate plant removal"],
        "prevention": ["Resistant varieties", "Avoid wet conditions", "Proper plant spacing"]
    },
    "powdery_mildew": {
        "name": "Powdery Mildew",
        "hindi_name": "पाउडरी मिल्ड्यू",
        "severity": "Moderate",
        "pathogen_type": "Fungal (Erysiphe cichoracearum)",
        "symptoms": ["White powdery coating on leaves", "Leaf curling and distortion", "Stunted growth"],
        "treatment": ["Sulfur-based fungicides", "Baking soda spray", "Neem oil application"],
        "prevention": ["Good air circulation", "Avoid overcrowding", "Morning watering"]
    },
    "leaf_rust": {
        "name": "Leaf Rust",
        "hindi_name": "पत्ती का जंग",
        "severity": "Moderate",
        "pathogen_type": "Fungal (Puccinia species)",
        "symptoms": ["Orange-red pustules on leaves", "Yellow spots on upper leaf surface", "Premature leaf drop"],
        "treatment": ["Propiconazole fungicide", "Tebuconazole spray", "Remove infected leaves"],
        "prevention": ["Resistant varieties", "Proper fertilization", "Avoid nitrogen excess"]
    },
    "bacterial_spot": {
        "name": "Bacterial Spot",
        "hindi_name": "बैक्टीरियल स्पॉट",
        "severity": "Moderate",
        "pathogen_type": "Bacterial (Xanthomonas species)",
        "symptoms": ["Small dark spots with yellow halos", "Leaf yellowing", "Fruit spotting"],
        "treatment": ["Copper bactericides", "Streptomycin spray", "Remove affected plants"],
        "prevention": ["Pathogen-free seeds", "Avoid overhead irrigation", "Crop rotation"]
    },
    "mosaic_virus": {
        "name": "Mosaic Virus",
        "hindi_name": "मोज़ेक वायरस",
        "severity": "Severe",
        "pathogen_type": "Viral (TMV, CMV)",
        "symptoms": ["Mottled yellow-green patterns", "Leaf distortion", "Stunted growth"],
        "treatment": ["No direct cure", "Remove infected plants", "Control aphid vectors"],
        "prevention": ["Virus-free seeds", "Control insect vectors", "Sanitation practices"]
    }
}

def create_enhanced_disease_data():
    """Create synthetic data for specific diseases"""
    print("🎨 Creating enhanced disease dataset...")
    
    def create_healthy_image(size=(224, 224)):
        """Create healthy crop image"""
        img = Image.new('RGB', size, color=(34, 139, 34))  # Forest green
        draw = ImageDraw.Draw(img)
        
        # Add healthy leaf patterns
        for _ in range(25):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            w = random.randint(15, 35)
            h = random.randint(8, 20)
            color = (random.randint(20, 60), random.randint(120, 200), random.randint(20, 60))
            draw.ellipse([x, y, x+w, y+h], fill=color)
        
        img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
        return img
    
    def create_early_blight_image(size=(224, 224)):
        """Create early blight disease image"""
        img = Image.new('RGB', size, color=(139, 134, 78))  # Yellowish background
        draw = ImageDraw.Draw(img)
        
        # Add concentric ring spots (characteristic of early blight)
        for _ in range(8):
            x = random.randint(20, size[0]-40)
            y = random.randint(20, size[1]-40)
            # Outer ring
            draw.ellipse([x-15, y-15, x+15, y+15], fill=(101, 67, 33))  # Dark brown
            # Inner ring
            draw.ellipse([x-8, y-8, x+8, y+8], fill=(139, 90, 43))  # Lighter brown
            # Center
            draw.ellipse([x-3, y-3, x+3, y+3], fill=(160, 82, 45))  # Saddle brown
        
        img = img.filter(ImageFilter.GaussianBlur(radius=1.0))
        return img
    
    def create_late_blight_image(size=(224, 224)):
        """Create late blight disease image"""
        img = Image.new('RGB', size, color=(85, 107, 47))  # Dark olive
        draw = ImageDraw.Draw(img)
        
        # Add water-soaked dark spots
        for _ in range(12):
            x = random.randint(10, size[0]-30)
            y = random.randint(10, size[1]-30)
            w = random.randint(20, 50)
            h = random.randint(15, 35)
            color = (random.randint(25, 45), random.randint(25, 45), random.randint(15, 25))
            draw.ellipse([x, y, x+w, y+h], fill=color)
            
            # Add white fuzzy growth
            if random.random() > 0.5:
                draw.ellipse([x+5, y+5, x+w-5, y+h-5], fill=(200, 200, 200))
        
        img = img.filter(ImageFilter.GaussianBlur(radius=1.5))
        return img
    
    def create_powdery_mildew_image(size=(224, 224)):
        """Create powdery mildew disease image"""
        img = Image.new('RGB', size, color=(107, 142, 35))  # Olive drab
        draw = ImageDraw.Draw(img)
        
        # Add white powdery coating
        for _ in range(20):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            w = random.randint(25, 60)
            h = random.randint(15, 40)
            color = (random.randint(220, 255), random.randint(220, 255), random.randint(220, 255))
            draw.ellipse([x, y, x+w, y+h], fill=color)
        
        img = img.filter(ImageFilter.GaussianBlur(radius=2.0))
        return img
    
    def create_leaf_rust_image(size=(224, 224)):
        """Create leaf rust disease image"""
        img = Image.new('RGB', size, color=(154, 205, 50))  # Yellow green
        draw = ImageDraw.Draw(img)
        
        # Add orange-red pustules
        for _ in range(15):
            x = random.randint(10, size[0]-20)
            y = random.randint(10, size[1]-20)
            r = random.randint(3, 8)
            color = (random.randint(200, 255), random.randint(69, 100), random.randint(0, 30))
            draw.ellipse([x-r, y-r, x+r, y+r], fill=color)
        
        img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
        return img
    
    def create_bacterial_spot_image(size=(224, 224)):
        """Create bacterial spot disease image"""
        img = Image.new('RGB', size, color=(124, 252, 0))  # Lawn green
        draw = ImageDraw.Draw(img)
        
        # Add small dark spots with yellow halos
        for _ in range(20):
            x = random.randint(15, size[0]-15)
            y = random.randint(15, size[1]-15)
            # Yellow halo
            draw.ellipse([x-8, y-8, x+8, y+8], fill=(255, 255, 0))
            # Dark center
            draw.ellipse([x-3, y-3, x+3, y+3], fill=(25, 25, 25))
        
        img = img.filter(ImageFilter.GaussianBlur(radius=0.7))
        return img
    
    def create_mosaic_virus_image(size=(224, 224)):
        """Create mosaic virus disease image"""
        img = Image.new('RGB', size, color=(173, 255, 47))  # Green yellow
        draw = ImageDraw.Draw(img)
        
        # Add mottled patterns
        for _ in range(30):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            w = random.randint(10, 25)
            h = random.randint(8, 20)
            if random.random() > 0.5:
                color = (random.randint(255, 255), random.randint(255, 255), random.randint(0, 50))  # Yellow
            else:
                color = (random.randint(50, 100), random.randint(150, 200), random.randint(50, 100))  # Green
            draw.ellipse([x, y, x+w, y+h], fill=color)
        
        img = img.filter(ImageFilter.GaussianBlur(radius=1.2))
        return img
    
    # Disease creation functions
    disease_creators = {
        "healthy": create_healthy_image,
        "early_blight": create_early_blight_image,
        "late_blight": create_late_blight_image,
        "powdery_mildew": create_powdery_mildew_image,
        "leaf_rust": create_leaf_rust_image,
        "bacterial_spot": create_bacterial_spot_image,
        "mosaic_virus": create_mosaic_virus_image
    }
    
    # Create enhanced dataset
    splits = ["train", "val", "test"]
    samples_per_split = {"train": 100, "val": 25, "test": 15}
    
    for split in splits:
        for disease_key, creator_func in disease_creators.items():
            disease_dir = Path(f"./enhanced_data/{split}/{disease_key}")
            disease_dir.mkdir(parents=True, exist_ok=True)
            
            num_samples = samples_per_split[split]
            
            for i in tqdm(range(num_samples), desc=f"Creating {split}/{disease_key}"):
                img = creator_func()
                img.save(disease_dir / f"sample_{i:03d}.png")
    
    print("✅ Enhanced disease dataset created!")
    return True

def create_enhanced_model(num_classes=7):
    """Create enhanced model for specific disease detection"""
    print("🏗️ Creating enhanced disease detection model...")
    
    # Use EfficientNetB1 for better accuracy
    base_model = tf.keras.applications.EfficientNetB1(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet'
    )
    
    # Freeze base model initially
    base_model.trainable = False
    
    # Add custom head for disease classification
    model = tf.keras.Sequential([
        base_model,
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(256, activation='relu'),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.Dense(128, activation='relu'),
        tf.keras.layers.Dropout(0.1),
        tf.keras.layers.Dense(num_classes, activation='softmax', name='disease_predictions')
    ])
    
    # Compile model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    print("✅ Enhanced model created!")
    model.summary()
    
    return model

def load_enhanced_dataset():
    """Load enhanced dataset with specific diseases"""
    print("📁 Loading enhanced dataset...")
    
    disease_classes = list(DISEASE_DATABASE.keys())
    class_to_idx = {cls: idx for idx, cls in enumerate(disease_classes)}
    
    def load_images_from_folder(folder_path, disease_class):
        images = []
        labels = []
        
        disease_dir = Path(folder_path) / disease_class
        if not disease_dir.exists():
            return images, labels
            
        for img_path in disease_dir.glob("*.png"):
            try:
                img = Image.open(img_path).convert('RGB')
                img = img.resize((224, 224))
                img_array = np.array(img) / 255.0
                
                images.append(img_array)
                labels.append(class_to_idx[disease_class])
            except Exception as e:
                print(f"Error loading {img_path}: {e}")
        
        return images, labels
    
    # Load training data
    train_images, train_labels = [], []
    val_images, val_labels = [], []
    
    for disease_class in disease_classes:
        # Training data
        imgs, lbls = load_images_from_folder("./enhanced_data/train", disease_class)
        train_images.extend(imgs)
        train_labels.extend(lbls)
        
        # Validation data
        imgs, lbls = load_images_from_folder("./enhanced_data/val", disease_class)
        val_images.extend(imgs)
        val_labels.extend(lbls)
    
    # Convert to numpy arrays
    X_train = np.array(train_images)
    y_train = np.array(train_labels)
    X_val = np.array(val_images)
    y_val = np.array(val_labels)
    
    # Shuffle training data
    train_indices = np.random.permutation(len(X_train))
    X_train = X_train[train_indices]
    y_train = y_train[train_indices]
    
    print(f"✅ Enhanced dataset loaded!")
    print(f"Training samples: {len(X_train)}")
    print(f"Validation samples: {len(X_val)}")
    print(f"Disease classes: {len(disease_classes)}")
    
    for i, disease in enumerate(disease_classes):
        count = np.sum(y_train == i) + np.sum(y_val == i)
        print(f"  {disease}: {count} samples")
    
    return X_train, y_train, X_val, y_val, disease_classes

def train_enhanced_model():
    """Train enhanced disease detection model"""
    print("🌱 Starting Enhanced Crop Disease Detection Training")
    print("=" * 60)
    
    # Create enhanced dataset if not exists
    if not Path("./enhanced_data/train").exists():
        create_enhanced_disease_data()
    
    # Load dataset
    X_train, y_train, X_val, y_val, disease_classes = load_enhanced_dataset()
    
    # Create model
    model = create_enhanced_model(num_classes=len(disease_classes))
    
    # Create callbacks
    os.makedirs("./enhanced_outputs/checkpoints", exist_ok=True)
    
    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            "./enhanced_outputs/checkpoints/best_enhanced_model.h5",
            monitor='val_accuracy',
            save_best_only=True,
            verbose=1
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=3,
            verbose=1
        ),
        tf.keras.callbacks.EarlyStopping(
            monitor='val_loss',
            patience=8,
            restore_best_weights=True
        )
    ]
    
    # Train model
    print("\n🚀 Starting enhanced training...")
    
    history = model.fit(
        X_train, y_train,
        batch_size=32,
        epochs=30,
        validation_data=(X_val, y_val),
        callbacks=callbacks,
        verbose=1
    )
    
    # Save final model and classes
    model.save("./enhanced_outputs/enhanced_disease_model.h5")
    
    # Save disease classes and database
    with open("./enhanced_outputs/disease_classes.json", "w") as f:
        json.dump(disease_classes, f)
    
    with open("./enhanced_outputs/disease_database.json", "w") as f:
        json.dump(DISEASE_DATABASE, f, indent=2, ensure_ascii=False)
    
    print("✅ Enhanced model saved!")
    
    # Plot training history
    plot_enhanced_training_history(history)
    
    # Evaluate model
    print("\n📊 Final Evaluation:")
    train_loss, train_acc = model.evaluate(X_train, y_train, verbose=0)
    val_loss, val_acc = model.evaluate(X_val, y_val, verbose=0)
    
    print(f"Training Accuracy: {train_acc:.4f}")
    print(f"Validation Accuracy: {val_acc:.4f}")
    
    print("\n✅ Enhanced training completed successfully!")
    
    return model, history, disease_classes

def plot_enhanced_training_history(history):
    """Plot enhanced training metrics"""
    os.makedirs("./enhanced_outputs", exist_ok=True)
    
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    
    # Accuracy
    axes[0].plot(history.history['accuracy'], label='Train Accuracy', marker='o')
    axes[0].plot(history.history['val_accuracy'], label='Val Accuracy', marker='s')
    axes[0].set_title('Enhanced Model Accuracy')
    axes[0].set_xlabel('Epoch')
    axes[0].set_ylabel('Accuracy')
    axes[0].legend()
    axes[0].grid(True)
    
    # Loss
    axes[1].plot(history.history['loss'], label='Train Loss', marker='o')
    axes[1].plot(history.history['val_loss'], label='Val Loss', marker='s')
    axes[1].set_title('Enhanced Model Loss')
    axes[1].set_xlabel('Epoch')
    axes[1].set_ylabel('Loss')
    axes[1].legend()
    axes[1].grid(True)
    
    plt.tight_layout()
    plt.savefig('./enhanced_outputs/enhanced_training_history.png', dpi=300, bbox_inches='tight')
    plt.show()
    
    print("📊 Enhanced training plots saved!")

if __name__ == "__main__":
    # Train the enhanced model
    model, history, disease_classes = train_enhanced_model()
    
    print("\n🎉 Enhanced Crop Disease Detection Model Ready!")
    print(f"✅ Can detect {len(disease_classes)} different conditions:")
    for i, disease in enumerate(disease_classes):
        disease_info = DISEASE_DATABASE[disease]
        print(f"  {i+1}. {disease_info['name']} ({disease_info['hindi_name']})")
    
    print("\nNext steps:")
    print("1. Test with: python enhanced_inference.py")
    print("2. Run web app: python enhanced_web_app.py")