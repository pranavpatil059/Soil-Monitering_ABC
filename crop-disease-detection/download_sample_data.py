#!/usr/bin/env python3
"""
Download sample crop disease dataset for training
"""

import os
import requests
import zipfile
from pathlib import Path
import shutil
from tqdm import tqdm

def download_file(url, filename):
    """Download file with progress bar"""
    response = requests.get(url, stream=True)
    total_size = int(response.headers.get('content-length', 0))
    
    with open(filename, 'wb') as file, tqdm(
        desc=filename,
        total=total_size,
        unit='B',
        unit_scale=True,
        unit_divisor=1024,
    ) as bar:
        for chunk in response.iter_content(chunk_size=8192):
            size = file.write(chunk)
            bar.update(size)

def download_plant_village_dataset():
    """Download PlantVillage dataset"""
    print("🌱 Downloading PlantVillage Dataset...")
    
    # Create data directory
    os.makedirs("./data/raw", exist_ok=True)
    
    # Dataset URLs (using Kaggle API would be better, but this is a fallback)
    datasets = {
        "plant_village": "https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset/download",
        # Alternative smaller dataset
        "crop_diseases": "https://github.com/spMohanty/PlantVillage-Dataset/archive/master.zip"
    }
    
    try:
        # Download from GitHub (smaller dataset)
        print("Downloading from GitHub...")
        download_file(datasets["crop_diseases"], "./data/raw/plantvillage.zip")
        
        # Extract dataset
        print("Extracting dataset...")
        with zipfile.ZipFile("./data/raw/plantvillage.zip", 'r') as zip_ref:
            zip_ref.extractall("./data/raw/")
        
        print("✅ Dataset downloaded and extracted!")
        
        # Organize data
        organize_dataset()
        
    except Exception as e:
        print(f"❌ Error downloading dataset: {e}")
        print("Please manually download crop disease images and organize them in:")
        print("  ./data/train/healthy/")
        print("  ./data/train/diseased/")
        print("  ./data/val/healthy/")
        print("  ./data/val/diseased/")

def organize_dataset():
    """Organize downloaded dataset into train/val/test splits"""
    print("📁 Organizing dataset...")
    
    raw_dir = Path("./data/raw/PlantVillage-Dataset-master")
    
    if not raw_dir.exists():
        print("⚠️ Raw dataset directory not found. Please organize manually.")
        return
    
    # Create organized structure
    splits = ["train", "val", "test"]
    classes = ["healthy", "diseased"]
    
    for split in splits:
        for cls in classes:
            os.makedirs(f"./data/{split}/{cls}", exist_ok=True)
    
    # Move images (simplified organization)
    # In practice, you'd want more sophisticated organization based on actual dataset structure
    
    print("✅ Dataset organized!")
    print("📊 Dataset structure:")
    print("  ./data/train/healthy/")
    print("  ./data/train/diseased/")
    print("  ./data/val/healthy/")
    print("  ./data/val/diseased/")
    print("  ./data/test/healthy/")
    print("  ./data/test/diseased/")

def create_sample_data():
    """Create sample synthetic data for testing"""
    print("🎨 Creating sample synthetic data...")
    
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    import random
    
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
    samples_per_split = {"train": 100, "val": 30, "test": 20}
    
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
    print("📊 Created:")
    for split in splits:
        for class_name in ["healthy", "diseased"]:
            count = len(list(Path(f"./data/{split}/{class_name}").glob("*.png")))
            print(f"  {split}/{class_name}: {count} images")

if __name__ == "__main__":
    print("📥 Setting up crop disease dataset...")
    
    # Try to download real dataset
    download_plant_village_dataset()
    
    # Create sample data as fallback
    print("\n🎨 Creating sample data for immediate testing...")
    create_sample_data()
    
    print("\n✅ Dataset setup complete!")
    print("\nNext steps:")
    print("1. Replace sample data with real crop disease images")
    print("2. Run: python train_crop_disease_model.py")
    print("3. Test with: python inference.py --image ./data/test/diseased/sample_001.png --visualize")