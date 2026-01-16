#!/usr/bin/env python3
"""
Crop Disease Detection Model Training Setup
Using Gemma 1.1 Instruct 2B for fine-tuning on crop health data
"""

import os
import sys
import subprocess
import tarfile
import shutil
from pathlib import Path

def extract_gemma_model(tar_path, extract_to="./models/gemma"):
    """Extract the Gemma model from tar.gz file"""
    print(f"Extracting Gemma model from {tar_path}...")
    
    # Create models directory
    os.makedirs(extract_to, exist_ok=True)
    
    # Extract tar.gz file
    with tarfile.open(tar_path, 'r:gz') as tar:
        tar.extractall(extract_to)
    
    print(f"✅ Gemma model extracted to {extract_to}")
    return extract_to

def install_requirements():
    """Install required packages for training"""
    requirements = [
        "tensorflow>=2.13.0",
        "keras-nlp>=0.6.0", 
        "transformers>=4.30.0",
        "datasets>=2.12.0",
        "pillow>=9.0.0",
        "opencv-python>=4.7.0",
        "numpy>=1.21.0",
        "pandas>=1.5.0",
        "matplotlib>=3.5.0",
        "seaborn>=0.11.0",
        "scikit-learn>=1.2.0",
        "tqdm>=4.64.0",
        "wandb>=0.15.0",  # For experiment tracking
        "albumentations>=1.3.0",  # For image augmentation
    ]
    
    print("Installing required packages...")
    for package in requirements:
        print(f"Installing {package}...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
    
    print("✅ All packages installed successfully!")

def create_project_structure():
    """Create project directory structure"""
    directories = [
        "models/gemma",
        "data/train/healthy",
        "data/train/diseased", 
        "data/val/healthy",
        "data/val/diseased",
        "data/test/healthy", 
        "data/test/diseased",
        "outputs/checkpoints",
        "outputs/logs",
        "outputs/predictions",
        "scripts",
        "configs"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"Created directory: {directory}")
    
    print("✅ Project structure created!")

if __name__ == "__main__":
    print("🌱 Setting up Crop Disease Detection Training Environment")
    print("=" * 60)
    
    # Get Gemma model path
    gemma_path = r"C:\Users\jp221\Downloads\gemma-keras-gemma_1.1_instruct_2b_en-v4.tar.gz"
    
    if not os.path.exists(gemma_path):
        print(f"❌ Gemma model file not found at: {gemma_path}")
        print("Please check the file path and try again.")
        sys.exit(1)
    
    try:
        # Create project structure
        create_project_structure()
        
        # Extract Gemma model
        extract_gemma_model(gemma_path)
        
        # Install requirements
        install_requirements()
        
        print("\n🎉 Setup completed successfully!")
        print("\nNext steps:")
        print("1. Add your crop disease images to data/ folders")
        print("2. Run: python train_crop_disease_model.py")
        print("3. Monitor training progress with wandb")
        
    except Exception as e:
        print(f"❌ Setup failed: {str(e)}")
        sys.exit(1)