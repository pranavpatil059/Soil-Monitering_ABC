# KrishiHub20 Mobile App Setup Guide

## Prerequisites
1. **Node.js** (already installed)
2. **Android Studio** - Download from https://developer.android.com/studio
3. **Java JDK 11 or higher**

## Step 1: Install Capacitor Dependencies
```bash
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/splash-screen
```

## Step 2: Initialize Capacitor
```bash
npx cap init KrishiHub20 com.krishihub20.app
```

## Step 3: Build the Web App
```bash
npm run build
```

## Step 4: Add Android Platform
```bash
npx cap add android
```

## Step 5: Copy Web Assets to Android
```bash
npx cap copy android
```

## Step 6: Open in Android Studio
```bash
npx cap open android
```

## Step 7: Build APK in Android Studio
1. In Android Studio, go to **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Wait for build to complete
3. APK will be generated in: `android/app/build/outputs/apk/debug/app-debug.apk`

## Alternative: Build APK via Command Line
```bash
cd android
./gradlew assembleDebug
```

## App Features in Mobile Version:
- ✅ Full KrishiHub20 functionality
- ✅ AI Chatbot (Sarthi)
- ✅ Crop Health Analysis
- ✅ Weather Information
- ✅ Price Estimation
- ✅ Transportation Hub
- ✅ Government Schemes
- ✅ Multi-language Support
- ✅ Offline capability (cached data)
- ✅ Native mobile UI optimizations

## App Details:
- **App Name**: KrishiHub20
- **Package ID**: com.krishihub20.app
- **Version**: 1.0.0
- **Target**: Android 7.0+ (API 24+)
- **Size**: ~15-20 MB

## Publishing to Play Store (Optional):
1. Create signed APK in Android Studio
2. Create Google Play Console account
3. Upload APK with app details
4. Submit for review

## Troubleshooting:
- If build fails, ensure Android SDK is properly installed
- Make sure JAVA_HOME environment variable is set
- Run `npx cap doctor` to check setup