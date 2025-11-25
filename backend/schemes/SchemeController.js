import { SchemeModel } from "./SchemeModel.js";
import { seedSchemesController } from "./seedController.js";

// Get all schemes with filters and pagination
const getAllSchemesController = async (req, res) => {
  try {
    const { 
      category, 
      page = 1, 
      limit = 10, 
      search,
      department,
      is_active,
      sortBy = 'view_count',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    let query = {};

    // Apply filters
    if (category) query.category = category;
    if (department) query.department = department;
    if (is_active !== undefined) {
      query.is_active = is_active === 'true';
    } else {
      // Default: show active schemes only
      query.is_active = true;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const schemes = await SchemeModel.find(query)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .select('-__v'); // Exclude version field

    const total = await SchemeModel.countDocuments(query);

    return res.status(200).json({
      message: "Schemes retrieved successfully",
      schemes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalSchemes: total,
        hasNext: skip + schemes.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving schemes: " + error.message 
    });
  }
};

// Get scheme by ID
const getSchemeByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const scheme = await SchemeModel.findById(id);

    if (!scheme) {
      return res.status(404).json({ 
        message: "Scheme not found" 
      });
    }

    // Increment view count
    await scheme.incrementViewCount();

    return res.status(200).json({
      message: "Scheme retrieved successfully",
      scheme
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving scheme: " + error.message 
    });
  }
};

// Search schemes
const searchSchemesController = async (req, res) => {
  try {
    const { q, category, department, page = 1, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ 
        message: "Search query must be at least 2 characters long" 
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    let query = { 
      is_active: true,
      $text: { $search: q }
    };

    if (category) query.category = category;
    if (department) query.department = department;

    const schemes = await SchemeModel.find(query)
      .sort({ score: { $meta: 'textScore' } })
      .limit(parseInt(limit))
      .skip(skip)
      .select('-__v');

    const total = await SchemeModel.countDocuments(query);

    return res.status(200).json({
      message: "Search completed successfully",
      schemes,
      query: q,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalResults: total,
        hasNext: skip + schemes.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error searching schemes: " + error.message 
    });
  }
};

// Get schemes by category
const getSchemesByCategoryController = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const schemes = await SchemeModel.find({ 
      category, 
      is_active: true 
    })
    .sort({ view_count: -1 })
    .limit(parseInt(limit))
    .skip(skip)
    .select('-__v');

    const total = await SchemeModel.countDocuments({ 
      category, 
      is_active: true 
    });

    return res.status(200).json({
      message: `Schemes in ${category} category retrieved successfully`,
      category,
      schemes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalSchemes: total,
        hasNext: skip + schemes.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving schemes by category: " + error.message 
    });
  }
};

// Get all categories
const getCategoriesController = async (req, res) => {
  try {
    const categories = await SchemeModel.distinct('category', { is_active: true });
    
    const categoryStats = await SchemeModel.getSchemesByCategory();

    return res.status(200).json({
      message: "Categories retrieved successfully",
      categories,
      categoryStats
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving categories: " + error.message 
    });
  }
};

// Get scheme statistics
const getSchemeStatsController = async (req, res) => {
  try {
    const stats = await SchemeModel.getSchemeStats();
    
    return res.status(200).json({
      message: "Scheme statistics retrieved successfully",
      stats: stats[0] || {
        totalSchemes: 0,
        totalViews: 0,
        totalBookmarks: 0,
        averageViews: 0
      }
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving scheme statistics: " + error.message 
    });
  }
};

// Get popular schemes (most viewed)
const getPopularSchemesController = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const schemes = await SchemeModel.find({ is_active: true })
      .sort({ view_count: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    return res.status(200).json({
      message: "Popular schemes retrieved successfully",
      schemes
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving popular schemes: " + error.message 
    });
  }
};

// Get recent schemes (newly added)
const getRecentSchemesController = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const schemes = await SchemeModel.find({ is_active: true })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    return res.status(200).json({
      message: "Recent schemes retrieved successfully",
      schemes
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving recent schemes: " + error.message 
    });
  }
};

// Toggle bookmark (for future user interaction)
const toggleBookmarkController = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'add' or 'remove'

    if (!['add', 'remove'].includes(action)) {
      return res.status(400).json({ 
        message: "Invalid action. Use 'add' or 'remove'" 
      });
    }

    const scheme = await SchemeModel.findById(id);
    if (!scheme) {
      return res.status(404).json({ 
        message: "Scheme not found" 
      });
    }

    await scheme.toggleBookmark(action);

    return res.status(200).json({
      message: `Scheme ${action === 'add' ? 'bookmarked' : 'unbookmarked'} successfully`,
      bookmarkCount: scheme.bookmark_count
    });

  } catch (error) {
    return res.status(500).json({ 
      message: "Error updating bookmark: " + error.message 
    });
  }
};

export {
  getAllSchemesController,
  getSchemeByIdController,
  searchSchemesController,
  getSchemesByCategoryController,
  getCategoriesController,
  getSchemeStatsController,
  getPopularSchemesController,
  getRecentSchemesController,
  toggleBookmarkController,
  seedSchemesController
};
