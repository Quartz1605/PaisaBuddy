import { Router } from "express";
import {
  sendMessageController,
  getChatHistoryController,
  getChatSessionsController,
  deleteChatSessionController,
  clearAllChatsController,
  getChatStatsController
} from "./ChatController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const ChatRoutes = Router();

// Chat operations - All protected routes
ChatRoutes.post("/send", authMiddleware, sendMessageController);
ChatRoutes.get("/sessions", authMiddleware, getChatSessionsController);
ChatRoutes.get("/sessions/:sessionId", authMiddleware, getChatHistoryController);
ChatRoutes.delete("/sessions/:sessionId", authMiddleware, deleteChatSessionController);
ChatRoutes.delete("/clear-all", authMiddleware, clearAllChatsController);
ChatRoutes.get("/stats", authMiddleware, getChatStatsController);

export { ChatRoutes };
