import mongoose from "mongoose";

const Schema = mongoose.Schema;

const ForumCommentSchema = new Schema({

  postId: {
    type: Schema.Types.ObjectId,
    ref: "ForumPostModel",
    required: [true, "Post ID is required"]
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserModel",
    required: [true, "User ID is required"]
  },

  content: {
    type: String,
    required: [true, "Comment content is required"],
    maxLength: [1000, "Comment cannot exceed 1000 characters"],
    trim: true
  },

  // For nested comments (replies)
  parentCommentId: {
    type: Schema.Types.ObjectId,
    ref: "ForumCommentModel",
    default: null
  },

  // Comment depth (0 for top-level, 1 for replies, etc.)
  depth: {
    type: Number,
    default: 0,
    max: [3, "Maximum comment depth is 3 levels"]
  },

  // Engagement metrics
  likes: {
    type: Number,
    default: 0
  },

  dislikes: {
    type: Number,
    default: 0
  },

  replyCount: {
    type: Number,
    default: 0
  },

  // Comment status
  status: {
    type: String,
    enum: ["active", "deleted", "hidden"],
    default: "active"
  },

  // Market-related fields
  marketSentiment: {
    type: String,
    enum: ["bullish", "bearish", "neutral"],
    default: "neutral"
  },

  // Mentioned stocks
  mentionedStocks: [{
    type: String,
    uppercase: true,
    trim: true
  }]

}, {
  timestamps: true
});

// Indexes for efficient queries
ForumCommentSchema.index({ postId: 1, createdAt: 1 });
ForumCommentSchema.index({ userId: 1, createdAt: -1 });
ForumCommentSchema.index({ parentCommentId: 1 });
ForumCommentSchema.index({ status: 1 });
ForumCommentSchema.index({ depth: 1 });

// Virtual for net score
ForumCommentSchema.virtual('netScore').get(function() {
  return this.likes - this.dislikes;
});

// Method to update reply count
ForumCommentSchema.methods.updateReplyCount = async function() {
  const count = await ForumCommentModel.countDocuments({ 
    parentCommentId: this._id, 
    status: 'active' 
  });
  this.replyCount = count;
  return this.save();
};

// Method to like/dislike comment
ForumCommentSchema.methods.toggleLike = function(action) {
  if (action === 'like') {
    this.likes += 1;
  } else if (action === 'dislike') {
    this.dislikes += 1;
  }
  return this.save();
};

const ForumCommentModel = mongoose.model("ForumCommentModel", ForumCommentSchema);

export { ForumCommentModel };
