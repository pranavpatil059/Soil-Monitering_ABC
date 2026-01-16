#!/usr/bin/env python3
"""
Enhanced Crop Disease Detection with Specific Disease Names
Detects specific diseases like Blight, Rust, Powdery Mildew, etc.
"""

import os
import numpy as np
import tensorflow as tf
from PIL import Image
import matplotlib.pyplot as plt
from pathlib import Path
import json
import argparse

# Disease database with specific information
DISEASE_DATABASE = {
    "healthy": {
        "name": "Healthy Crop",
        "hindi_name": "स्वस्थ फसल",
        "severity": "None",
        "pathogen_type": "None",
        "symptoms": ["Green healthy leaves", "No spots or discoloration", "Normal growth pattern"],
        "treatment": ["Continue r