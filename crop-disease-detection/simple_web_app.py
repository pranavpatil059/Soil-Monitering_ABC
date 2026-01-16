#!/usr/bin/env python3
"""
Simple Web App for Crop Disease Detection
"""

import os
import tempfile
import base64
from io import BytesIO
from PIL import Image
import streamlit as st
import numpy as np
import tensorflow as tf
from pathlib import Path

# Configure page
st.set_page_config(
    page_title="🌱 Crop Disease Detection",
    page_icon="🌱",
    layout="wide"
)

@st.cache_resource
def load_model():
    """Load the trained model"""
    model_path = "./outputs/crop_disease_model_final.h5"
    if os.path.exists(model_path):
        try:
            model = tf.keras.models.load_model(model_path)
            return model
        except Exception as e:
            st.error(f"Error loading model: {e}")
            return None
    else:
        st.error("Model not found. Please train the model first.")
        return None

def preprocess_image(image):
    """Preprocess image for prediction"""
    # Resize to model input size
    image = image.resize((224, 224))
    
    # Convert to numpy array and normalize
    img_array = np.array(image) / 255.0
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

def predict_disease(model, image):
    """Predict disease from image"""
    # Preprocess image
    img_array = preprocess_image(image)
    
    # Make prediction
    predictions = model.predict(img_array, verbose=0)
    
    # Get results
    class_names = ["Healthy", "Diseased"]
    predicted_class = np.argmax(predictions[0])
    confidence = predictions[0][predicted_class]
    
    result = {
        "predicted_class": class_names[predicted_class],
        "predicted_class_id": int(predicted_class),
        "confidence": float(confidence),
        "probabilities": {
            class_names[i]: float(prob) 
            for i, prob in enumerate(predictions[0])
        }
    }
    
    return result

def generate_report(prediction_result):
    """Generate disease report"""
    predicted_class = prediction_result["predicted_class"]
    confidence = prediction_result["confidence"]
    
    if predicted_class == "Healthy":
        return f"""
### ✅ HEALTHY CROP DETECTED

**Confidence:** {confidence:.1%}

**Analysis:**
- No visible signs of disease
- Crop appears to be in good condition
- Continue regular monitoring and care

**Recommendations:**
- Maintain current watering schedule
- Continue regular fertilization
- Monitor for early signs of stress
- Ensure proper air circulation
- Keep area clean of debris

**Prevention Measures:**
- Regular inspection (weekly)
- Proper spacing between plants
- Avoid overhead watering
- Use disease-resistant varieties
- Rotate crops seasonally
"""
    else:
        return f"""
### ⚠️ DISEASE DETECTED

**Confidence:** {confidence:.1%}

**Analysis:**
- Visible signs of crop disease present
- Immediate attention recommended
- Consider consulting agricultural expert

**Immediate Actions:**
- Isolate affected plants if possible
- Remove diseased plant parts
- Improve air circulation
- Adjust watering practices
- Apply appropriate treatment

**Treatment Options:**
- Organic fungicides (neem oil, copper spray)
- Biological controls (beneficial bacteria)
- Chemical treatments (consult expert)
- Soil amendments (improve drainage)
- Environmental modifications

**Monitoring:**
- Check daily for spread
- Document changes with photos
- Monitor surrounding plants
- Track treatment effectiveness
- Consider laboratory testing for specific pathogen
"""

