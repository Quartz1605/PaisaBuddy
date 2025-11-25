import mongoose from "mongoose";

const Schema = mongoose.Schema;

const GoalSchema = new Schema({

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserModel",
    required: [true, "User ID is required"]
  },

  title: {
    type: String,
    required: [true, "Goal title is required"],
    maxLength: [100, "Goal title cannot exceed 100 characters"]
  },

  targetAmount: {
    type: Number,
    required: [true, "Target amount is required"],
    min: [1, "Target amount must be greater than 0"]
  },

  currentAmount: {
    type: Number,
    default: 0,
    min: [0, "Current amount cannot be negative"]
  },

  deadline: {
    type: Date,
    required: [true, "Deadline is required"]
  },

  category: {
    type: String,
    required: [true, "Category is required"],
    enum: ["savings", "shopping", "travel", "education", "healthcare", "emergency", "investment", "other"]
  },

  description: {
    type: String,
    maxLength: [500, "Description cannot exceed 500 characters"]
  },

  status: {
    type: String,
    enum: ["active", "completed", "overdue", "paused"],
    default: "active"
  },

  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },

  isRecurring: {
    type: Boolean,
    default: false
  },

  recurringAmount: {
    type: Number,
    min: [0, "Recurring amount cannot be negative"]
  },

  recurringFrequency: {
    type: String,
    enum: ["daily", "weekly", "monthly", "yearly"]
  },

  // Track goal contributions
  contributions: [{
    amount: {
      type: Number,
      required: true,
      min: [0, "Contribution amount must be positive"]
    },
    date: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      maxLength: [200, "Contribution description cannot exceed 200 characters"]
    }
  }]

}, {
  timestamps: true
});

// Index for efficient queries
GoalSchema.index({ userId: 1, status: 1 });
GoalSchema.index({ userId: 1, deadline: 1 });
GoalSchema.index({ userId: 1, category: 1 });

// Virtual for progress percentage
GoalSchema.virtual('progressPercentage').get(function() {
  if (this.targetAmount === 0) return 0;
  return Math.round((this.currentAmount / this.targetAmount) * 100);
});

// Virtual for days remaining
GoalSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  const diffTime = deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for status based on deadline and completion
GoalSchema.virtual('computedStatus').get(function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  
  if (this.currentAmount >= this.targetAmount) {
    return "completed";
  } else if (now > deadline) {
    return "overdue";
  } else {
    return "active";
  }
});

// Method to add contribution
GoalSchema.methods.addContribution = function(amount, description = "") {
  this.currentAmount += amount;
  this.contributions.push({
    amount,
    description,
    date: new Date()
  });
  
  // Update status based on new amount
  if (this.currentAmount >= this.targetAmount) {
    this.status = "completed";
  }
  
  return this.save();
};

// Method to calculate remaining amount
GoalSchema.methods.getRemainingAmount = function() {
  return Math.max(0, this.targetAmount - this.currentAmount);
};

const GoalModel = mongoose.model("GoalModel", GoalSchema);

export { GoalModel };
