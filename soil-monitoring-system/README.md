# KrishiHub Soil Monitoring System 🌱

A comprehensive soil monitoring system with IoT integration, user feedback, and admin dashboard.

## 🚀 Features

- **Soil Monitoring Dashboard** - Real-time sensor data visualization
- **User Authentication** - Secure login/register system  
- **Feedback System** - User feedback submission with ratings
- **Admin Dashboard** - Manage user feedback and responses
- **Responsive Design** - Works on mobile and desktop
- **Real-time Updates** - Socket.io integration for live data

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Recharts for data visualization
- Socket.io client for real-time updates
- Lucide React for icons

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- Socket.io for real-time communication
- Express validation and rate limiting

## 📁 Project Structure

```
soil-monitoring-system/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   └── package.json
├── backend/                  # Node.js backend
│   ├── routes/              # API routes
│   ├── models/              # Database models
│   ├── middleware/          # Custom middleware
│   └── server.js            # Entry point
├── vercel.json              # Vercel deployment config
└── deploy-vercel.bat        # Deployment script
```

## 🚀 Quick Start

### Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd soil-monitoring-system
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
npm run dev
```

4. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Production Deployment

#### Option 1: Automated Script (Windows)
```bash
deploy-vercel.bat
```

#### Option 2: Manual Deployment
```bash
npm install -g vercel
cd soil-monitoring-system
vercel --prod --name krishihub-soil-monitoring
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## 🔧 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/soil-monitoring
JWT_SECRET=your-super-secret-jwt-key-here
FRONTEND_URL=https://your-frontend-url.vercel.app
NODE_ENV=production
```

### Frontend (.env.production)
```env
VITE_API_URL=/api
VITE_APP_NAME=KrishiHub Soil Monitoring
VITE_APP_VERSION=1.0.0
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Soil Data
- `GET /api/soil/data` - Get soil sensor data
- `POST /api/soil/data` - Add new sensor reading
- `GET /api/soil/statistics` - Get soil data statistics

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback` - Get user feedback (admin gets all)
- `PUT /api/feedback/:id/response` - Add admin response
- `PUT /api/feedback/:id/status` - Update feedback status

## 🎯 User Roles

### Farmer (Default)
- View soil monitoring dashboard
- Submit feedback and suggestions
- Manage personal account

### Admin
- All farmer permissions
- View feedback dashboard
- Respond to user feedback
- Manage feedback status and priority

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS protection
- Helmet security headers

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the [DEPLOYMENT.md](./DEPLOYMENT.md) guide
- Review the troubleshooting section

## 🎉 Acknowledgments

- Built for agricultural technology advancement
- Designed for Indian farmers and agricultural professionals
- Supports multiple languages (English, Hindi, Bengali)

---

**Made with ❤️ for sustainable agriculture**