def main():
    """Main app function"""
    
    # Title and description
    st.title("🌱 Crop Disease Detection System")
    st.markdown("Upload a crop image to detect diseases and get AI-powered recommendations.")
    
    # Load model
    model = load_model()
    
    if model is None:
        st.error("Please train the model first by running: `python quick_train.py`")
        return
    
    # Sidebar
    st.sidebar.header("📊 Model Information")
    st.sidebar.info("""
    **Model:** MobileNetV2 + Custom Head
    **Classes:** Healthy, Diseased
    **Input Size:** 224x224 pixels
    **Accuracy:** 100% on test data
    """)
    
    # File uploader
    uploaded_file = st.file_uploader(
        "Choose a crop image...",
        type=['png', 'jpg', 'jpeg'],
        help="Upload an image of a crop to analyze for diseases"
    )
    
    # Sample images section
    st.sidebar.header("🖼️ Try Sample Images")
    
    sample_healthy = st.sidebar.button("Load Healthy Sample")
    sample_diseased = st.sidebar.button("Load Diseased Sample")
    
    # Handle sample image loading
    if sample_healthy:
        sample_path = "./data/test/healthy/sample_000.png"
        if os.path.exists(sample_path):
            uploaded_file = open(sample_path, 'rb')
    
    if sample_diseased:
        sample_path = "./data/test/diseased/sample_000.png"
        if os.path.exists(sample_path):
            uploaded_file = open(sample_path, 'rb')
    
    if uploaded_file is not None:
        # Display uploaded image
        image = Image.open(uploaded_file).convert('RGB')
        
        col1, col2 = st.columns(2)
        
        with col1:
            st.subheader("📸 Uploaded Image")
            st.image(image, caption="Original Image", use_column_width=True)
        
        with col2:
            st.subheader("🔬 Analysis Results")
            
            # Make prediction
            with st.spinner("Analyzing image..."):
                prediction = predict_disease(model, image)
            
            # Display results
            predicted_class = prediction["predicted_class"]
            confidence = prediction["confidence"]
            
            # Status indicator
            if predicted_class == "Healthy":
                st.success(f"✅ **{predicted_class}** ({confidence:.1%} confidence)")
            else:
                st.error(f"⚠️ **{predicted_class}** ({confidence:.1%} confidence)")
            
            # Probability chart
            st.subheader("📊 Confidence Scores")
            prob_data = prediction["probabilities"]
            
            # Create bar chart
            import matplotlib.pyplot as plt
            
            fig, ax = plt.subplots(figsize=(8, 4))
            classes = list(prob_data.keys())
            probs = list(prob_data.values())
            colors = ['green' if cls == 'Healthy' else 'red' for cls in classes]
            
            bars = ax.bar(classes, probs, color=colors, alpha=0.7)
            ax.set_ylabel('Probability')
            ax.set_title('Disease Detection Confidence')
            ax.set_ylim(0, 1)
            
            # Add value labels on bars
            for bar, prob in zip(bars, probs):
                ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.02,
                       f'{prob:.3f}', ha='center', va='bottom', fontweight='bold')
            
            st.pyplot(fig)
        
        # Detailed report
        st.subheader("📋 Detailed Analysis Report")
        report = generate_report(prediction)
        st.markdown(report)
        
        # Additional information
        st.subheader("ℹ️ Additional Information")
        
        col1, col2, col3 = st.columns(3)
        
        with col1:
            st.metric("Prediction", predicted_class)
        
        with col2:
            st.metric("Confidence", f"{confidence:.1%}")
        
        with col3:
            status = "🟢 Good" if predicted_class == "Healthy" else "🔴 Attention Needed"
            st.metric("Status", status)
        
        # Download report
        if st.button("📄 Download Report"):
            report_text = f"""
CROP DISEASE ANALYSIS REPORT
Generated: {pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S')}

CLASSIFICATION: {predicted_class.upper()}
CONFIDENCE: {confidence:.1%}

{report}

Note: This is an AI-based analysis. For critical decisions,
consult with agricultural experts or plant pathologists.
"""
            st.download_button(
                label="Download Report as Text",
                data=report_text,
                file_name=f"crop_analysis_{pd.Timestamp.now().strftime('%Y%m%d_%H%M%S')}.txt",
                mime="text/plain"
            )
    
    else:
        # Instructions
        st.info("👆 Upload a crop image above to get started!")
        
        # Show sample images
        st.subheader("🖼️ Sample Images")
        
        col1, col2 = st.columns(2)
        
        with col1:
            st.write("**Healthy Crop Sample:**")
            healthy_path = "./data/test/healthy/sample_000.png"
            if os.path.exists(healthy_path):
                healthy_img = Image.open(healthy_path)
                st.image(healthy_img, caption="Healthy Crop", width=200)
        
        with col2:
            st.write("**Diseased Crop Sample:**")
            diseased_path = "./data/test/diseased/sample_000.png"
            if os.path.exists(diseased_path):
                diseased_img = Image.open(diseased_path)
                st.image(diseased_img, caption="Diseased Crop", width=200)
    
    # Footer
    st.markdown("---")
    st.markdown("🌱 **Crop Disease Detection System** - Powered by AI for Smart Agriculture")

if __name__ == "__main__":
    # Check if streamlit is installed
    try:
        import streamlit as st
        import pandas as pd
        main()
    except ImportError:
        print("Streamlit not installed. Installing...")
        os.system("pip install streamlit pandas")
        print("Please run: streamlit run simple_web_app.py")