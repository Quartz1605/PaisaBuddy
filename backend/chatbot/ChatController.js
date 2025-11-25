import { ChatModel } from "./ChatModel.js";
import { UserModel } from "../auth/UserModel.js";
import { TransactionModel } from "../budget/TransactionModel.js";
import { GoalModel } from "../goals/GoalModel.js";
import { PortfolioPositionModel } from "../portfolio/PortfolioPositionModel.js";
import { PortfolioTransactionModel } from "../portfolio/PortfolioTransactionModel.js";

// Helper function to fetch user context for LLM
const fetchUserContext = async (userId) => {
  try {
    // Fetch user profile
    const user = await UserModel.findById(userId).select('name email totalIncome');
    
    // Fetch recent transactions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentTransactions = await TransactionModel.find({
      userId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 }).limit(20);
    
    // Calculate spending summary
    const incomeTransactions = recentTransactions.filter(t => t.type === 'income');
    const expenseTransactions = recentTransactions.filter(t => t.type === 'expense');
    
    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    // Get spending by category
    const spendingByCategory = expenseTransactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
    // Fetch active goals
    const activeGoals = await GoalModel.find({
      userId,
      status: 'active'
    }).sort({ deadline: 1 }).limit(5);
    
    // Fetch portfolio positions
    const portfolioPositions = await PortfolioPositionModel.find({ userId });
    
    // Fetch recent portfolio transactions
    const recentPortfolioTransactions = await PortfolioTransactionModel.find({
      userId,
      timestamp: { $gte: thirtyDaysAgo }
    }).sort({ timestamp: -1 }).limit(10);
    
    // Calculate portfolio value (simplified - would need current prices in real implementation)
    const portfolioValue = portfolioPositions.reduce((sum, pos) => {
      return sum + (pos.avgBuyPrice * pos.quantity);
    }, 0);
    
    return {
      user: {
        name: user?.name || 'User',
        email: user?.email || '',
        totalIncome: user?.totalIncome || 0
      },
      financialSummary: {
        recentIncome: totalIncome,
        recentExpenses: totalExpenses,
        netBalance: totalIncome - totalExpenses,
        spendingByCategory,
        portfolioValue
      },
      goals: activeGoals.map(goal => ({
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        progressPercentage: goal.progressPercentage,
        deadline: goal.deadline,
        category: goal.category,
        daysRemaining: goal.daysRemaining
      })),
      portfolio: {
        positions: portfolioPositions.map(pos => ({
          symbol: pos.symbol,
          quantity: pos.quantity,
          avgBuyPrice: pos.avgBuyPrice,
          totalValue: pos.avgBuyPrice * pos.quantity
        })),
        recentTransactions: recentPortfolioTransactions.map(tx => ({
          symbol: tx.symbol,
          side: tx.side,
          quantity: tx.quantity,
          price: tx.price,
          timestamp: tx.timestamp
        }))
      },
      recentTransactions: recentTransactions.slice(0, 10).map(tx => ({
        type: tx.type,
        amount: tx.amount,
        category: tx.category,
        description: tx.description,
        date: tx.date
      }))
    };
  } catch (error) {
    console.error('Error fetching user context:', error);
    return null;
  }
};

