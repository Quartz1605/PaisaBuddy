# PaisaBuddy Frontend 🎨

Modern, responsive React application built with Next.js 15 for the PaisaBuddy financial literacy and portfolio management platform.

## 🌟 Features

### User Interface
- **Modern Design**: Clean, intuitive interface with Tailwind CSS
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: Framer Motion and GSAP animations
- **Interactive Components**: Radix UI primitives for accessibility

### Core Pages & Functionality
- **Dashboard**: Overview of financial health and quick actions
- **Budget Management**: Expense tracking with visual analytics
- **Portfolio Trading**: Virtual stock trading interface
- **Learning Hub**: Interactive educational content
- **Quiz System**: Gamified financial literacy testing
- **Fraud Detection**: Educational content about financial security
- **AI Insights**: Intelligent financial advice and analysis
- **News Feed**: Latest financial news and market updates
- **Community**: User discussions and forums

### Technical Features
- **Server-Side Rendering**: Next.js App Router for optimal performance
- **Type Safety**: Full TypeScript support
- **State Management**: Custom hooks and Context API
- **API Integration**: Axios-based HTTP client
- **Form Handling**: React Hook Form integration
- **Charts & Analytics**: Recharts for data visualization
- **Toast Notifications**: Sonner for user feedback
- **Authentication**: JWT-based auth with protected routes

## 🛠️ Tech Stack

### Core Framework
- **Next.js 15**: React framework with App Router
- **React 19**: Latest React with concurrent features
- **TypeScript**: Type-safe development

### Styling & UI
- **Tailwind CSS 4**: Utility-first styling
- **Radix UI**: Accessible component primitives
- **Lucide React**: Beautiful icon library
- **Class Variance Authority**: Component variant management
- **Tailwind Merge**: Efficient class merging

### Animation & Interaction
- **Framer Motion**: Modern motion library
- **GSAP**: Professional animation toolkit
- **Custom Animations**: Tailored interactive experiences

### Data & State
- **Axios**: HTTP client for API requests
- **Custom Hooks**: Reusable state logic
- **React Context**: Global state management

### Development Tools
- **ESLint**: Code linting and formatting
- **PostCSS**: CSS processing
- **Turbopack**: Fast build tool (development)

## 📁 Project Structure

```
Frontend/
├── app/                     # Next.js App Router pages
│   ├── ai-insights/        # AI-powered financial insights
│   ├── budget/             # Budget management interface
│   ├── fraud-quiz/         # Fraud detection education
│   ├── learn/              # Learning modules
│   │   └── [module]/       # Dynamic learning routes
│   ├── login/              # User authentication
│   ├── news/               # Financial news feed
│   ├── portfolio/          # Portfolio management
│   ├── quiz/               # Quiz system
│   │   └── [module]/       # Dynamic quiz routes
│   ├── signup/             # User registration
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout component
│   └── page.tsx            # Home page
├── components/             # Reusable UI components
│   ├── ui/                 # Base UI components (buttons, inputs, etc.)
│   ├── animations/         # Animation components
│   └── [feature]/          # Feature-specific components
├── hooks/                  # Custom React hooks
│   ├── use-chat-session.ts # Chat functionality
│   ├── use-mobile.ts       # Mobile detection
│   ├── use-toast.ts        # Toast notifications
│   └── useAnimations.ts    # Animation utilities
├── lib/                    # Utility functions and configs
│   ├── animations/         # Animation configurations
│   ├── api.ts              # API client setup
│   ├── auth.ts             # Authentication utilities
│   ├── fraud-scenarios.ts  # Fraud education content
│   ├── learning-content.ts # Educational content
│   ├── stocks.ts           # Stock-related utilities
│   └── utils.ts            # General utilities
├── public/                 # Static assets
├── .env.local              # Environment variables
├── next.config.ts          # Next.js configuration
├── package.json            # Dependencies and scripts
├── tailwind.config.ts      # Tailwind configuration
└── tsconfig.json           # TypeScript configuration
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔗 Pages & Routes

### Public Routes
| Route | Description | Features |
|-------|-------------|----------|
| `/` | Home page | Landing page with features overview |
| `/login` | User login | JWT authentication |
| `/signup` | User registration | Account creation |
| `/learn` | Learning hub | Educational content browser |
| `/learn/[module]` | Learning module | Detailed learning content |
| `/quiz` | Quiz dashboard | Available quizzes overview |
| `/quiz/[module]` | Quiz module | Interactive quiz interface |
| `/fraud-quiz` | Fraud detection quiz | Security education |
| `/news` | Financial news | Market news and updates |

### Protected Routes (Require Authentication)
| Route | Description | Features |
|-------|-------------|----------|
| `/budget` | Budget management | Expense tracking, analytics |
| `/portfolio` | Portfolio dashboard | Trading, positions, performance |
| `/ai-insights` | AI financial advisor | Personalized recommendations |

### Dynamic Features
- **Responsive Navigation**: Mobile-friendly sidebar and menu
- **Theme Switching**: Light/dark mode toggle
- **Progress Tracking**: Learning and quiz progress
- **Real-time Updates**: Live data synchronization

## 🎨 UI Components

### Base Components (`/components/ui/`)
- **Button**: Multiple variants and sizes
- **Input**: Form inputs with validation states
- **Card**: Content containers
- **Dialog**: Modal dialogs
- **Toast**: Notification system
- **Tabs**: Tabbed interfaces
- **Progress**: Progress bars
- **Avatar**: User profile images
- **Dropdown**: Context menus
- **Tooltip**: Helpful tooltips

### Custom Components
- **Navigation**: Sidebar and mobile menu
- **Charts**: Financial data visualization
- **Forms**: Specialized form components
- **Animations**: Interactive motion components
- **Layout**: Page structure components

## 📊 Data Management

### API Integration
```typescript
// lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Request interceptor for auth tokens
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Custom Hooks Examples
```typescript
// hooks/use-chat-session.ts
export function useChatSession() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const sendMessage = useCallback(async (message: string) => {
    // Chat logic
  }, []);
  
  return { messages, isLoading, sendMessage };
}

// hooks/use-mobile.ts
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
    };
    // Implementation...
  }, []);
  
  return isMobile;
}
```

