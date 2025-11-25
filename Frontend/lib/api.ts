import axios from 'axios'
import { toast } from 'sonner'

// Create axios instance with base configuration
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Include cookies for JWT authentication
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      toast.error('Session expired. Please login again.')
      window.location.href = '/login'
      return Promise.reject(error)
    }
    
    if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.')
    }
    
    return Promise.reject(error)
  }
)

// Transaction interface matching backend response
export interface Transaction {
  _id: string
  userId: string
  type: 'income' | 'expense'
  amount: number
  category: string
  description: string
  date: string
  tags?: string[]
  isRecurring?: boolean
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  createdAt: string
  updatedAt: string
}

// Budget summary interface
export interface BudgetSummary {
  totalIncome: number
  totalExpenses: number
  netBalance: number
  period: {
    startDate: string
    endDate: string
  }
  status: 'surplus' | 'deficit'
}

// Budget overview interface
export interface BudgetOverview {
  totalExpenses: number
  netBalance: number
  totalIncome: number
  period: {
    startDate: string
    endDate: string
    periodName: string
  }
  status: 'surplus' | 'deficit'
  balanceStatus: 'Surplus' | 'Deficit'
}

// Category breakdown interface
export interface CategoryBreakdown {
  _id: string
  totalAmount: number
  transactionCount: number
  averageAmount: number
}

// Category mapping functions
export const CATEGORY_MAP = {
  // Frontend to Backend mapping
  'Food & Dining': 'food_dining',
  'Transportation': 'transportation',
  'Shopping': 'shopping',
  'Entertainment': 'entertainment',
  'Bills & Utilities': 'bills_utilities',
  'Healthcare': 'healthcare',
  'Education': 'education',
  'Travel': 'travel',
  'Other': 'other',
  // Income categories
  'Salary': 'salary',
  'Freelance': 'freelance',
  'Investment': 'investment',
  'Gift': 'gift'
}

// Reverse mapping (Backend to Frontend)
export const REVERSE_CATEGORY_MAP = {
  'food_dining': 'Food & Dining',
  'transportation': 'Transportation',
  'shopping': 'Shopping',
  'entertainment': 'Entertainment',
  'bills_utilities': 'Bills & Utilities',
  'healthcare': 'Healthcare',
  'education': 'Education',
  'travel': 'Travel',
  'other': 'Other',
  'salary': 'Salary',
  'freelance': 'Freelance',
  'investment': 'Investment',
  'gift': 'Gift'
}

// Helper functions for category mapping
export const mapCategoryToBackend = (frontendCategory: string): string => {
  return CATEGORY_MAP[frontendCategory as keyof typeof CATEGORY_MAP] || 'other'
}

export const mapCategoryToFrontend = (backendCategory: string): string => {
  return REVERSE_CATEGORY_MAP[backendCategory as keyof typeof REVERSE_CATEGORY_MAP] || 'Other'
}

// Helper function to transform transaction for frontend
export const transformTransactionForFrontend = (transaction: Transaction) => ({
  id: transaction._id,
  amount: transaction.amount,
  category: mapCategoryToFrontend(transaction.category),
  description: transaction.description,
  date: new Date(transaction.date).toISOString().split('T')[0],
  type: transaction.type,
  tags: transaction.tags,
  isRecurring: transaction.isRecurring,
  recurringFrequency: transaction.recurringFrequency
})

// Goal interface matching backend response
export interface Goal {
  _id: string
  userId: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: 'savings' | 'shopping' | 'travel' | 'education' | 'healthcare' | 'emergency' | 'investment' | 'other'
  description?: string
  status: 'active' | 'completed' | 'overdue' | 'paused'
  priority: 'low' | 'medium' | 'high'
  isRecurring?: boolean
  recurringAmount?: number
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  contributions: {
    amount: number
    date: string
    description?: string
  }[]
  progressPercentage: number
  daysRemaining: number
  computedStatus: string
  remainingAmount: number
  createdAt: string
  updatedAt: string
}

