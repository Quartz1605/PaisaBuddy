# PaisaBuddy 💰

A comprehensive financial literacy and portfolio management platform designed to educate users about personal finance while providing real-time market insights and interactive learning experiences.

## 🌟 Features

### Financial Education
- **Interactive Quizzes**: Category-based financial literacy quizzes
- **Learning Modules**: Structured content for different financial topics
- **Fraud Detection Quiz**: Educational content to identify and prevent financial fraud
- **AI-Powered Insights**: Get personalized financial advice and market analysis

### Portfolio Management
- **Virtual Trading**: Practice stock trading with virtual money
- **Real-time Market Data**: Live stock prices and market information via Yahoo Finance API
- **Portfolio Analytics**: Track performance, positions, and transaction history
- **Investment Insights**: AI-driven recommendations and market analysis

### Budget Management
- **Expense Tracking**: Categorized transaction management
- **Budget Analytics**: Visual breakdowns and spending summaries
- **Goal Setting**: Set and track financial goals with progress monitoring
- **Income Management**: Track and manage multiple income sources

### Community Features
- **Discussion Forums**: Connect with other users, share experiences
- **Leaderboard**: Compete with others in quizzes and financial challenges
- **News Feed**: Stay updated with latest financial news and market trends

### Smart Features
- **AI Chatbot**: Get instant answers to financial questions
- **Dark Mode**: Modern, eye-friendly interface
- **Responsive Design**: Works seamlessly across all devices
- **Real-time Updates**: Live data synchronization

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 (React 19)
- **Styling**: Tailwind CSS 4, Radix UI components
- **Animation**: Framer Motion, GSAP
- **State Management**: React hooks
- **HTTP Client**: Axios
- **UI Components**: Custom components with Radix UI primitives

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcrypt password hashing
- **Market Data**: Yahoo Finance API integration
- **File Upload**: Multer middleware
- **CORS**: Cross-origin resource sharing enabled

### Development Tools
- **Package Manager**: npm
- **Development Server**: Nodemon (backend), Turbopack (frontend)
- **Code Quality**: ESLint
- **Version Control**: Git

## 📋 Prerequisites

Before running this project, make sure you have the following installed:
- Node.js (v18 or higher)
- npm or yarn package manager
- MongoDB (local installation or MongoDB Atlas)
- Git

## 🚀 Installation and Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/paisabuddy.git
cd paisabuddy
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/paisabuddy
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd ../Frontend
npm install
```

Create a `.env.local` file in the Frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🏃‍♂️ Running the Project

### Development Mode

1. **Start the Backend Server**:
```bash
cd backend
npm run dev
```
The backend will be running on `http://localhost:5000`

2. **Start the Frontend Server** (in a new terminal):
```bash
cd Frontend
npm run dev
```
The frontend will be running on `http://localhost:3000`

### Production Build

1. **Build the Frontend**:
```bash
cd Frontend
npm run build
npm start
```

2. **Run Backend in Production**:
```bash
cd backend
NODE_ENV=production node index.js
```

## 🚀 Deployment

### Frontend Deployment (Vercel - Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Backend Deployment Options

#### Option 1: Railway/Render
1. Connect your GitHub repository
2. Set environment variables
3. Deploy with automatic builds

#### Option 2: Docker (Optional)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["node", "index.js"]
```

#### Option 3: Traditional VPS
1. Clone repository on server
2. Install Node.js and MongoDB
3. Set up environment variables
4. Use PM2 for process management:
```bash
npm install -g pm2
pm2 start index.js --name "paisabuddy-backend"
```

### Database Setup
- **Development**: Local MongoDB installation
- **Production**: MongoDB Atlas (recommended) or self-hosted MongoDB

## 🌍 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/paisabuddy
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📁 Project Structure

```
paisabuddy/
├── backend/                 # Express.js API server
│   ├── auth/               # Authentication logic
│   ├── budget/             # Budget management
│   ├── chatbot/            # AI chatbot functionality
│   ├── forum/              # Community forum
│   ├── goals/              # Financial goals
│   ├── leaderboard/        # User rankings
│   ├── market/             # Market data APIs
│   ├── middlewares/        # Custom middleware
│   ├── portfolio/          # Investment portfolio
│   ├── quiz/               # Quiz system
│   └── index.js            # Server entry point
├── Frontend/               # Next.js client application
│   ├── app/                # App router pages
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions and configs
│   └── package.json
└── README.md               # Project documentation
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the documentation in `/backend/README.md` and `/Frontend/README.md`
2. Search existing [issues](https://github.com/yourusername/paisabuddy/issues)
3. Create a new issue with detailed description

## 🙏 Acknowledgments

- Yahoo Finance API for market data
- Radix UI for accessible component primitives
- MongoDB for flexible data storage
- Next.js team for the amazing framework

---

<h3>Deployed URL link : <a>https://paisabuddy-gods-plan.vercel.app</a></h3>

Made with ❤️ for financial literacy and education
