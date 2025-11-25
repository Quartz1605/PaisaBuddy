# PaisaBuddy Backend API 🚀

Express.js REST API server for the PaisaBuddy financial literacy and portfolio management platform.

## 🌟 Features

### Core Functionality
- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Budget Management**: Complete CRUD operations for expense tracking
- **Portfolio Management**: Virtual trading with real-time market data
- **Quiz System**: Interactive financial literacy quizzes
- **Goal Setting**: Financial goal tracking and progress monitoring
- **AI Chatbot**: Intelligent financial assistance
- **Community Forum**: Discussion platform for users
- **Leaderboard**: User rankings and achievements
- **Market Data**: Real-time stock prices via Yahoo Finance API

### Technical Features
- **RESTful API**: Clean, structured endpoints
- **Database Integration**: MongoDB with Mongoose ODM
- **Authentication Middleware**: Protected routes with JWT verification
- **CORS Support**: Cross-origin requests enabled
- **File Upload**: Multer middleware for handling files
- **Error Handling**: Comprehensive error management
- **Environment Configuration**: Dotenv for configuration management

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **Password Security**: bcrypt for hashing
- **Market Data**: Yahoo Finance API
- **File Handling**: Multer
- **Development**: Nodemon for auto-restart

## 📁 Project Structure

```
backend/
├── auth/                    # User authentication module
│   ├── UserController.js   # Authentication controllers
│   ├── UserModel.js        # User schema and model
│   └── UserRoutes.js       # Auth-related routes
├── budget/                  # Budget management module
│   ├── BudgetController.js # Budget operations controllers
│   ├── BudgetRoutes.js     # Budget-related routes
│   └── TransactionModel.js # Transaction schema
├── chatbot/                 # AI chatbot module
│   ├── ChatController.js   # Chatbot logic controllers
│   ├── ChatModel.js        # Chat schema
│   └── ChatRoutes.js       # Chat routes
├── forum/                   # Community forum module
│   ├── ForumController.js  # Forum operations
│   ├── ForumRoutes.js      # Forum routes
│   ├── ForumPostModel.js   # Post schema
│   ├── ForumCommentModel.js# Comment schema
│   ├── ForumCategoryModel.js# Category schema
│   └── seedCategories.js   # Database seeding
├── goals/                   # Financial goals module
│   ├── GoalController.js   # Goal management
│   ├── GoalModel.js        # Goal schema
│   └── GoalRoutes.js       # Goal routes
├── leaderboard/            # User rankings module
│   ├── leadController.js   # Leaderboard logic
│   ├── leadModel.js        # Ranking schema
│   └── leadRoutes.js       # Leaderboard routes
├── market/                 # Market data module
│   ├── MarketRoutes.js     # Market endpoints
│   └── priceService.js     # Yahoo Finance integration
├── middlewares/            # Custom middleware
│   └── authMiddleware.js   # JWT authentication middleware
├── portfolio/              # Portfolio management module
│   ├── PortfolioController.js      # Trading operations
│   ├── PortfolioRoutes.js         # Portfolio routes
│   ├── PortfolioPositionModel.js  # Position schema
│   └── PortfolioTransactionModel.js# Transaction schema
├── quiz/                   # Quiz system module
│   ├── QuizController.js   # Quiz logic
│   ├── QuizModel.js        # Question schema
│   └── QuizRoutes.js       # Quiz routes
├── .env                    # Environment variables
├── package.json           # Dependencies and scripts
└── index.js               # Server entry point
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file in the root directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/paisabuddy
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
```

### 3. Start Development Server
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## 🔗 API Endpoints

### Authentication Routes (`/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signup` | Register a new user | No |
| POST | `/auth/login` | User login | No |
| POST | `/auth/set-income` | Set user's total income | Yes |
| GET | `/auth/income` | Get user's total income | Yes |

### Budget Management (`/budget`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/budget/transactions` | Add new transaction | Yes |
| GET | `/budget/transactions` | Get all user transactions | Yes |
| GET | `/budget/transactions/:id` | Get specific transaction | Yes |
| PUT | `/budget/transactions/:id` | Update transaction | Yes |
| DELETE | `/budget/transactions/:id` | Delete transaction | Yes |
| GET | `/budget/summary` | Get budget summary | Yes |
| GET | `/budget/breakdown` | Get category breakdown | Yes |
| GET | `/budget/recent` | Get recent transactions | Yes |
| GET | `/budget/overview` | Get expenses and balance | Yes |

### Portfolio Management (`/portfolio`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/portfolio/trade` | Place a trade | Yes |
| GET | `/portfolio/positions` | Get user positions | Yes |
| GET | `/portfolio/summary` | Get portfolio summary | Yes |
| GET | `/portfolio/transactions` | Get trading history | Yes |