// Send message to Gemini and get response
const sendMessageController = async (req, res) => {
  try {
    
  
    const { message, sessionId, category = "general" } = req.body;
    const userId = req.user.id;

    if (!message || message.trim() === "") {
      return res.status(400).json({ message: "Message is required" });
    }

    // Generate session ID if not provided
    const currentSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Find or create chat session
    let chatSession = await ChatModel.findOne({ 
      userId, 
      sessionId: currentSessionId,
      isActive: true 
    });

    if (!chatSession) {
      chatSession = await ChatModel.create({
        userId,
        sessionId: currentSessionId,
        category,
        messages: []
      });
    }

    // Add user message to session
    await chatSession.addMessage("user", message);

    // Fetch user context for personalized responses
    const userContext = await fetchUserContext(userId);
    
    // Get conversation history for context
    const conversationHistory = chatSession.getConversationHistory();

    // Create enhanced system context with user data
    let systemContextText = `You are PaisaBuddy AI, a helpful financial assistant for ${userContext?.user?.name || 'the user'}. Provide clear, concise, and actionable financial advice based on their financial situation. Format your responses in plain text without JSON or markdown formatting. Keep responses conversational and friendly while being informative.

USER'S FINANCIAL CONTEXT:
- Name: ${userContext?.user?.name || 'Not provided'}
- Recent Income (30 days): ₹${userContext?.financialSummary?.recentIncome || 0}
- Recent Expenses (30 days): ₹${userContext?.financialSummary?.recentExpenses || 0}
- Net Balance: ₹${userContext?.financialSummary?.netBalance || 0}
- Portfolio Value: ₹${userContext?.financialSummary?.portfolioValue || 0}

ACTIVE GOALS:
${userContext?.goals?.length > 0 ? userContext.goals.map(goal => 
  `- ${goal.title}: ₹${goal.currentAmount}/${goal.targetAmount} (${goal.progressPercentage}% complete, ${goal.daysRemaining} days remaining)`
).join('\n') : 'No active goals'}

PORTFOLIO POSITIONS:
${userContext?.portfolio?.positions?.length > 0 ? userContext.portfolio.positions.map(pos => 
  `- ${pos.symbol}: ${pos.quantity} shares at ₹${pos.avgBuyPrice} (Total: ₹${pos.totalValue})`
).join('\n') : 'No portfolio positions'}

RECENT SPENDING BY CATEGORY:
${userContext?.financialSummary?.spendingByCategory ? Object.entries(userContext.financialSummary.spendingByCategory).map(([category, amount]) => 
  `- ${category}: ₹${amount}`
).join('\n') : 'No recent spending data'}

Use this context to provide personalized financial advice. If the user asks about their budget, goals, or investments, reference their actual data when relevant.`;

    const systemContext = {
      role: "user",
      parts: [{
        text: systemContextText
      }]
    };
    
    // Combine system context with conversation history
    const contextualHistory = [systemContext, ...conversationHistory];
    
    // Call Gemini API
    const geminiResponse = await callGeminiAPI(contextualHistory);

    if (!geminiResponse.success) {
      return res.status(500).json({ 
        message: "Error getting response from Gemini", 
        error: geminiResponse.error 
      });
    }

    // Add assistant response to session
    await chatSession.addMessage("assistant", geminiResponse.content);

    // Update session title if it's the first message
    if (chatSession.totalMessages === 2 && !chatSession.title) {
      chatSession.title = message.substring(0, 50) + (message.length > 50 ? "..." : "");
      await chatSession.save();
    }

    return res.status(200).json({
      success: true,
      message: "Message sent successfully",
      response: geminiResponse.content,
      sessionId: currentSessionId,
      messageId: chatSession.messages[chatSession.messages.length - 1]._id
    });

  } catch (e) {
    console.error('Chat error:', e);
    return res.status(500).json({ message: "Error sending message: " + e.message });
  }
};

// Get chat history for a session
const getChatHistoryController = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const chatSession = await ChatModel.findOne({ 
      userId, 
      sessionId,
      isActive: true 
    });

    if (!chatSession) {
      return res.status(404).json({ message: "Chat session not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Chat history retrieved successfully",
      session: {
        sessionId: chatSession.sessionId,
        title: chatSession.title,
        category: chatSession.category,
        totalMessages: chatSession.totalMessages,
        lastActivity: chatSession.lastActivity,
        messages: chatSession.messages
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving chat history: " + e });
  }
};

// Get all chat sessions for a user
const getChatSessionsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sessions = await ChatModel.find({ userId, isActive: true })
      .sort({ lastActivity: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .select("sessionId title category totalMessages lastActivity createdAt");

    const total = await ChatModel.countDocuments({ userId, isActive: true });

    return res.status(200).json({
      message: "Chat sessions retrieved successfully",
      sessions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalSessions: total,
        hasNext: skip + sessions.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving chat sessions: " + e });
  }
};

// Delete a chat session
const deleteChatSessionController = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const chatSession = await ChatModel.findOneAndUpdate(
      { userId, sessionId, isActive: true },
      { isActive: false },
      { new: true }
    );

    if (!chatSession) {
      return res.status(404).json({ message: "Chat session not found" });
    }

    return res.status(200).json({
      message: "Chat session deleted successfully"
    });

  } catch (e) {
    return res.status(500).json({ message: "Error deleting chat session: " + e });
  }
};

// Clear all chat sessions for a user
const clearAllChatsController = async (req, res) => {
  try {
    const userId = req.user.id;

    await ChatModel.updateMany(
      { userId, isActive: true },
      { isActive: false }
    );

    return res.status(200).json({
      message: "All chat sessions cleared successfully"
    });

  } catch (e) {
    return res.status(500).json({ message: "Error clearing chat sessions: " + e });
  }
};

// Get chat statistics
const getChatStatsController = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await ChatModel.aggregate([
      { $match: { userId, isActive: true } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalMessages: { $sum: "$totalMessages" },
          averageMessagesPerSession: { $avg: "$totalMessages" },
          mostActiveCategory: { $first: "$category" }
        }
      }
    ]);

    const categoryStats = await ChatModel.aggregate([
      { $match: { userId, isActive: true } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalMessages: { $sum: "$totalMessages" }
        }
      },
      { $sort: { count: -1 } }
    ]);

    return res.status(200).json({
      message: "Chat statistics retrieved successfully",
      stats: stats[0] || {
        totalSessions: 0,
        totalMessages: 0,
        averageMessagesPerSession: 0
      },
      categoryStats
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving chat statistics: " + e });
  }
};

