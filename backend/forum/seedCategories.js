import { ForumCategoryModel } from "./ForumCategoryModel.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// Seed initial forum categories
const seedCategories = async () => {
  try {
    // Connect to MongoDB if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB for seeding...");
    }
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

    // Clear existing categories (optional - remove if you want to keep existing ones)
    // await ForumCategoryModel.deleteMany({});

    // Insert categories
    for (const category of categories) {
      const existingCategory = await ForumCategoryModel.findOne({ slug: category.slug });
      if (!existingCategory) {
        await ForumCategoryModel.create(category);
        console.log(`✅ Created category: ${category.name}`);
      } else {
        console.log(`⚠️ Category already exists: ${category.name}`);
      }
    }

    console.log("🎉 Forum categories seeded successfully!");
    
  } catch (error) {
    console.error("❌ Error seeding categories:", error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
};

// Run the seeder
seedCategories();

export { seedCategories };
