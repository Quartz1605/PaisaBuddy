import { Router } from "express";
import {
  addTransactionController,
  getTransactionsController,
  getTransactionByIdController,
  updateTransactionController,
  deleteTransactionController,
  getBudgetSummaryController,
  getCategoryBreakdownController,
  getRecentTransactionsController,
  getExpensesAndBalanceController
} from "./BudgetController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const BudgetRoutes = Router();

// Transaction CRUD operations - All protected routes
BudgetRoutes.post("/transactions", authMiddleware, addTransactionController);
BudgetRoutes.get("/transactions", authMiddleware, getTransactionsController);
BudgetRoutes.get("/transactions/:id", authMiddleware, getTransactionByIdController);
BudgetRoutes.put("/transactions/:id", authMiddleware, updateTransactionController);
BudgetRoutes.delete("/transactions/:id", authMiddleware, deleteTransactionController);

// Analytics and summaries - All protected routes
BudgetRoutes.get("/summary", authMiddleware, getBudgetSummaryController);
BudgetRoutes.get("/breakdown", authMiddleware, getCategoryBreakdownController);
BudgetRoutes.get("/recent", authMiddleware, getRecentTransactionsController);
BudgetRoutes.get("/overview", authMiddleware, getExpensesAndBalanceController);

export { BudgetRoutes };
