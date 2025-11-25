import mongoose from "mongoose";

const Schema = mongoose.Schema;

const ForumPostSchema = new Schema({

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserModel",
    required: [true, "User ID is required"]
  },

  title: {
    type: String,
    required: [true, "Post title is required"],
    maxLength: [200, "Title cannot exceed 200 characters"],
    trim: true
  },

  content: {
    type: String,
    required: [true, "Post content is required"],
    maxLength: [5000, "Content cannot exceed 5000 characters"]
  },

  category: {
    type: String,
    required: [true, "Category is required"],
    enum: [
      "market-analysis", 
      "stock-discussion", 
      "investment-strategy", 
      "news-discussion", 
      "portfolio-review", 
      "beginner-questions", 
      "technical-analysis",
      "fundamental-analysis",
      "general-discussion"
    ],
    default: "general-discussion"
  },

  tags: [{
    type: String,
    maxLength: [30, "Tag cannot exceed 30 characters"],
    trim: true
  }],

  // Engagement metrics
  likes: {
    type: Number,
    default: 0
  },

  dislikes: {
    type: Number,
    default: 0
  },

  views: {
    type: Number,
    default: 0
  },

  commentCount: {
    type: Number,
    default: 0
  },

  // Post status
  status: {
    type: String,
    enum: ["active", "locked", "deleted"],
    default: "active"
  },

  // Featured posts
  isFeatured: {
    type: Boolean,
    default: false
  },

  // Pinned posts
  isPinned: {
    type: Boolean,
    default: false
  },

  // Market-related fields
  relatedStocks: [{
    type: String,
    uppercase: true,
    trim: true
  }],

  marketSentiment: {
    type: String,
    enum: ["bullish", "bearish", "neutral"],
    default: "neutral"
  }

}, {
  timestamps: true
});

// Indexes for efficient queries
ForumPostSchema.index({ userId: 1, createdAt: -1 });
ForumPostSchema.index({ category: 1, createdAt: -1 });
ForumPostSchema.index({ status: 1, createdAt: -1 });
ForumPostSchema.index({ isFeatured: 1, isPinned: 1, createdAt: -1 });
ForumPostSchema.index({ relatedStocks: 1 });
ForumPostSchema.index({ marketSentiment: 1 });

// Text search index
ForumPostSchema.index({ 
  title: "text", 
  content: "text", 
  tags: "text" 
});

// Virtual for net score (likes - dislikes)
ForumPostSchema.virtual('netScore').get(function() {
  return this.likes - this.dislikes;
});

// Virtual for engagement rate
ForumPostSchema.virtual('engagementRate').get(function() {
  if (this.views === 0) return 0;
  return ((this.likes + this.commentCount) / this.views * 100).toFixed(2);
});

// Method to increment views
ForumPostSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to update comment count
ForumPostSchema.methods.updateCommentCount = async function() {
  const CommentModel = mongoose.model('ForumCommentModel');
  const count = await CommentModel.countDocuments({ 
    postId: this._id, 
    status: 'active' 
  });
  this.commentCount = count;
  return this.save();
};

// Method to like/dislike post
ForumPostSchema.methods.toggleLike = function(userId, action) {
  // This would typically involve a separate LikeModel for tracking user likes
  // For simplicity, we'll just increment/decrement counters
  if (action === 'like') {
    this.likes += 1;
  } else if (action === 'dislike') {
    this.dislikes += 1;
  }
  return this.save();
};

const ForumPostModel = mongoose.model("ForumPostModel", ForumPostSchema);

export { ForumPostModel };