// Goal progress summary interface
export interface GoalProgressSummary {
  totalGoals: number
  activeGoals: number
  completedGoals: number
  overdueGoals: number
  totalTargetAmount: number
  totalCurrentAmount: number
  totalRemainingAmount: number
  averageProgress: number
}

// Goal category mapping
export const GOAL_CATEGORY_MAP = {
  'Savings': 'savings',
  'Shopping': 'shopping',
  'Travel': 'travel',
  'Education': 'education',
  'Healthcare': 'healthcare',
  'Emergency': 'emergency',
  'Investment': 'investment',
  'Other': 'other'
}

export const REVERSE_GOAL_CATEGORY_MAP = {
  'savings': 'Savings',
  'shopping': 'Shopping',
  'travel': 'Travel',
  'education': 'Education',
  'healthcare': 'Healthcare',
  'emergency': 'Emergency',
  'investment': 'Investment',
  'other': 'Other'
}

// Helper functions for goal category mapping
export const mapGoalCategoryToBackend = (frontendCategory: string): string => {
  return GOAL_CATEGORY_MAP[frontendCategory as keyof typeof GOAL_CATEGORY_MAP] || 'other'
}

export const mapGoalCategoryToFrontend = (backendCategory: string): string => {
  return REVERSE_GOAL_CATEGORY_MAP[backendCategory as keyof typeof REVERSE_GOAL_CATEGORY_MAP] || 'Other'
}

// Helper function to transform goal for frontend
export const transformGoalForFrontend = (goal: Goal) => ({
  id: goal._id,
  title: goal.title,
  targetAmount: goal.targetAmount,
  currentAmount: goal.currentAmount,
  deadline: new Date(goal.deadline).toISOString().split('T')[0],
  category: mapGoalCategoryToFrontend(goal.category),
  description: goal.description,
  status: goal.status,
  priority: goal.priority,
  progressPercentage: goal.progressPercentage,
  daysRemaining: goal.daysRemaining,
  remainingAmount: goal.remainingAmount,
  contributions: goal.contributions,
  isRecurring: goal.isRecurring,
  recurringAmount: goal.recurringAmount,
  recurringFrequency: goal.recurringFrequency
})

// Goals API endpoints
export const goalsApi = {
  // Create new goal
  createGoal: async (goalData: {
    title: string
    targetAmount: number
    deadline: string
    category: string
    description?: string
    priority?: 'low' | 'medium' | 'high'
    isRecurring?: boolean
    recurringAmount?: number
    recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }) => {
    const mappedData = {
      ...goalData,
      category: mapGoalCategoryToBackend(goalData.category)
    }
    const response = await api.post('/goals/goals', mappedData)
    return response.data
  },

  // Get all goals
  getGoals: async (params?: {
    status?: 'active' | 'completed' | 'overdue' | 'paused'
    category?: string
    priority?: 'low' | 'medium' | 'high'
    limit?: number
    page?: number
  }) => {
    const response = await api.get('/goals/goals', { params })
    return response.data
  },

  // Get goal by ID
  getGoalById: async (id: string) => {
    const response = await api.get(`/goals/goals/${id}`)
    return response.data
  },

  // Update goal
  updateGoal: async (id: string, updateData: Partial<{
    title: string
    targetAmount: number
    deadline: string
    category: string
    description: string
    priority: 'low' | 'medium' | 'high'
    status: 'active' | 'completed' | 'overdue' | 'paused'
    isRecurring: boolean
    recurringAmount: number
    recurringFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }>) => {
    const mappedData = updateData.category ? {
      ...updateData,
      category: mapGoalCategoryToBackend(updateData.category)
    } : updateData
    
    const response = await api.put(`/goals/goals/${id}`, mappedData)
    return response.data
  },

  // Delete goal
  deleteGoal: async (id: string) => {
    const response = await api.delete(`/goals/goals/${id}`)
    return response.data
  },

  // Add money to goal
  addMoneyToGoal: async (id: string, amount: number, description?: string) => {
    const response = await api.post(`/goals/goals/${id}/add-money`, {
      amount,
      description
    })
    return response.data
  },

  // Get goal progress summary
  getGoalProgress: async () => {
    const response = await api.get('/goals/progress')
    return response.data
  },

  // Get goals by status
  getGoalsByStatus: async (status: 'active' | 'completed' | 'overdue' | 'paused') => {
    const response = await api.get(`/goals/goals/status/${status}`)
    return response.data
  }
}

