# KrishiHub20 App Resources

## App Icon Requirements
Create these icon sizes and place in `android/app/src/main/res/`:

### Launcher Icons (place in respective drawable folders):
- `drawable-mdpi/ic_launcher.png` - 48x48px
- `drawable-hdpi/ic_launcher.png` - 72x72px  
- `drawable-xhdpi/ic_launcher.png` - 96x96px
- `drawable-xxhdpi/ic_launcher.png` - 144x144px
- `drawable-xxxhdpi/ic_launcher.png` - 192x192px

### Adaptive Icons (Android 8.0+):
- `mipmap-mdpi/ic_launcher.png` - 48x48px
- `mipmap-hdpi/ic_launcher.png` - 72x72px
- `mipmap-xhdpi/ic_launcher.png` - 96x96px
- `mipmap-xxhdpi/ic_launcher.png` - 144x144px
- `mipmap-xxxhdpi/ic_launcher.png` - 192x192px

## Splash Screen
- Background color: #16a34a (Green)
- Logo: White KrishiHub20 logo centered
- Size: 512x512px logo on colored background

## App Manifest Updates
Update `android/app/src/main/AndroidManifest.xml`:

```xml
<application
    android:allowBackup="true"
    android:icon="@mipmap/ic_launcher"
    android:label="KrishiHub20"
    android:roundIcon="@mipmap/ic_launcher_round"
    android:theme="@style/AppTheme">
    
    <activity
        android:name=".MainActivity"
        android:exported="true"
        android:label="KrishiHub20"
        android:theme="@style/AppTheme.NoActionBarLaunch"
        android:launchMode="singleTask">
        
        <intent-filter android:autoVerify="true">
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent-filter>
    </activity>
</application>
```

## Permissions (add to AndroidManifest.xml):
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

## App Details for Play Store:
- **App Name**: KrishiHub20 - Smart Agriculture
- **Short Description**: AI-powered farming solutions for Indian farmers
- **Category**: Productivity / Agriculture
- **Content Rating**: Everyone
- **Target Audience**: Farmers, Agriculture professionals
- **Keywords**: agriculture, farming, AI, crop health, weather, prices