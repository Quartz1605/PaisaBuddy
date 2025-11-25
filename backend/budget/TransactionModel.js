import mongoose from "mongoose";

const Schema = mongoose.Schema;

const TransactionSchema = new Schema({

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserModel",
    required: [true, "User ID is required"]
  },

  type: {
    type: String,
    required: [true, "Transaction type is required"],
    enum: ["income", "expense"]
  },

  amount: {
    type: Number,
    required: [true, "Amount is required"],
    min: [0, "Amount must be positive"]
  },

  category: {
    type: String,
    required: [true, "Category is required"],
    enum: [
      // Income categories
      "salary", "freelance", "investment", "gift", "other",
      // Expense categories
      "food_dining", "transportation", "entertainment", "shopping", "bills_utilities",
      "healthcare", "education", "travel", "other"
    ]
  },

  description: {
    type: String,
    required: [true, "Description is required"],
    maxLength: [200, "Description cannot exceed 200 characters"]
  },

  date: {
    type: Date,
    required: [true, "Date is required"],
    default: Date.now
  },

  tags: [{
    type: String,
    maxLength: [20, "Tag cannot exceed 20 characters"]
  }],

  isRecurring: {
    type: Boolean,
    default: false
  },

  recurringFrequency: {
    type: String,
    enum: ["daily", "weekly", "monthly", "yearly"],
    required: function() {
      return this.isRecurring;
    }
  }

}, {
  timestamps: true
});

// Index for efficient queries
TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ userId: 1, type: 1, date: -1 });
TransactionSchema.index({ userId: 1, category: 1, date: -1 });

const TransactionModel = mongoose.model("TransactionModel", TransactionSchema);

export { TransactionModel };