// Budget API endpoints
export const budgetApi = {
  // Add new transaction
  addTransaction: async (transactionData: {
    type: 'income' | 'expense'
    amount: number
    category: string
    description: string
    date?: string
    tags?: string[]
    isRecurring?: boolean
    recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }) => {
    const mappedData = {
      ...transactionData,
      category: mapCategoryToBackend(transactionData.category)
    }
    const response = await api.post('/budget/transactions', mappedData)
    return response.data
  },

  // Get all transactions with optional filters
  getTransactions: async (params?: {
    type?: 'income' | 'expense'
    category?: string
    startDate?: string
    endDate?: string
    limit?: number
    page?: number
  }) => {
    const response = await api.get('/budget/transactions', { params })
    return response.data
  },

  // Get transaction by ID
  getTransactionById: async (id: string) => {
    const response = await api.get(`/budget/transactions/${id}`)
    return response.data
  },

  // Update transaction
  updateTransaction: async (id: string, updateData: Partial<{
    type: 'income' | 'expense'
    amount: number
    category: string
    description: string
    date: string
    tags: string[]
    isRecurring: boolean
    recurringFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }>) => {
    const mappedData = updateData.category ? {
      ...updateData,
      category: mapCategoryToBackend(updateData.category)
    } : updateData
    
    const response = await api.put(`/budget/transactions/${id}`, mappedData)
    return response.data
  },

  // Delete transaction
  deleteTransaction: async (id: string) => {
    const response = await api.delete(`/budget/transactions/${id}`)
    return response.data
  },

  // Get budget summary
  getBudgetSummary: async (params?: {
    startDate?: string
    endDate?: string
  }) => {
    const response = await api.get('/budget/summary', { params })
    return response.data
  },

  // Get category breakdown
  getCategoryBreakdown: async (params?: {
    type?: 'income' | 'expense'
    startDate?: string
    endDate?: string
  }) => {
    const response = await api.get('/budget/breakdown', { params })
    return response.data
  },

  // Get recent transactions
  getRecentTransactions: async (limit = 10) => {
    const response = await api.get('/budget/recent', { params: { limit } })
    return response.data
  },

  // Get expenses and balance overview
  getBudgetOverview: async (params?: {
    startDate?: string
    endDate?: string
  }) => {
    const response = await api.get('/budget/overview', { params })
    return response.data
  }
}

// Chat interfaces
export interface ChatMessage {
  _id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  messageType: 'text' | 'image' | 'file'
  metadata: Record<string, any>
}

