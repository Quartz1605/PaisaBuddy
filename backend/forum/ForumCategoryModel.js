import mongoose from "mongoose";

const Schema = mongoose.Schema;

const ForumCategorySchema = new Schema({

  name: {
    type: String,
    required: [true, "Category name is required"],
    unique: true,
    maxLength: [50, "Category name cannot exceed 50 characters"],
    trim: true
  },

  slug: {
    type: String,
    required: [true, "Category slug is required"],
    unique: true,
    lowercase: true,
    trim: true
  },

  description: {
    type: String,
    required: [true, "Category description is required"],
    maxLength: [200, "Description cannot exceed 200 characters"]
  },

  icon: {
    type: String,
    default: "📊" // Default icon
  },

  color: {
    type: String,
    default: "#3B82F6" // Default blue color
  },

  // Category statistics
  postCount: {
    type: Number,
    default: 0
  },

  commentCount: {
    type: Number,
    default: 0
  },

  // Category settings
  isActive: {
    type: Boolean,
    default: true
  },

  isPublic: {
    type: Boolean,
    default: true
  },

  // Display order
  sortOrder: {
    type: Number,
    default: 0
  },

  // Category rules/guidelines
  rules: [{
    type: String,
    maxLength: [500, "Rule cannot exceed 500 characters"]
  }],

  // Required tags for this category
  requiredTags: [{
    type: String,
    maxLength: [30, "Tag cannot exceed 30 characters"]
  }]

}, {
  timestamps: true
});

// Index for efficient queries
ForumCategorySchema.index({ slug: 1 });
ForumCategorySchema.index({ isActive: 1, sortOrder: 1 });

// Method to update post count
ForumCategorySchema.methods.updatePostCount = async function() {
  const ForumPostModel = mongoose.model('ForumPostModel');
  const count = await ForumPostModel.countDocuments({ 
    category: this.slug, 
    status: 'active' 
  });
  this.postCount = count;
  return this.save();
};

// Method to update comment count
ForumCategorySchema.methods.updateCommentCount = async function() {
  const ForumPostModel = mongoose.model('ForumPostModel');
  const ForumCommentModel = mongoose.model('ForumCommentModel');
  
  // Get all posts in this category
  const posts = await ForumPostModel.find({ 
    category: this.slug, 
    status: 'active' 
  }).select('_id');
  
  const postIds = posts.map(post => post._id);
  
  // Count comments for these posts
  const count = await ForumCommentModel.countDocuments({ 
    postId: { $in: postIds }, 
    status: 'active' 
  });
  
  this.commentCount = count;
  return this.save();
};

// Static method to get category statistics
ForumCategorySchema.statics.getCategoryStats = async function() {
  return await this.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        totalCategories: { $sum: 1 },
        totalPosts: { $sum: "$postCount" },
        totalComments: { $sum: "$commentCount" }
      }
    }
  ]);
};

const ForumCategoryModel = mongoose.model("ForumCategoryModel", ForumCategorySchema);

export { ForumCategoryModel };
