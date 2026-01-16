@echo off
echo ========================================
echo KrishiHub20 Mobile App Builder
echo ========================================
echo.

echo Step 1: Installing Capacitor dependencies...
call npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/splash-screen
echo.

echo Step 2: Building web application...
call npm run build
echo.

echo Step 3: Initializing Capacitor (if not done)...
call npx cap init KrishiHub20 com.krishihub20.app --web-dir=dist
echo.

echo Step 4: Adding Android platform...
call npx cap add android
echo.

echo Step 5: Copying web assets to Android...
call npx cap copy android
echo.

echo Step 6: Syncing Capacitor...
call npx cap sync android
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Install Android Studio if not installed
echo 2. Run: npx cap open android
echo 3. In Android Studio: Build ^> Build APK
echo 4. APK will be in: android/app/build/outputs/apk/debug/
echo.
echo Or run this to open Android Studio:
echo npx cap open android
echo.
pause