export interface ChatSession {
  _id: string
  sessionId: string
  userId: string
  title?: string
  category: 'general' | 'financial' | 'budget' | 'goals' | 'investment' | 'savings' | 'other'
  messages: ChatMessage[]
  totalMessages: number
  lastActivity: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ChatSessionSummary {
  sessionId: string
  title?: string
  category: string
  totalMessages: number
  lastActivity: string
  createdAt: string
}

export interface ChatStats {
  totalSessions: number
  totalMessages: number
  averageMessagesPerSession: number
  mostActiveCategory?: string
}

// Chat API endpoints
export const chatApi = {
  // Send message to chatbot
  sendMessage: async (data: {
    message: string
    sessionId?: string
    category?: 'general' | 'financial' | 'budget' | 'goals' | 'investment' | 'savings' | 'other'
  }) => {
    const response = await api.post('/chat/send', data)
    return response.data
  },

  // Get chat history for a session
  getChatHistory: async (sessionId: string) => {
    const response = await api.get(`/chat/sessions/${sessionId}`)
    return response.data
  },

  // Get all chat sessions for user
  getChatSessions: async (params?: {
    limit?: number
    page?: number
  }) => {
    const response = await api.get('/chat/sessions', { params })
    return response.data
  },

  // Delete a chat session
  deleteChatSession: async (sessionId: string) => {
    const response = await api.delete(`/chat/sessions/${sessionId}`)
    return response.data
  },

  // Clear all chat sessions
  clearAllChats: async () => {
    const response = await api.delete('/chat/clear-all')
    return response.data
  },

  // Get chat statistics
  getChatStats: async () => {
    const response = await api.get('/chat/stats')
    return response.data
  }
}

// Quiz interfaces matching backend response
export interface QuizQuestion {
  _id: string
  question: string
  options: string[]
  answer: number
  category: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
  explanation: string
  difficulty: 'easy' | 'medium' | 'hard'
  createdAt: string
  updatedAt: string
}

export interface QuizResult {
  questionId: string
  question: string
  userAnswer: number
  correctAnswer: number
  isCorrect: boolean
  explanation: string
}

export interface QuizSubmissionResponse {
  message: string
  score: number
  correctAnswers: number
  totalQuestions: number
  results: QuizResult[]
}

export interface QuizResponse {
  message: string
  count: number
  questions: QuizQuestion[]
}

// Quiz API endpoints
export const quizApi = {
  // Get all questions with optional filters
  getAllQuestions: async (params?: {
    category?: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
    difficulty?: 'easy' | 'medium' | 'hard'
    limit?: number
  }) => {
    const response = await api.get('/quiz/questions', { params })
    return response.data as QuizResponse
  },

  // Get random questions for quiz
  getRandomQuestions: async (params?: {
    count?: number
    category?: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
    difficulty?: 'easy' | 'medium' | 'hard'
  }) => {
    const response = await api.get('/quiz/questions/random', { params })
    return response.data as QuizResponse
  },

  // Get exactly 5 random questions for quick quiz
  getQuickQuiz: async (params?: {
    category?: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
    difficulty?: 'easy' | 'medium' | 'hard'
  }) => {
    const response = await api.get('/quiz/quick-quiz', { params })
    return response.data as QuizResponse
  },

  // Get 5 questions from a specific category
  getCategoryQuiz: async (category: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance', params?: {
    difficulty?: 'easy' | 'medium' | 'hard'
  }) => {
    const response = await api.get(`/quiz/category/${category}`, { params })
    return response.data as QuizResponse
  },

  // Get question by ID
  getQuestionById: async (id: string) => {
    const response = await api.get(`/quiz/questions/${id}`)
    return response.data
  },

  // Submit quiz answers and get results
  submitQuiz: async (answers: { questionId: string; selectedAnswer: number }[]) => {
    const response = await api.post('/quiz/submit', { answers })
    return response.data as QuizSubmissionResponse
  },

  // Create new question (admin only)
  createQuestion: async (questionData: {
    question: string
    options: string[]
    answer: number
    category: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
    explanation: string
    difficulty?: 'easy' | 'medium' | 'hard'
  }) => {
    const response = await api.post('/quiz/questions', questionData)
    return response.data
  },

  // Update question (admin only)
  updateQuestion: async (id: string, updateData: Partial<{
    question: string
    options: string[]
    answer: number
    category: 'investments' | 'savings' | 'budgeting' | 'credit' | 'insurance'
    explanation: string
    difficulty: 'easy' | 'medium' | 'hard'
  }>) => {
    const response = await api.put(`/quiz/questions/${id}`, updateData)
    return response.data
  },

  // Delete question (admin only)
  deleteQuestion: async (id: string) => {
    const response = await api.delete(`/quiz/questions/${id}`)
    return response.data
  }
}

// Forum interfaces matching backend response
export interface ForumPost {
  _id: string
  userId: {
    _id: string
    name: string
    email: string
  }
  title: string
  content: string
  category: string
  tags: string[]
  likes: number
  dislikes: number
  views: number
  commentCount: number
  status: 'active' | 'locked' | 'deleted'
  isFeatured: boolean
  isPinned: boolean
  relatedStocks: string[]
  marketSentiment: 'bullish' | 'bearish' | 'neutral'
  createdAt: string
  updatedAt: string
}