// Helper function to clean response text
const cleanResponseText = (text) => {
  if (!text) return "";
  
  // Remove any JSON formatting artifacts
  let cleaned = text.toString();
  
  // Remove markdown code blocks if present
  cleaned = cleaned.replace(/```json\s*/g, '');
  cleaned = cleaned.replace(/```\s*/g, '');
  
  // Remove extra whitespace and normalize line breaks
  cleaned = cleaned.replace(/\n\s*\n/g, '\n\n'); // Normalize multiple line breaks
  cleaned = cleaned.replace(/^\s+|\s+$/g, ''); // Trim start and end
  
  // Remove any remaining JSON-like structures at the start
  cleaned = cleaned.replace(/^{[^}]*}\s*/, '');
  cleaned = cleaned.replace(/^\[.*?\]\s*/, '');
  
  return cleaned;
};

// Helper function to call Gemini API
const callGeminiAPI = async (conversationHistory) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      console.warn('Gemini API key is not configured, using fallback response');
      
      // Generate contextual fallback response
      const lastMessage = conversationHistory[conversationHistory.length - 1];
      const userMessage = lastMessage?.parts?.[0]?.text?.toLowerCase() || '';
      
      // Extract user context from system message if available
      const systemMessage = conversationHistory[0]?.parts?.[0]?.text || '';
      const hasUserData = systemMessage.includes('Recent Income') && systemMessage.includes('₹');
      
      let fallbackResponse = "Hello! I'm PaisaBuddy AI, your financial assistant. ";
      
      if (hasUserData) {
        // Extract key financial data for personalized response
        const incomeMatch = systemMessage.match(/Recent Income \(30 days\): ₹(\d+)/);
        const expenseMatch = systemMessage.match(/Recent Expenses \(30 days\): ₹(\d+)/);
        const balanceMatch = systemMessage.match(/Net Balance: ₹(-?\d+)/);
        
        if (incomeMatch && expenseMatch && balanceMatch) {
          const income = parseInt(incomeMatch[1]);
          const expenses = parseInt(expenseMatch[1]);
          const balance = parseInt(balanceMatch[1]);
          
          fallbackResponse += `I can see your recent financial activity: you've earned ₹${income} and spent ₹${expenses} in the last 30 days, giving you a ${balance >= 0 ? 'positive' : 'negative'} balance of ₹${Math.abs(balance)}. `;
        }
      }
      
      if (userMessage.includes('budget')) {
        fallbackResponse += "I'd love to help you with budgeting! A good budget typically follows the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings and debt repayment. Start by tracking your expenses for a month to see where your money goes.";
      } else if (userMessage.includes('invest')) {
        fallbackResponse += "Investment is a great way to grow your wealth! For beginners, consider starting with index funds or ETFs, which offer diversification and lower risk. Always remember to only invest money you can afford to lose and diversify your portfolio.";
      } else if (userMessage.includes('save')) {
        fallbackResponse += "Saving money is crucial for financial health! Try the envelope method, automate your savings, cut unnecessary subscriptions, and always pay yourself first. Even small amounts saved regularly can add up significantly over time.";
      } else if (userMessage.includes('goal')) {
        fallbackResponse += "Setting financial goals is essential! Make them SMART: Specific, Measurable, Achievable, Relevant, and Time-bound. Whether it's an emergency fund, vacation, or retirement, break big goals into smaller, manageable steps.";
      } else {
        fallbackResponse += "I can help you with budgeting, investing, saving money, setting financial goals, and more. Please note: This is a demo response since the Gemini API key isn't configured. For real AI-powered responses, please add your API key to the backend .env file.";
      }
      
      return {
        success: true,
        content: fallbackResponse
      };
    }
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: conversationHistory,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to get response from Gemini"
      };
    }

    const data = await response.json();
    console.log('Gemini API response:', JSON.stringify(data, null, 2));
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error('Invalid Gemini response format:', data);
      return {
        success: false,
        error: "Invalid response format from Gemini"
      };
    }

    // Extract and clean the text content
    let textContent = data.candidates[0].content.parts[0].text;
    
    // Clean up the text content
    textContent = cleanResponseText(textContent);
    
    console.log('Cleaned response text:', textContent);

    return {
      success: true,
      content: textContent
    };

  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

export {
  sendMessageController,
  getChatHistoryController,
  getChatSessionsController,
  deleteChatSessionController,
  clearAllChatsController,
  getChatStatsController
};
