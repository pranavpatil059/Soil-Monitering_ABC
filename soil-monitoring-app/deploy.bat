@echo off
echo 🌱 Deploying Soil Monitoring App to Vercel...
echo ============================================

echo 📦 Installing Vercel CLI...
npm install -g vercel

echo 🚀 Deploying to Vercel...
vercel --prod --name soil-monitoring-app

echo ✅ Deployment Complete!
echo.
echo 📝 Next Steps:
echo 1. Set MONGODB_URI in Vercel dashboard environment variables
echo 2. Visit your deployed app URL
echo 3. Monitor soil data in real-time
echo.
echo 🔗 Vercel Dashboard: https://vercel.com/dashboard
echo.
pause