### State Management Patterns
- **Local State**: useState, useReducer for component state
- **Server State**: Custom hooks for API data
- **Global State**: Context API for app-wide state
- **Form State**: React Hook Form for complex forms

## 🎯 Key Features Implementation

### Authentication Flow
```typescript
// lib/auth.ts
export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    localStorage.setItem('token', response.data.token);
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  },
  
  getCurrentUser: async () => {
    return api.get('/auth/me');
  }
};
```

### Budget Management
- **Transaction Forms**: Add/edit expense entries
- **Category Breakdown**: Visual expense categorization
- **Analytics Dashboard**: Charts and insights
- **Budget Goals**: Progress tracking

### Portfolio Trading
- **Stock Search**: Real-time stock lookup
- **Trading Interface**: Buy/sell functionality
- **Portfolio Overview**: Holdings and performance
- **Transaction History**: Trade records

### Learning System
- **Module Navigation**: Structured learning paths
- **Progress Tracking**: User advancement
- **Interactive Content**: Rich media integration
- **Completion Certificates**: Achievement system

### Quiz System
- **Question Types**: Multiple choice, true/false
- **Category Filtering**: Subject-specific quizzes
- **Score Tracking**: Performance analytics
- **Leaderboards**: Social competition

## 🎨 Styling & Theming

### Tailwind Configuration
```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./components/**/*.{js,ts,jsx,tsx}", "./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Custom color palette
      },
      animation: {
        // Custom animations
      },
    },
  },
  plugins: [
    // Tailwind plugins
  ],
}
```

### Dark Mode Implementation
- **System Preference**: Respects OS theme
- **Manual Toggle**: User preference override
- **Persistent Storage**: Theme preference saved
- **Smooth Transitions**: Animated theme switching

### Responsive Design
- **Mobile First**: Progressive enhancement approach
- **Breakpoint Strategy**: sm, md, lg, xl, 2xl
- **Component Adaptability**: Mobile-optimized components
- **Touch-friendly**: Mobile interaction patterns

## 🔧 Development

### Available Scripts
```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "build:turbo": "next build --turbopack",
    "start": "next start",
    "lint": "eslint"
  }
}
```

### Code Quality
- **ESLint**: Configured for Next.js and TypeScript
- **TypeScript**: Strict type checking enabled
- **Component Standards**: Consistent component patterns
- **Performance**: Optimized for Core Web Vitals

### Adding New Features
1. **Create Page**: Add to `/app/` directory
2. **Build Components**: Develop reusable components
3. **Add Types**: Define TypeScript interfaces
4. **Style Components**: Apply Tailwind classes
5. **Test Integration**: Verify API connectivity

## 🚀 Deployment

### Vercel (Recommended)
1. **Connect Repository**: Link GitHub to Vercel
2. **Environment Variables**: Set in Vercel dashboard
3. **Auto Deployment**: Deploy on every push
4. **Domain Configuration**: Custom domain setup

### Build Optimization
```bash
# Production build
npm run build

# Build analysis
npm run build && npx @next/bundle-analyzer
```

### Environment Variables
```env
# Required for production
NEXT_PUBLIC_API_URL=https://your-api-domain.com
NEXT_PUBLIC_APP_URL=https://your-app-domain.com

# Optional
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id
```

## 📱 Progressive Web App

### PWA Features
- **Service Worker**: Offline functionality
- **App Manifest**: Installation prompts
- **Push Notifications**: User engagement
- **Caching Strategy**: Performance optimization

## 🔍 Performance Optimization

### Next.js Features
- **App Router**: Optimal routing performance
- **Image Optimization**: Automatic image optimization
- **Code Splitting**: Automatic bundle splitting
- **Server Components**: Reduced JavaScript bundle

### Custom Optimizations
- **Lazy Loading**: Component and route-based
- **Memoization**: React.memo for expensive components
- **Bundle Analysis**: Regular performance auditing
- **CDN Integration**: Static asset optimization

## 🧪 Testing

### Testing Strategy
```typescript
// Example test structure
describe('Budget Component', () => {
  it('renders transaction list', () => {
    // Test implementation
  });
  
  it('handles form submission', () => {
    // Test implementation
  });
});
```

### Recommended Tools
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing
- **Cypress**: End-to-end testing
- **Playwright**: Cross-browser testing

## 🤝 Contributing

### Development Workflow
1. **Fork Repository**: Create personal fork
2. **Feature Branch**: Create feature-specific branch
3. **Development**: Follow code standards
4. **Testing**: Verify functionality
5. **Pull Request**: Submit for review

### Code Standards
- **Component Structure**: Consistent file organization
- **TypeScript**: Proper type definitions
- **CSS**: Utility-first approach with Tailwind
- **Documentation**: Comment complex logic

## 📚 Additional Resources

### Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Framer Motion](https://framer.com/motion/)

### UI Libraries
- [Radix UI](https://radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)
- [Recharts](https://recharts.org/)

---

For backend API documentation, see `/backend/README.md`
