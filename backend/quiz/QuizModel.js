import mongoose from "mongoose";

const Schema = mongoose.Schema;

const QuizSchema = new Schema({

  question: {
    type: String,
    required: [true, "Question is required."]
  },

  options: {
    type: [String],
    required: [true, "Options are required"],
    validate: {
      validator: function(options) {
        return options.length === 4;
      },
      message: "Exactly 4 options are required"
    }
  },

  answer: {
    type: Number,
    required: [true, "Answer index is required"],
    min: 0,
    max: 3
  },

  category: {
    type: String,
    required: [true, "Category is required"],
    enum: ["investments", "savings", "budgeting", "credit", "insurance"]
  },

  explanation: {
    type: String,
    required: [true, "Explanation is required"]
  },

  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    default: "medium"
  }

}, {
  timestamps: true
});

const QuizModel = mongoose.model("QuizModel", QuizSchema);

export { QuizModel };
