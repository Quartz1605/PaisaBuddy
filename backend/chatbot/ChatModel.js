import mongoose from "mongoose";

const Schema = mongoose.Schema;

const ChatModelSchema = new Schema({

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserModel",
    required: [true, "User ID is required"]
  },

  sessionId: {
    type: String,
    required: [true, "Session ID is required"],
    index: true
  },

  messages: [{
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    messageType: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text"
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    }
  }],

  title: {
    type: String,
    maxLength: [100, "Title cannot exceed 100 characters"]
  },

  category: {
    type: String,
    enum: ["general", "financial", "budget", "goals", "investment", "savings", "other"],
    default: "general"
  },

  isActive: {
    type: Boolean,
    default: true
  },

  lastActivity: {
    type: Date,
    default: Date.now
  },

  totalMessages: {
    type: Number,
    default: 0
  }

}, {
  timestamps: true
});

// Index for efficient queries
ChatModelSchema.index({ userId: 1, sessionId: 1 });
ChatModelSchema.index({ userId: 1, lastActivity: -1 });
ChatModelSchema.index({ userId: 1, isActive: 1 });

// Method to add a message
ChatModelSchema.methods.addMessage = function(role, content, messageType = "text", metadata = {}) {
  this.messages.push({
    role,
    content,
    messageType,
    metadata,
    timestamp: new Date()
  });
  this.totalMessages += 1;
  this.lastActivity = new Date();
  return this.save();
};

// Method to get conversation history for Gemini
ChatModelSchema.methods.getConversationHistory = function() {
  return this.messages.map(msg => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{
      text: msg.content
    }]
  }));
};

// Method to get recent messages
ChatModelSchema.methods.getRecentMessages = function(limit = 10) {
  return this.messages
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
};

const ChatModel = mongoose.model("ChatModel", ChatModelSchema);

export { ChatModel };
