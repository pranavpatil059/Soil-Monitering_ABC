@echo off
echo 🚀 Deploying Soil Monitoring System to Vercel...
echo ================================================

echo 📦 Installing Vercel CLI (if not installed)...
call npm install -g vercel

echo 🔧 Setting up environment variables...
echo Please make sure to set these environment variables in Vercel dashboard:
echo.
echo Backend Environment Variables:
echo - NODE_ENV=production
echo - MONGODB_URI=your-mongodb-connection-string
echo - JWT_SECRET=your-jwt-secret
echo - FRONTEND_URL=https://your-frontend-url.vercel.app
echo.
echo Frontend Environment Variables:
echo - VITE_API_URL=https://your-backend-url.vercel.app/api
echo - VITE_SOCKET_URL=https://your-backend-url.vercel.app
echo.

echo 🚀 Deploying with lowercase project name: krishihub-soil-monitoring
echo.

echo 📁 Current directory: %CD%
cd /d "%~dp0"
echo 📁 Script directory: %CD%

echo 🚀 Deploying entire project to Vercel...
call vercel --prod --name krishihub-soil-monitoring

echo.
echo ✅ Deployment Complete!
echo.
echo 📝 Next Steps:
echo 1. Update environment variables in Vercel dashboard
echo 2. Set up MongoDB Atlas database
echo 3. Configure domain names (optional)
echo 4. Test the deployed application
echo.
echo 🔗 Useful Links:
echo - Vercel Dashboard: https://vercel.com/dashboard
echo - MongoDB Atlas: https://cloud.mongodb.com
echo.
pause