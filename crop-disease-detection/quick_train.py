#!/usr/bin/env python3
"""
Quick Crop Disease Detection Training
Simplified version for immediate training
"""

import os
import numpy as np
import tensorflow as tf
from PIL import Image, ImageDraw, ImageFilter
import random
from pathlib import Path
import matplotlib.pyplot as plt
from tqdm import tqdm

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

def create_sample_data():
    """Create sample synthetic data for training"""
    print("🎨 Creating sample synthetic data...")
    
    def create_healthy_image(size=(224, 224)):
        """Create synthetic healthy crop image"""
        # Green background with some texture
        img = Image.new('RGB', size, color=(34, 139, 34))  # Forest green
        draw = ImageDraw.Draw(img)
        
        # Add some leaf-like patterns
        for _ in range(20):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            w = random.randint(10, 30)
            h = random.randint(5, 15)
            color = (random.randint(20, 60), random.randint(120, 180), random.randint(20, 60))
            draw.ellipse([x, y, x+w, y+h], fill=color)
        
        # Apply slight blur for realism
        img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
        return img
    
    def create_diseased_image(size=(224, 224)):
        """Create synthetic diseased crop image"""
        # Yellowish/brownish background
        img = Image.new('RGB', size, color=(139, 134, 78))  # Dark olive
        draw = ImageDraw.Draw(img)
        
        # Add disease spots
        for _ in range(15):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            r = random.randint(5, 20)
            color = (random.randint(100, 150), random.randint(50, 100), random.randint(20, 50))
            draw.ellipse([x-r, y-r, x+r, y+r], fill=color)
        
        # Add some brown patches
        for _ in range(10):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            w = random.randint(15, 40)
            h = random.randint(10, 25)
            color = (random.randint(80, 120), random.randint(40, 80), random.randint(10, 40))
            draw.rectangle([x, y, x+w, y+h], fill=color)
        
        # Apply blur
        img = img.filter(ImageFilter.GaussianBlur(radius=1.0))
        return img
    
    # Create sample images
    splits = ["train", "val", "test"]
    samples_per_split = {"train": 200, "val": 50, "test": 30}
    
    for split in splits:
        for class_name in ["healthy", "diseased"]:
            class_dir = Path(f"./data/{split}/{class_name}")
            class_dir.mkdir(parents=True, exist_ok=True)
            
            num_samples = samples_per_split[split]
            
            for i in tqdm(range(num_samples), desc=f"Creating {split}/{class_name}"):
                if class_name == "healthy":
                    img = create_healthy_image()
                else:
                    img = create_diseased_image()
                
                img.save(class_dir / f"sample_{i:03d}.png")
    
    print("✅ Sample synthetic data created!")
    return True

def load_dataset():
    """Load and preprocess dataset"""
    print("📁 Loading dataset...")
    
    def load_images_from_folder(folder_path, label):
        images = []
        labels = []
        
        for img_path in Path(folder_path).glob("*.png"):
            try:
                # Load and preprocess image
                img = Image.open(img_path).convert('RGB')
                img = img.resize((224, 224))
                img_array = np.array(img) / 255.0  # Normalize to [0,1]
                
                images.append(img_array)
                labels.append(label)
            except Exception as e:
                print(f"Error loading {img_path}: {e}")
        
        return images, labels
    
    # Load training data
    train_healthy, train_healthy_labels = load_images_from_folder("./data/train/healthy", 0)
    train_diseased, train_diseased_labels = load_images_from_folder("./data/train/diseased", 1)
    
    # Load validation data
    val_healthy, val_healthy_labels = load_images_from_folder("./data/val/healthy", 0)
    val_diseased, val_diseased_labels = load_images_from_folder("./data/val/diseased", 1)
    
    # Combine data
    X_train = np.array(train_healthy + train_diseased)
    y_train = np.array(train_healthy_labels + train_diseased_labels)
    
    X_val = np.array(val_healthy + val_diseased)
    y_val = np.array(val_healthy_labels + val_diseased_labels)
    
    # Shuffle training data
    train_indices = np.random.permutation(len(X_train))
    X_train = X_train[train_indices]
    y_train = y_train[train_indices]
    
    print(f"✅ Dataset loaded!")
    print(f"Training samples: {len(X_train)}")
    print(f"Validation samples: {len(X_val)}")
    print(f"Healthy samples: {np.sum(y_train == 0) + np.sum(y_val == 0)}")
    print(f"Diseased samples: {np.sum(y_train == 1) + np.sum(y_val == 1)}")
    
    return X_train, y_train, X_val, y_val

def create_model():
    """Create crop disease detection model"""
    print("🏗️ Creating model...")
    
    # Use MobileNetV2 for faster training
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet'
    )
    
    # Freeze base model initially
    base_model.trainable = False
    
    # Add custom head
    model = tf.keras.Sequential([
        base_model,
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(128, activation='relu'),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.Dense(2, activation='softmax', name='predictions')
    ])
    
    # Compile model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    print("✅ Model created!")
    model.summary()
    
    return model

