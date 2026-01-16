@echo off
echo 🚀 Quick Deploy to Vercel
echo =========================

echo Installing Vercel CLI...
call npm install -g vercel

echo.
echo 📋 IMPORTANT: Before deploying, make sure you have:
echo 1. MongoDB Atlas database set up
echo 2. Environment variables ready
echo.

echo 🔧 Deploying Backend first...
cd backend
echo.
echo ⚠️  After backend deploys, copy the URL and update frontend .env.production
pause

call vercel --prod
echo.
echo ✅ Backend deployed! Copy the URL above.
echo.

echo 🎨 Now deploying Frontend...
cd ../frontend
echo.
echo ⚠️  Make sure to update VITE_API_URL in .env.production with your backend URL
pause

call vercel --prod
echo.

cd ..
echo.
echo ✅ Deployment Complete!
echo.
echo 📝 Next Steps:
echo 1. Set environment variables in Vercel dashboard
echo 2. Test your deployed application
echo 3. Set up custom domain (optional)
echo.
echo 🔗 Vercel Dashboard: https://vercel.com/dashboard
echo.
pause