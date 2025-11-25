import { TransactionModel } from "./TransactionModel.js";

// Add new transaction
const addTransactionController = async (req, res) => {
  try {
    const { type, amount, category, description, date, tags, isRecurring, recurringFrequency } = req.body;
    const userId = req.user.id; // User ID comes from auth middleware

    if (!type || !amount || !category || !description) {
      return res.status(400).json({ message: "Type, amount, category, and description are required" });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be positive" });
    }

    const transaction = await TransactionModel.create({
      userId,
      type,
      amount,
      category,
      description,
      date: date ? new Date(date) : new Date(),
      tags: tags || [],
      isRecurring: isRecurring || false,
      recurringFrequency: isRecurring ? recurringFrequency : undefined
    });

    return res.status(201).json({
      message: "Transaction added successfully",
      transaction
    });

  } catch (e) {
    return res.status(500).json({ message: "Error adding transaction: " + e });
  }
};

// Get all transactions for a user
const getTransactionsController = async (req, res) => {
  try {
    const userId = req.user.id; // User ID comes from auth middleware
    const { type, category, startDate, endDate, limit = 50, page = 1 } = req.query;

    let query = { userId };

    if (type) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const transactions = await TransactionModel.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await TransactionModel.countDocuments(query);

    return res.status(200).json({
      message: "Transactions retrieved successfully",
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalTransactions: total,
        hasNext: skip + transactions.length < total,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving transactions: " + e });
  }
};

// Get transaction by ID
const getTransactionByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // User ID comes from auth middleware

    const transaction = await TransactionModel.findOne({ _id: id, userId });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction retrieved successfully",
      transaction
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving transaction: " + e });
  }
};

// Update transaction
const updateTransactionController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // User ID comes from auth middleware
    const updateData = req.body;

    if (updateData.amount && updateData.amount <= 0) {
      return res.status(400).json({ message: "Amount must be positive" });
    }

    const transaction = await TransactionModel.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction updated successfully",
      transaction
    });

  } catch (e) {
    return res.status(500).json({ message: "Error updating transaction: " + e });
  }
};

// Delete transaction
const deleteTransactionController = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // User ID comes from auth middleware

    const transaction = await TransactionModel.findOneAndDelete({ _id: id, userId });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({
      message: "Transaction deleted successfully"
    });

  } catch (e) {
    return res.status(500).json({ message: "Error deleting transaction: " + e });
  }
};

// Get budget summary (total income, expenses, balance)
const getBudgetSummaryController = async (req, res) => {
  try {
    const userId = req.user.id; // User ID comes from auth middleware
    const { startDate, endDate } = req.query;

    // Default to current month if no dates provided
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const query = { userId, date: { $gte: start, $lte: end } };

    const [incomeResult, expenseResult] = await Promise.all([
      TransactionModel.aggregate([
        { $match: { ...query, type: "income" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      TransactionModel.aggregate([
        { $match: { ...query, type: "expense" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ])
    ]);

    const totalIncome = incomeResult[0]?.total || 0;
    const totalExpenses = expenseResult[0]?.total || 0;
    const netBalance = totalIncome - totalExpenses;

    return res.status(200).json({
      message: "Budget summary retrieved successfully",
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
        period: {
          startDate: start,
          endDate: end
        },
        status: netBalance >= 0 ? "surplus" : "deficit"
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving budget summary: " + e });
  }
};

// Get category-wise breakdown
const getCategoryBreakdownController = async (req, res) => {
  try {
    const userId = req.user.id; // User ID comes from auth middleware
    const { type, startDate, endDate } = req.query;

    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date(now.getFullYear(), now.getMonth() + 1, 0);

    let matchQuery = { userId, date: { $gte: start, $lte: end } };
    if (type) {
      matchQuery.type = type;
    }

    const breakdown = await TransactionModel.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
          averageAmount: { $avg: "$amount" }
        }
      },
      { $sort: { totalAmount: -1 } }
    ]);

    return res.status(200).json({
      message: "Category breakdown retrieved successfully",
      breakdown,
      period: {
        startDate: start,
        endDate: end
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving category breakdown: " + e });
  }
};

// Get recent transactions (for portfolio)
const getRecentTransactionsController = async (req, res) => {
  try {
    const userId = req.user.id; // User ID comes from auth middleware
    const { limit = 10 } = req.query;

    const transactions = await TransactionModel.find({ userId })
      .sort({ date: -1 })
      .limit(parseInt(limit));

    return res.status(200).json({
      message: "Recent transactions retrieved successfully",
      transactions
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving recent transactions: " + e });
  }
};

// Get user's total expenses and net balance (portfolio overview)
const getExpensesAndBalanceController = async (req, res) => {
  try {
    const userId = req.user.id; // User ID comes from auth middleware
    const { startDate, endDate } = req.query;

    // Default to current month if no dates provided
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const query = { userId, date: { $gte: start, $lte: end } };

    const [incomeResult, expenseResult] = await Promise.all([
      TransactionModel.aggregate([
        { $match: { ...query, type: "income" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      TransactionModel.aggregate([
        { $match: { ...query, type: "expense" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ])
    ]);

    const totalIncome = incomeResult[0]?.total || 0;
    const totalExpenses = expenseResult[0]?.total || 0;
    const netBalance = totalIncome - totalExpenses;

    return res.status(200).json({
      message: "Expenses and balance retrieved successfully",
      data: {
        totalExpenses,
        netBalance,
        totalIncome,
        period: {
          startDate: start,
          endDate: end,
          periodName: startDate && endDate ? "Custom Period" : "This Month"
        },
        status: netBalance >= 0 ? "surplus" : "deficit",
        balanceStatus: netBalance >= 0 ? "Surplus" : "Deficit"
      }
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving expenses and balance: " + e });
  }
};

export {
  addTransactionController,
  getTransactionsController,
  getTransactionByIdController,
  updateTransactionController,
  deleteTransactionController,
  getBudgetSummaryController,
  getCategoryBreakdownController,
  getRecentTransactionsController,
  getExpensesAndBalanceController
};