def train_model():
    """Main training function"""
    print("🌱 Starting Crop Disease Detection Training")
    print("=" * 60)
    
    # Create sample data if not exists
    if not Path("./data/train/healthy").exists() or len(list(Path("./data/train/healthy").glob("*.png"))) == 0:
        create_sample_data()
    
    # Load dataset
    X_train, y_train, X_val, y_val = load_dataset()
    
    # Create model
    model = create_model()
    
    # Create callbacks
    os.makedirs("./outputs/checkpoints", exist_ok=True)
    
    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            "./outputs/checkpoints/best_model.h5",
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
    print("\n🚀 Starting training...")
    
    history = model.fit(
        X_train, y_train,
        batch_size=32,
        epochs=20,
        validation_data=(X_val, y_val),
        callbacks=callbacks,
        verbose=1
    )
    
    # Save final model
    model.save("./outputs/crop_disease_model_final.h5")
    print("✅ Model saved to ./outputs/crop_disease_model_final.h5")
    
    # Plot training history
    plot_training_history(history)
    
    # Evaluate model
    print("\n📊 Final Evaluation:")
    train_loss, train_acc = model.evaluate(X_train, y_train, verbose=0)
    val_loss, val_acc = model.evaluate(X_val, y_val, verbose=0)
    
    print(f"Training Accuracy: {train_acc:.4f}")
    print(f"Validation Accuracy: {val_acc:.4f}")
    
    print("\n✅ Training completed successfully!")
    
    return model, history

def plot_training_history(history):
    """Plot training metrics"""
    os.makedirs("./outputs", exist_ok=True)
    
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    
    # Accuracy
    axes[0].plot(history.history['accuracy'], label='Train Accuracy', marker='o')
    axes[0].plot(history.history['val_accuracy'], label='Val Accuracy', marker='s')
    axes[0].set_title('Model Accuracy')
    axes[0].set_xlabel('Epoch')
    axes[0].set_ylabel('Accuracy')
    axes[0].legend()
    axes[0].grid(True)
    
    # Loss
    axes[1].plot(history.history['loss'], label='Train Loss', marker='o')
    axes[1].plot(history.history['val_loss'], label='Val Loss', marker='s')
    axes[1].set_title('Model Loss')
    axes[1].set_xlabel('Epoch')
    axes[1].set_ylabel('Loss')
    axes[1].legend()
    axes[1].grid(True)
    
    plt.tight_layout()
    plt.savefig('./outputs/training_history.png', dpi=300, bbox_inches='tight')
    plt.show()
    
    print("📊 Training plots saved to ./outputs/training_history.png")

def test_model():
    """Test the trained model"""
    print("\n🔬 Testing trained model...")
    
    try:
        # Load trained model
        model = tf.keras.models.load_model("./outputs/crop_disease_model_final.h5")
        
        # Load test data
        test_healthy, test_healthy_labels = [], []
        test_diseased, test_diseased_labels = [], []
        
        # Load a few test images
        for img_path in list(Path("./data/test/healthy").glob("*.png"))[:5]:
            img = Image.open(img_path).convert('RGB')
            img = img.resize((224, 224))
            img_array = np.array(img) / 255.0
            test_healthy.append(img_array)
            test_healthy_labels.append(0)
        
        for img_path in list(Path("./data/test/diseased").glob("*.png"))[:5]:
            img = Image.open(img_path).convert('RGB')
            img = img.resize((224, 224))
            img_array = np.array(img) / 255.0
            test_diseased.append(img_array)
            test_diseased_labels.append(1)
        
        # Combine test data
        X_test = np.array(test_healthy + test_diseased)
        y_test = np.array(test_healthy_labels + test_diseased_labels)
        
        # Make predictions
        predictions = model.predict(X_test)
        predicted_classes = np.argmax(predictions, axis=1)
        
        # Print results
        class_names = ["Healthy", "Diseased"]
        print("\n🎯 Test Results:")
        print("-" * 40)
        
        for i, (true_label, pred_label, confidence) in enumerate(zip(y_test, predicted_classes, predictions)):
            true_class = class_names[true_label]
            pred_class = class_names[pred_label]
            max_confidence = np.max(confidence)
            
            status = "✅" if true_label == pred_label else "❌"
            print(f"{status} Sample {i+1}: True={true_class}, Pred={pred_class}, Confidence={max_confidence:.3f}")
        
        # Calculate accuracy
        accuracy = np.mean(y_test == predicted_classes)
        print(f"\n📊 Test Accuracy: {accuracy:.3f} ({accuracy*100:.1f}%)")
        
    except Exception as e:
        print(f"❌ Error testing model: {e}")

if __name__ == "__main__":
    # Train the model
    model, history = train_model()
    
    # Test the model
    test_model()
    
    print("\n🎉 All done! Your crop disease detection model is ready!")
    print("\nNext steps:")
    print("1. Replace synthetic data with real crop images")
    print("2. Fine-tune the model with more epochs")
    print("3. Test with: python quick_inference.py")