export interface ForumComment {
  _id: string
  postId: string
  userId: {
    _id: string
    name: string
    email: string
  }
  content: string
  parentCommentId: string | null
  depth: number
  likes: number
  dislikes: number
  replyCount: number
  status: 'active' | 'deleted' | 'hidden'
  marketSentiment: 'bullish' | 'bearish' | 'neutral'
  mentionedStocks: string[]
  createdAt: string
  updatedAt: string
}

export interface ForumCategory {
  _id: string
  name: string
  slug: string
  description: string
  icon: string
  color: string
  postCount: number
  commentCount: number
  isActive: boolean
  isPublic: boolean
  sortOrder: number
  rules: string[]
  requiredTags: string[]
  createdAt: string
  updatedAt: string
}

export interface ForumPostsResponse {
  message: string
  posts: ForumPost[]
  pagination: {
    currentPage: number
    totalPages: number
    totalPosts: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface ForumPostResponse {
  message: string
  post: ForumPost
  comments: ForumComment[]
}

export interface ForumCategoriesResponse {
  message: string
  categories: ForumCategory[]
}

export interface ForumCommentsResponse {
  message: string
  comments: ForumComment[]
  pagination: {
    currentPage: number
    totalPages: number
    totalComments: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Forum API endpoints
export const forumApi = {
  // Post endpoints
  createPost: async (postData: {
    title: string
    content: string
    category: string
    tags?: string[]
    relatedStocks?: string[]
    marketSentiment?: 'bullish' | 'bearish' | 'neutral'
  }) => {
    const response = await api.post('/forum/posts', postData)
    return response.data
  },

  getAllPosts: async (params?: {
    category?: string
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
    search?: string
    marketSentiment?: 'bullish' | 'bearish' | 'neutral'
    userId?: string
  }) => {
    const response = await api.get('/forum/posts', { params })
    return response.data as ForumPostsResponse
  },

  getPostById: async (id: string) => {
    const response = await api.get(`/forum/posts/${id}`)
    return response.data as ForumPostResponse
  },

  updatePost: async (id: string, updateData: Partial<{
    title: string
    content: string
    category: string
    tags: string[]
    relatedStocks: string[]
    marketSentiment: 'bullish' | 'bearish' | 'neutral'
  }>) => {
    const response = await api.put(`/forum/posts/${id}`, updateData)
    return response.data
  },

  deletePost: async (id: string) => {
    const response = await api.delete(`/forum/posts/${id}`)
    return response.data
  },

  togglePostLike: async (id: string, action: 'like' | 'dislike') => {
    const response = await api.post(`/forum/posts/${id}/like`, { action })
    return response.data
  },

  // Comment endpoints
  createComment: async (commentData: {
    postId: string
    content: string
    parentCommentId?: string
    marketSentiment?: 'bullish' | 'bearish' | 'neutral'
  }) => {
    const response = await api.post('/forum/comments', commentData)
    return response.data
  },

  getComments: async (postId: string, params?: {
    page?: number
    limit?: number
  }) => {
    const response = await api.get(`/forum/posts/${postId}/comments`, { params })
    return response.data as ForumCommentsResponse
  },

  updateComment: async (id: string, updateData: {
    content: string
    marketSentiment?: 'bullish' | 'bearish' | 'neutral'
  }) => {
    const response = await api.put(`/forum/comments/${id}`, updateData)
    return response.data
  },

  deleteComment: async (id: string) => {
    const response = await api.delete(`/forum/comments/${id}`)
    return response.data
  },

  // Category endpoints
  getCategories: async () => {
    const response = await api.get('/forum/categories')
    return response.data as ForumCategoriesResponse
  },

  getCategoryStats: async () => {
    const response = await api.get('/forum/categories/stats')
    return response.data
  },

  // Search endpoints
  searchPosts: async (params: {
    q: string
    category?: string
    marketSentiment?: 'bullish' | 'bearish' | 'neutral'
    page?: number
    limit?: number
  }) => {
    const response = await api.get('/forum/search', { params })
    return response.data as ForumPostsResponse
  },

  // Development/Admin endpoints
  seedCategories: async () => {
    const response = await api.post('/forum/seed-categories')
    return response.data
  }
}

export default api
