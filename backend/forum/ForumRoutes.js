import { Router } from "express";
import {
  // Post controllers
  createPostController,
  getAllPostsController,
  getPostByIdController,
  updatePostController,
  deletePostController,
  togglePostLikeController,
  
  // Comment controllers
  createCommentController,
  getCommentsController,
  updateCommentController,
  deleteCommentController,
  
  // Category controllers
  getCategoriesController,
  getCategoryStatsController,
  
  // Search controllers
  searchPostsController
} from "./ForumController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const ForumRoutes = Router();

// ==================== POST ROUTES ====================

// Create a new post (Protected)
ForumRoutes.post("/posts", authMiddleware, createPostController);

// Get all posts (Public with optional filters)
ForumRoutes.get("/posts", getAllPostsController);

// Get post by ID with comments (Public)
ForumRoutes.get("/posts/:id", getPostByIdController);

// Update post (Protected - Owner only)
ForumRoutes.put("/posts/:id", authMiddleware, updatePostController);

// Delete post (Protected - Owner only)
ForumRoutes.delete("/posts/:id", authMiddleware, deletePostController);

// Like/Dislike post (Protected)
ForumRoutes.post("/posts/:id/like", authMiddleware, togglePostLikeController);

// ==================== COMMENT ROUTES ====================

// Create a new comment (Protected)
ForumRoutes.post("/comments", authMiddleware, createCommentController);

// Get comments for a post (Public)
ForumRoutes.get("/posts/:postId/comments", getCommentsController);

// Update comment (Protected - Owner only)
ForumRoutes.put("/comments/:id", authMiddleware, updateCommentController);

// Delete comment (Protected - Owner only)
ForumRoutes.delete("/comments/:id", authMiddleware, deleteCommentController);

// ==================== CATEGORY ROUTES ====================

// Get all categories (Public)
ForumRoutes.get("/categories", getCategoriesController);

// Get category statistics (Public)
ForumRoutes.get("/categories/stats", getCategoryStatsController);

// ==================== SEARCH ROUTES ====================

// Search posts (Public)
ForumRoutes.get("/search", searchPostsController);

// Seed categories (Development only - remove in production)
ForumRoutes.post("/seed-categories", async (req, res) => {
  try {
    const { ForumCategoryModel } = await import('./ForumCategoryModel.js');
    
    const categories = [
      {
        name: "Market Analysis",
        slug: "market-analysis",
        description: "Discuss market trends, analysis, and predictions",
        icon: "📈",
        color: "#10B981",
        sortOrder: 1,
        rules: [
          "Provide data-backed analysis",
          "Include sources when possible",
          "Respect different viewpoints"
        ]
      },
      {
        name: "Stock Discussion",
        slug: "stock-discussion",
        description: "Talk about specific stocks, companies, and trading",
        icon: "💼",
        color: "#3B82F6",
        sortOrder: 2,
        rules: [
          "Use stock symbols (e.g., RELIANCE, TCS)",
          "Avoid pump and dump schemes",
          "Share your reasoning"
        ]
      },
      {
        name: "Investment Strategy",
        slug: "investment-strategy",
        description: "Share and discuss investment strategies",
        icon: "🎯",
        color: "#8B5CF6",
        sortOrder: 3,
        rules: [
          "Explain your strategy clearly",
          "Include risk assessment",
          "Be open to feedback"
        ]
      },
      {
        name: "News Discussion",
        slug: "news-discussion",
        description: "Discuss financial news and its market impact",
        icon: "📰",
        color: "#F59E0B",
        sortOrder: 4,
        rules: [
          "Share news sources",
          "Avoid fake news",
          "Discuss implications"
        ]
      },
      {
        name: "Portfolio Review",
        slug: "portfolio-review",
        description: "Get feedback on your investment portfolio",
        icon: "📊",
        color: "#EF4444",
        sortOrder: 5,
        rules: [
          "Be specific about holdings",
          "Ask specific questions",
          "Respect privacy"
        ]
      },
      {
        name: "Beginner Questions",
        slug: "beginner-questions",
        description: "Ask basic investment and finance questions",
        icon: "❓",
        color: "#06B6D4",
        sortOrder: 6,
        rules: [
          "No question is too basic",
          "Be patient with beginners",
          "Provide helpful resources"
        ]
      },
      {
        name: "Technical Analysis",
        slug: "technical-analysis",
        description: "Discuss charts, patterns, and technical indicators",
        icon: "📉",
        color: "#84CC16",
        sortOrder: 7,
        rules: [
          "Include charts when possible",
          "Explain your analysis",
          "Use proper terminology"
        ]
      },
      {
        name: "Fundamental Analysis",
        slug: "fundamental-analysis",
        description: "Analyze company fundamentals and financials",
        icon: "📋",
        color: "#F97316",
        sortOrder: 8,
        rules: [
          "Focus on financial metrics",
          "Include company research",
          "Compare with peers"
        ]
      },
      {
        name: "General Discussion",
        slug: "general-discussion",
        description: "General financial topics and off-topic discussions",
        icon: "💬",
        color: "#6B7280",
        sortOrder: 9,
        rules: [
          "Keep it respectful",
          "Stay somewhat on topic",
          "Have fun!"
        ]
      }
    ];

    let createdCount = 0;
    let existingCount = 0;

    for (const category of categories) {
      const existingCategory = await ForumCategoryModel.findOne({ slug: category.slug });
      if (!existingCategory) {
        await ForumCategoryModel.create(category);
        createdCount++;
      } else {
        existingCount++;
      }
    }

    return res.status(200).json({
      message: "Categories seeded successfully",
      created: createdCount,
      existing: existingCount,
      total: categories.length
    });

  } catch (error) {
    console.error("Error seeding categories:", error);
    return res.status(500).json({
      message: "Failed to seed categories",
      error: error.message
    });
  }
});

export { ForumRoutes };
