import { ForumPostModel } from "./ForumPostModel.js";
import { ForumCommentModel } from "./ForumCommentModel.js";
import { ForumCategoryModel } from "./ForumCategoryModel.js";

// ==================== POST CONTROLLERS ====================

// Create a new forum post
const createPostController = async (req, res) => {
  try {
    const { title, content, category, tags, relatedStocks, marketSentiment } = req.body;
    const userId = req.user.id;

    if (!title || !content || !category) {
      return res.status(400).json({ 
        message: "Title, content, and category are required" 
      });
    }

    // Validate category exists
    const categoryExists = await ForumCategoryModel.findOne({ 
      slug: category, 
      isActive: true 
    });
    
    if (!categoryExists) {
      return res.status(400).json({ 
        message: "Invalid category" 
      });
    }

    const newPost = await ForumPostModel.create({
      userId,
      title,
      content,
      category,
      tags: tags || [],
      relatedStocks: relatedStocks || [],
      marketSentiment: marketSentiment || "neutral"
    });

    // Update category post count
    await categoryExists.updatePostCount();

    return res.status(201).json({
      message: "Post created successfully",
      post: newPost
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error creating post: " + error.message 
    });
  }
};

// Get all posts with filters and pagination
const getAllPostsController = async (req, res) => {
  try {
    const { 
      category, 
      page = 1, 
      limit = 10, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      search,
      marketSentiment,
      userId
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    let query = { status: 'active' };

    // Apply filters
    if (category) query.category = category;
    if (marketSentiment) query.marketSentiment = marketSentiment;
    if (userId) query.userId = userId;

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const posts = await ForumPostModel.find(query)
      .populate('userId', 'name email')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await ForumPostModel.countDocuments(query);

    return res.status(200).json({
      message: "Posts retrieved successfully",
      posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalPosts: total,
        hasNext: skip + posts.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving posts: " + error.message 
    });
  }
};

// Get post by ID with comments
const getPostByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await ForumPostModel.findById(id)
      .populate('userId', 'name email');

    if (!post || post.status === 'deleted') {
      return res.status(404).json({ 
        message: "Post not found" 
      });
    }

    // Increment view count
    await post.incrementViews();

    // Get comments for this post
    const comments = await ForumCommentModel.find({ 
      postId: id, 
      status: 'active',
      parentCommentId: null // Only top-level comments
    })
    .populate('userId', 'name email')
    .sort({ createdAt: 1 });

    return res.status(200).json({
      message: "Post retrieved successfully",
      post,
      comments
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving post: " + error.message 
    });
  }
};

// Update post
const updatePostController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const post = await ForumPostModel.findOne({ 
      _id: id, 
      userId, 
      status: 'active' 
    });

    if (!post) {
      return res.status(404).json({ 
        message: "Post not found or you don't have permission to edit" 
      });
    }

    // Update allowed fields
    const allowedFields = ['title', 'content', 'category', 'tags', 'relatedStocks', 'marketSentiment'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    const updatedPost = await ForumPostModel.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: "Post updated successfully",
      post: updatedPost
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error updating post: " + error.message 
    });
  }
};

// Delete post (soft delete)
const deletePostController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await ForumPostModel.findOne({ 
      _id: id, 
      userId, 
      status: 'active' 
    });

    if (!post) {
      return res.status(404).json({ 
        message: "Post not found or you don't have permission to delete" 
      });
    }

    // Soft delete
    post.status = 'deleted';
    await post.save();

    return res.status(200).json({
      message: "Post deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error deleting post: " + error.message 
    });
  }
};

// Like/Dislike post
const togglePostLikeController = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'like' or 'dislike'

    if (!['like', 'dislike'].includes(action)) {
      return res.status(400).json({ 
        message: "Invalid action. Use 'like' or 'dislike'" 
      });
    }

    const post = await ForumPostModel.findById(id);
    if (!post || post.status === 'deleted') {
      return res.status(404).json({ 
        message: "Post not found" 
      });
    }

    await post.toggleLike(req.user.id, action);

    return res.status(200).json({
      message: `Post ${action}d successfully`,
      likes: post.likes,
      dislikes: post.dislikes
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error updating post reaction: " + error.message 
    });
  }
};

// ==================== COMMENT CONTROLLERS ====================

