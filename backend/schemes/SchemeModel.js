import mongoose from "mongoose";

const Schema = mongoose.Schema;

const SchemeSchema = new Schema({

  name: {
    type: String,
    required: [true, "Scheme name is required"],
    unique: true,
    trim: true,
    maxLength: [200, "Scheme name cannot exceed 200 characters"]
  },

  description: {
    type: String,
    required: [true, "Scheme description is required"],
    maxLength: [2000, "Description cannot exceed 2000 characters"]
  },

  latest_stats: {
    type: Schema.Types.Mixed,
    default: {}
  },

  valid_link: {
    type: String,
    required: [true, "Valid link is required"],
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: "Valid link must be a proper URL"
    }
  },

  // Additional fields for better organization
  category: {
    type: String,
    enum: [
      "financial-inclusion",
      "insurance",
      "pension",
      "loans",
      "agriculture",
      "housing",
      "savings",
      "social-welfare",
      "entrepreneurship"
    ],
    required: [true, "Category is required"]
  },

  eligibility_criteria: {
    type: String,
    maxLength: [1000, "Eligibility criteria cannot exceed 1000 characters"]
  },

  benefits: {
    type: [String],
    default: []
  },

  // Scheme status and validity
  is_active: {
    type: Boolean,
    default: true
  },

  launch_date: {
    type: Date,
    default: Date.now
  },

  validity_period: {
    start_date: Date,
    end_date: Date
  },

  // Interest rates and financial details
  interest_rate: {
    type: Number,
    min: 0,
    max: 100
  },

  minimum_investment: {
    type: Number,
    min: 0
  },

  maximum_investment: {
    type: Number,
    min: 0
  },

  // Government department
  department: {
    type: String,
    default: "Ministry of Finance"
  },

  // Tags for better searchability
  tags: [{
    type: String,
    maxLength: [50, "Tag cannot exceed 50 characters"],
    trim: true
  }],

  // Popularity metrics
  view_count: {
    type: Number,
    default: 0
  },

  bookmark_count: {
    type: Number,
    default: 0
  }

}, {
  timestamps: true
});

// Indexes for efficient queries
SchemeSchema.index({ name: 1 });
SchemeSchema.index({ category: 1 });
SchemeSchema.index({ is_active: 1 });
SchemeSchema.index({ department: 1 });
SchemeSchema.index({ tags: 1 });

// Text search index
SchemeSchema.index({ 
  name: "text", 
  description: "text", 
  tags: "text" 
});

// Virtual for scheme age
SchemeSchema.virtual('scheme_age').get(function() {
  const now = new Date();
  const launch = new Date(this.launch_date);
  const diffTime = now - launch;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for validity status
SchemeSchema.virtual('is_valid').get(function() {
  if (!this.validity_period) return true;
  
  const now = new Date();
  const start = new Date(this.validity_period.start_date);
  const end = new Date(this.validity_period.end_date);
  
  return now >= start && now <= end;
});

// Method to increment view count
SchemeSchema.methods.incrementViewCount = function() {
  this.view_count += 1;
  return this.save();
};

// Method to toggle bookmark count
SchemeSchema.methods.toggleBookmark = function(action) {
  if (action === 'add') {
    this.bookmark_count += 1;
  } else if (action === 'remove') {
    this.bookmark_count = Math.max(0, this.bookmark_count - 1);
  }
  return this.save();
};

// Static method to get scheme statistics
SchemeSchema.statics.getSchemeStats = async function() {
  return await this.aggregate([
    { $match: { is_active: true } },
    {
      $group: {
        _id: null,
        totalSchemes: { $sum: 1 },
        totalViews: { $sum: "$view_count" },
        totalBookmarks: { $sum: "$bookmark_count" },
        averageViews: { $avg: "$view_count" }
      }
    }
  ]);
};

// Static method to get schemes by category
SchemeSchema.statics.getSchemesByCategory = async function() {
  return await this.aggregate([
    { $match: { is_active: true } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        schemes: { $push: { name: "$name", view_count: "$view_count" } }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

const SchemeModel = mongoose.model("SchemeModel", SchemeSchema);

export { SchemeModel };
