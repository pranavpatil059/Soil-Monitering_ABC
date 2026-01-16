# Vercel Deployment Guide

This guide will help you deploy the Soil Monitoring System to Vercel.

## Prerequisites

1. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
2. **MongoDB Atlas** - Set up a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
3. **Git Repository** - Push your code to GitHub/GitLab/Bitbucket

## Quick Deployment

### Option 1: Automated Script (Windows)
```bash
deploy-vercel.bat
```

### Option 2: Manual Deployment

#### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: Deploy Project (Integrated Frontend + Backend)
```bash
cd soil-monitoring-system
vercel --prod --name krishihub-soil-monitoring
```

**Important**: Use lowercase project name `krishihub-soil-monitoring` to avoid Vercel naming errors.

## Environment Variables Setup

### Set these in Vercel Dashboard → Project → Settings → Environment Variables:

#### Backend Environment Variables
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/soil-monitoring
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
FRONTEND_URL=https://krishihub-soil-monitoring.vercel.app
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

#### Frontend Environment Variables
```env
VITE_API_URL=/api
VITE_SOCKET_URL=
VITE_APP_NAME=KrishiHub Soil Monitoring
VITE_APP_VERSION=1.0.0
```

**Note**: Frontend uses relative API URLs (`/api`) since both frontend and backend are deployed together.

## MongoDB Atlas Setup

1. **Create Account** at [cloud.mongodb.com](https://cloud.mongodb.com)
2. **Create Cluster** (free tier available)
3. **Create Database User**:
   - Go to Database Access
   - Add new user with read/write permissions
4. **Whitelist IP Addresses**:
   - Go to Network Access
   - Add `0.0.0.0/0` (allow from anywhere) for Vercel
5. **Get Connection String**:
   - Go to Clusters → Connect → Connect your application
   - Copy the connection string
   - Replace `<password>` with your database user password

## Project Structure for Vercel

```
soil-monitoring-system/
├── frontend/              # React frontend
│   ├── dist/             # Built files (auto-generated)
│   ├── src/              # Source code
│   ├── package.json
│   └── .env.production   # Production environment variables
├── backend/              # Node.js backend
│   ├── routes/           # API routes
│   ├── models/           # Database models
│   ├── server.js         # Entry point
│   ├── package.json
│   └── .env.example      # Environment variables template
└── vercel.json           # Vercel configuration
```

## Deployment URLs

After deployment, you'll get a URL like:
- **Application**: `https://krishihub-soil-monitoring.vercel.app`
- **API**: `https://krishihub-soil-monitoring.vercel.app/api`

## Features Included

✅ **Soil Monitoring Dashboard** - Real-time sensor data visualization
✅ **User Authentication** - Login/Register system
✅ **Feedback System** - User feedback submission
✅ **Admin Feedback Dashboard** - Manage user feedback
✅ **Responsive Design** - Works on mobile and desktop

## Troubleshooting

### Common Issues

#### 1. Project Name Error
```
Error: Project names must be lowercase
```
**Solution**: Use `--name krishihub-soil-monitoring` flag

#### 2. Build Failures
- Check Node.js version compatibility (use Node 18+)
- Ensure all dependencies are in `package.json`
- Check build logs in Vercel dashboard

#### 3. Environment Variables Not Working
- Ensure variables are set in Vercel dashboard
- Restart deployment after adding variables
- Check variable names (case-sensitive)

#### 4. Database Connection Issues
- Verify MongoDB connection string
- Check IP whitelist in MongoDB Atlas (use `0.0.0.0/0`)
- Ensure database user has correct permissions

#### 5. API Routes Not Working
- Verify `vercel.json` routing configuration
- Check function timeout limits
- Review server logs in Vercel dashboard

### Debug Commands

```bash
# Check deployment status
vercel ls

# View deployment logs
vercel logs [deployment-url]

# Test local build
vercel dev

# Remove deployment
vercel rm [project-name]
```

## Testing the Deployment

1. **Visit the deployed URL**
2. **Register a new account**
3. **Login and test features**:
   - Soil monitoring dashboard
   - Submit feedback
   - View feedback (admin users)

## Security Considerations

1. **Environment Variables**
   - Never commit `.env` files to git
   - Use strong JWT secrets (32+ characters)
   - Rotate secrets regularly

2. **Database Security**
   - Use strong database passwords
   - Enable MongoDB authentication
   - Regular backup scheduling

3. **API Security**
   - Rate limiting enabled
   - Input validation implemented
   - HTTPS only (automatic with Vercel)

## Cost Optimization

### Vercel Pricing
- **Hobby Plan**: Free for personal projects
- **Pro Plan**: $20/month for commercial use

### MongoDB Atlas Pricing
- **Free Tier**: 512MB storage (sufficient for testing)
- **Shared Clusters**: Starting at $9/month

## Support

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **MongoDB Atlas Docs**: [docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)

---

## Quick Reference Commands

```bash
# Deploy to production
vercel --prod --name krishihub-soil-monitoring

# Check deployments
vercel ls

# View logs
vercel logs

# Set environment variable
vercel env add [name]

# Download environment variables
vercel env pull
```