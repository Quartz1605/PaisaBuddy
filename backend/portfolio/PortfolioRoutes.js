import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  placeTradeController,
  getPositionsController,
  getSummaryController,
  getTransactionsController,
} from "./PortfolioController.js";

const PortfolioRoutes = Router();

// All routes require auth
PortfolioRoutes.use(authMiddleware);

PortfolioRoutes.post("/trade", placeTradeController);
PortfolioRoutes.get("/positions", getPositionsController);
PortfolioRoutes.get("/summary", getSummaryController);
PortfolioRoutes.get("/transactions", getTransactionsController);

export { PortfolioRoutes };