### Quiz System (`/quiz`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/quiz/questions` | Get all questions | No |
| GET | `/quiz/questions/random` | Get random questions | No |
| GET | `/quiz/quick-quiz` | Get 5 random questions | No |
| GET | `/quiz/category/:category` | Get category questions | No |
| GET | `/quiz/questions/:id` | Get question by ID | No |
| POST | `/quiz/questions` | Create new question | No |
| PUT | `/quiz/questions/:id` | Update question | No |
| DELETE | `/quiz/questions/:id` | Delete question | No |
| POST | `/quiz/submit` | Submit quiz answers | No |

### Goal Management (`/goals`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/goals/goals` | Create new goal | Yes |
| GET | `/goals/goals` | Get user goals | Yes |
| GET | `/goals/goals/:id` | Get specific goal | Yes |
| PUT | `/goals/goals/:id` | Update goal | Yes |
| DELETE | `/goals/goals/:id` | Delete goal | Yes |
| POST | `/goals/goals/:id/add-money` | Add money to goal | Yes |
| GET | `/goals/progress` | Get goal progress | Yes |
| GET | `/goals/goals/status/:status` | Get goals by status | Yes |

### Market Data (`/market`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/market/*` | Market data endpoints | Varies |

### Chatbot (`/chat`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/chat/*` | Chat endpoints | Yes |

### Forum (`/forum`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET/POST | `/forum/*` | Forum operations | Varies |

### Leaderboard (`/leaderboard`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/leaderboard/*` | Leaderboard data | No |

## 🔒 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Protected Routes
Most routes require authentication. The `authMiddleware` validates the JWT token and adds the user information to the request object.

## 📝 Request/Response Examples

### User Registration
```javascript
// POST /auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}

// Response
{
  "success": true,
  "message": "User created successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Add Transaction
```javascript
// POST /budget/transactions
{
  "amount": 50.00,
  "type": "expense",
  "category": "food",
  "description": "Lunch at restaurant",
  "date": "2024-01-20"
}

// Response
{
  "success": true,
  "message": "Transaction added successfully",
  "transaction": {
    "id": "transaction_id",
    "amount": 50.00,
    "type": "expense",
    "category": "food",
    "description": "Lunch at restaurant",
    "date": "2024-01-20T00:00:00.000Z",
    "userId": "user_id"
  }
}
```

### Place Trade
```javascript
// POST /portfolio/trade
{
  "symbol": "AAPL",
  "quantity": 10,
  "type": "buy",
  "price": 150.00
}

// Response
{
  "success": true,
  "message": "Trade executed successfully",
  "transaction": {
    "id": "trade_id",
    "symbol": "AAPL",
    "quantity": 10,
    "type": "buy",
    "price": 150.00,
    "total": 1500.00,
    "timestamp": "2024-01-20T10:30:00.000Z"
  }
}
```

## 🗄️ Database Schema

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  totalIncome: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Schema
```javascript
{
  userId: ObjectId (ref: User),
  amount: Number (required),
  type: String (enum: ['income', 'expense']),
  category: String (required),
  description: String,
  date: Date (required),
  createdAt: Date,
  updatedAt: Date
}
```

### Goal Schema
```javascript
{
  userId: ObjectId (ref: User),
  title: String (required),
  targetAmount: Number (required),
  currentAmount: Number (default: 0),
  deadline: Date,
  status: String (enum: ['active', 'completed', 'paused']),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Development

### Available Scripts
```bash
npm run dev      # Start development server with nodemon
npm start        # Start production server
```

### Adding New Routes
1. Create controller functions in appropriate module
2. Define routes in the module's Routes file
3. Add route middleware in `index.js`
4. Update this documentation

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGO_URI` | MongoDB connection string | required |
| `JWT_SECRET` | JWT signing secret | required |
| `NODE_ENV` | Environment mode | development |

## 🚀 Deployment

### Production Setup
1. Set `NODE_ENV=production`
2. Use a process manager like PM2
3. Set up reverse proxy with Nginx
4. Use MongoDB Atlas for database
5. Configure proper logging

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "index.js"]
```

## 🐛 Error Handling

The API returns consistent error responses:
```javascript
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information (dev only)"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## 🔍 Testing

### Manual Testing
Use tools like Postman or Thunder Client to test endpoints.

### API Testing Collection
Import the provided Postman collection for comprehensive endpoint testing.

## 📊 Monitoring

### Health Check
```
GET /
Response: "Welcome to the backend."
```

### Logging
- Development: Console logging
- Production: File-based logging (recommended)

## 🤝 Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include input validation
4. Update documentation
5. Test all endpoints

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Documentation](https://jwt.io/)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/)

---

For frontend integration, see `/Frontend/README.md`