// Create a new comment
const createCommentController = async (req, res) => {
  try {
    const { postId, content, parentCommentId, marketSentiment } = req.body;
    const userId = req.user.id;

    if (!postId || !content) {
      return res.status(400).json({ 
        message: "Post ID and content are required" 
      });
    }

    // Check if post exists
    const post = await ForumPostModel.findById(postId);
    if (!post || post.status === 'deleted') {
      return res.status(404).json({ 
        message: "Post not found" 
      });
    }

    // Calculate depth if replying to another comment
    let depth = 0;
    if (parentCommentId) {
      const parentComment = await ForumCommentModel.findById(parentCommentId);
      if (!parentComment) {
        return res.status(404).json({ 
          message: "Parent comment not found" 
        });
      }
      depth = parentComment.depth + 1;
      
      if (depth > 3) {
        return res.status(400).json({ 
          message: "Maximum comment depth exceeded" 
        });
      }
    }

    const newComment = await ForumCommentModel.create({
      postId,
      userId,
      content,
      parentCommentId: parentCommentId || null,
      depth,
      marketSentiment: marketSentiment || "neutral"
    });

    // Update post comment count
    await post.updateCommentCount();

    // Update parent comment reply count if applicable
    if (parentCommentId) {
      const parentComment = await ForumCommentModel.findById(parentCommentId);
      await parentComment.updateReplyCount();
    }

    return res.status(201).json({
      message: "Comment created successfully",
      comment: newComment
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error creating comment: " + error.message 
    });
  }
};

// Get comments for a post
const getCommentsController = async (req, res) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const comments = await ForumCommentModel.find({ 
      postId, 
      status: 'active',
      parentCommentId: null // Only top-level comments
    })
    .populate('userId', 'name email')
    .sort({ createdAt: 1 })
    .limit(parseInt(limit))
    .skip(skip);

    const total = await ForumCommentModel.countDocuments({ 
      postId, 
      status: 'active',
      parentCommentId: null 
    });

    return res.status(200).json({
      message: "Comments retrieved successfully",
      comments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalComments: total,
        hasNext: skip + comments.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving comments: " + error.message 
    });
  }
};

// Update comment
const updateCommentController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { content, marketSentiment } = req.body;

    const comment = await ForumCommentModel.findOne({ 
      _id: id, 
      userId, 
      status: 'active' 
    });

    if (!comment) {
      return res.status(404).json({ 
        message: "Comment not found or you don't have permission to edit" 
      });
    }

    const updates = {};
    if (content !== undefined) updates.content = content;
    if (marketSentiment !== undefined) updates.marketSentiment = marketSentiment;

    const updatedComment = await ForumCommentModel.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: "Comment updated successfully",
      comment: updatedComment
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error updating comment: " + error.message 
    });
  }
};

// Delete comment
const deleteCommentController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const comment = await ForumCommentModel.findOne({ 
      _id: id, 
      userId, 
      status: 'active' 
    });

    if (!comment) {
      return res.status(404).json({ 
        message: "Comment not found or you don't have permission to delete" 
      });
    }

    // Soft delete
    comment.status = 'deleted';
    await comment.save();

    // Update post comment count
    const post = await ForumPostModel.findById(comment.postId);
    await post.updateCommentCount();

    return res.status(200).json({
      message: "Comment deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error deleting comment: " + error.message 
    });
  }
};

// ==================== CATEGORY CONTROLLERS ====================

// Get all categories
const getCategoriesController = async (req, res) => {
  try {
    const categories = await ForumCategoryModel.find({ 
      isActive: true 
    })
    .sort({ sortOrder: 1, name: 1 });

    return res.status(200).json({
      message: "Categories retrieved successfully",
      categories
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving categories: " + error.message 
    });
  }
};

// Get category statistics
const getCategoryStatsController = async (req, res) => {
  try {
    const stats = await ForumCategoryModel.getCategoryStats();
    
    return res.status(200).json({
      message: "Category statistics retrieved successfully",
      stats: stats[0] || {
        totalCategories: 0,
        totalPosts: 0,
        totalComments: 0
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving category statistics: " + error.message 
    });
  }
};

// ==================== SEARCH CONTROLLERS ====================

// Search posts
const searchPostsController = async (req, res) => {
  try {
    const { q, category, marketSentiment, page = 1, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ 
        message: "Search query must be at least 2 characters long" 
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    let query = { 
      status: 'active',
      $text: { $search: q }
    };

    if (category) query.category = category;
    if (marketSentiment) query.marketSentiment = marketSentiment;

    const posts = await ForumPostModel.find(query)
      .populate('userId', 'name email')
      .sort({ score: { $meta: 'textScore' } })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await ForumPostModel.countDocuments(query);

    return res.status(200).json({
      message: "Search completed successfully",
      posts,
      query: q,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalResults: total,
        hasNext: skip + posts.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error searching posts: " + error.message 
    });
  }
};

export {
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
};
