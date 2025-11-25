import { Router } from "express";
import {
  createGoalController,
  getGoalsController,
  getGoalByIdController,
  updateGoalController,
  deleteGoalController,
  addMoneyToGoalController,
  getGoalProgressController,
  getGoalsByStatusController
} from "./GoalController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const GoalRoutes = Router();

// Goal CRUD operations - All protected routes
GoalRoutes.post("/goals", authMiddleware, createGoalController);
GoalRoutes.get("/goals", authMiddleware, getGoalsController);
GoalRoutes.get("/goals/:id", authMiddleware, getGoalByIdController);
GoalRoutes.put("/goals/:id", authMiddleware, updateGoalController);
GoalRoutes.delete("/goals/:id", authMiddleware, deleteGoalController);

// Goal actions - All protected routes
GoalRoutes.post("/goals/:id/add-money", authMiddleware, addMoneyToGoalController);

// Goal analytics - All protected routes
GoalRoutes.get("/progress", authMiddleware, getGoalProgressController);
GoalRoutes.get("/goals/status/:status", authMiddleware, getGoalsByStatusController);

export { GoalRoutes };
