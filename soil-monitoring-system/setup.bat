@echo off
echo 🌱 Setting up Soil Monitoring System...
echo ======================================

echo 📁 Creating project structure...
mkdir frontend\src\components 2>nul
mkdir frontend\src\pages 2>nul
mkdir frontend\src\contexts 2>nul
mkdir frontend\src\hooks 2>nul
mkdir frontend\src\utils 2>nul
mkdir frontend\src\types 2>nul
mkdir backend\routes 2>nul
mkdir backend\models 2>nul
mkdir backend\middleware 2>nul
mkdir backend\controllers 2>nul
mkdir backend\utils 2>nul
mkdir backend\scripts 2>nul
mkdir backend\tests 2>nul
mkdir iot\arduino 2>nul
mkdir iot\sensors 2>nul
mkdir iot\mqtt 2>nul
mkdir docs\api 2>nul
mkdir docs\deployment 2>nul
mkdir docs\user-guide 2>nul
mkdir logs 2>nul

echo ⚛️  Setting up Frontend...
cd frontend

echo 📦 Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

echo 📄 Creating frontend configuration files...

echo import { defineConfig } from 'vite' > vite.config.ts
echo import react from '@vitejs/plugin-react' >> vite.config.ts
echo import path from 'path' >> vite.config.ts
echo. >> vite.config.ts
echo export default defineConfig({ >> vite.config.ts
echo   plugins: [react()], >> vite.config.ts
echo   resolve: { >> vite.config.ts
echo     alias: { >> vite.config.ts
echo       "@": path.resolve(__dirname, "./src"), >> vite.config.ts
echo     }, >> vite.config.ts
echo   }, >> vite.config.ts
echo   server: { >> vite.config.ts
echo     port: 5173, >> vite.config.ts
echo     host: true >> vite.config.ts
echo   }, >> vite.config.ts
echo   build: { >> vite.config.ts
echo     outDir: 'dist', >> vite.config.ts
echo     sourcemap: true >> vite.config.ts
echo   } >> vite.config.ts
echo }) >> vite.config.ts

echo VITE_API_URL=http://localhost:5000/api > .env
echo VITE_SOCKET_URL=http://localhost:5000 >> .env
echo VITE_APP_NAME=Soil Monitoring System >> .env
echo VITE_APP_VERSION=1.0.0 >> .env

copy .env .env.example

cd ..

echo 🚀 Setting up Backend...
cd backend

echo 📦 Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

echo 📄 Creating backend configuration files...
copy .env.example .env

cd ..

echo ✅ Setup completed successfully!
echo.
echo 🚀 Next steps:
echo 1. Update .env files in both frontend and backend directories
echo 2. Start MongoDB service
echo 3. Run 'cd backend && npm run dev' in one terminal
echo 4. Run 'cd frontend && npm run dev' in another terminal
echo 5. Visit http://localhost:5173 to access the application
echo.
echo 📚 Check README.md for detailed documentation
echo 🔧 IoT setup instructions are in iot/arduino/ directory
echo.
echo Happy farming! 🌱
pause