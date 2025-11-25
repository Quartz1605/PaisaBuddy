import { GoalModel } from "./GoalModel.js";

// Create new financial goal
const createGoalController = async (req, res) => {
  try {
    const { title, targetAmount, deadline, category, description, priority, isRecurring, recurringAmount, recurringFrequency } = req.body;
    const userId = req.user.id;

    if (!title || !targetAmount || !deadline || !category) {
      return res.status(400).json({ message: "Title, target amount, deadline, and category are required" });
    }

    if (targetAmount <= 0) {
      return res.status(400).json({ message: "Target amount must be greater than 0" });
    }

    const goal = await GoalModel.create({
      userId,
      title,
      targetAmount,
      deadline: new Date(deadline),
      category,
      description: description || "",
      priority: priority || "medium",
      isRecurring: isRecurring || false,
      recurringAmount: isRecurring ? recurringAmount : undefined,
      recurringFrequency: isRecurring ? recurringFrequency : undefined
    });

    return res.status(201).json({
      message: "Goal created successfully",
      goal
    });

  } catch (e) {
    return res.status(500).json({ message: "Error creating goal: " + e });
  }
};

// Get all goals for a user
const getGoalsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, category, priority, limit = 50, page = 1 } = req.query;

    let query = { userId };

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (priority) {
      query.priority = priority;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const goals = await GoalModel.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await GoalModel.countDocuments(query);

    // Add computed fields to each goal
    const goalsWithComputed = goals.map(goal => ({
      ...goal.toObject(),
      progressPercentage: goal.progressPercentage,
      daysRemaining: goal.daysRemaining,
      computedStatus: goal.computedStatus,
      remainingAmount: goal.getRemainingAmount()
    }));

    return res.status(200).json({
      message: "Goals retrieved successfully",
      goals: goalsWithComputed,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalGoals: total,
        hasNext: skip + goals.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving goals: " + e });
  }
};

// Get goal by ID
const getGoalByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const goal = await GoalModel.findOne({ _id: id, userId });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const goalWithComputed = {
      ...goal.toObject(),
      progressPercentage: goal.progressPercentage,
      daysRemaining: goal.daysRemaining,
      computedStatus: goal.computedStatus,
      remainingAmount: goal.getRemainingAmount()
    };

    return res.status(200).json({
      message: "Goal retrieved successfully",
      goal: goalWithComputed
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving goal: " + e });
  }
};

// Update goal
const updateGoalController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    if (updateData.targetAmount && updateData.targetAmount <= 0) {
      return res.status(400).json({ message: "Target amount must be greater than 0" });
    }

    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline);
    }

    const goal = await GoalModel.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const goalWithComputed = {
      ...goal.toObject(),
      progressPercentage: goal.progressPercentage,
      daysRemaining: goal.daysRemaining,
      computedStatus: goal.computedStatus,
      remainingAmount: goal.getRemainingAmount()
    };

    return res.status(200).json({
      message: "Goal updated successfully",
      goal: goalWithComputed
    });

  } catch (e) {
    return res.status(500).json({ message: "Error updating goal: " + e });
  }
};

// Delete goal
const deleteGoalController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const goal = await GoalModel.findOneAndDelete({ _id: id, userId });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    return res.status(200).json({
      message: "Goal deleted successfully"
    });

  } catch (e) {
    return res.status(500).json({ message: "Error deleting goal: " + e });
  }
};

// Add money to goal
const addMoneyToGoalController = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, description } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    const goal = await GoalModel.findOne({ _id: id, userId });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    if (goal.status === "completed") {
      return res.status(400).json({ message: "Cannot add money to completed goal" });
    }

    await goal.addContribution(amount, description || "");

    const updatedGoal = await GoalModel.findById(id);
    const goalWithComputed = {
      ...updatedGoal.toObject(),
      progressPercentage: updatedGoal.progressPercentage,
      daysRemaining: updatedGoal.daysRemaining,
      computedStatus: updatedGoal.computedStatus,
      remainingAmount: updatedGoal.getRemainingAmount()
    };

    return res.status(200).json({
      message: "Money added to goal successfully",
      goal: goalWithComputed
    });

  } catch (e) {
    return res.status(500).json({ message: "Error adding money to goal: " + e });
  }
};

// Get goal progress summary
const getGoalProgressController = async (req, res) => {
  try {
    const userId = req.user.id;

    const goals = await GoalModel.find({ userId });

    const summary = {
      totalGoals: goals.length,
      activeGoals: goals.filter(g => g.status === "active").length,
      completedGoals: goals.filter(g => g.status === "completed").length,
      overdueGoals: goals.filter(g => g.status === "overdue").length,
      totalTargetAmount: goals.reduce((sum, goal) => sum + goal.targetAmount, 0),
      totalCurrentAmount: goals.reduce((sum, goal) => sum + goal.currentAmount, 0),
      totalRemainingAmount: goals.reduce((sum, goal) => sum + goal.getRemainingAmount(), 0),
      averageProgress: goals.length > 0 ? Math.round(goals.reduce((sum, goal) => sum + goal.progressPercentage, 0) / goals.length) : 0
    };

    return res.status(200).json({
      message: "Goal progress summary retrieved successfully",
      summary
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving goal progress: " + e });
  }
};

// Get goals by status
const getGoalsByStatusController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.params;

    const validStatuses = ["active", "completed", "overdue", "paused"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status. Valid statuses are: " + validStatuses.join(", ") });
    }

    const goals = await GoalModel.find({ userId, status })
      .sort({ createdAt: -1 });

    const goalsWithComputed = goals.map(goal => ({
      ...goal.toObject(),
      progressPercentage: goal.progressPercentage,
      daysRemaining: goal.daysRemaining,
      computedStatus: goal.computedStatus,
      remainingAmount: goal.getRemainingAmount()
    }));

    return res.status(200).json({
      message: `${status} goals retrieved successfully`,
      goals: goalsWithComputed,
      count: goals.length
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving goals by status: " + e });
  }
};

export {
  createGoalController,
  getGoalsController,
  getGoalByIdController,
  updateGoalController,
  deleteGoalController,
  addMoneyToGoalController,
  getGoalProgressController,
  getGoalsByStatusController
};
