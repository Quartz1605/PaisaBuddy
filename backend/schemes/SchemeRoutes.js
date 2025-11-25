import { Router } from "express";
import {
  getAllSchemesController,
  getSchemeByIdController,
  searchSchemesController,
  getSchemesByCategoryController,
  getCategoriesController,
  getSchemeStatsController,
  getPopularSchemesController,
  getRecentSchemesController,
  toggleBookmarkController,
  seedSchemesController
} from "./SchemeController.js";

const SchemeRoutes = Router();

// ==================== CATEGORY ROUTES (Must come before /:id) ====================

// Get all categories (Public)
SchemeRoutes.get("/categories", getCategoriesController);

// Get schemes by category (Public)
SchemeRoutes.get("/categories/:category", getSchemesByCategoryController);

// ==================== SCHEME ROUTES ====================

// Get all schemes with filters (Public)
SchemeRoutes.get("/", getAllSchemesController);

// Search schemes (Public)
SchemeRoutes.get("/search", searchSchemesController);

// Get popular schemes (Public)
SchemeRoutes.get("/popular", getPopularSchemesController);

// Get recent schemes (Public)
SchemeRoutes.get("/recent", getRecentSchemesController);

// Get scheme by ID (Public) - Must come last to avoid conflicts
SchemeRoutes.get("/:id", getSchemeByIdController);

// ==================== STATISTICS ROUTES ====================

// Get scheme statistics (Public)
SchemeRoutes.get("/stats", getSchemeStatsController);

// ==================== INTERACTION ROUTES ====================

// Toggle bookmark (Public - for future user interaction)
SchemeRoutes.post("/:id/bookmark", toggleBookmarkController);

// ==================== ADMIN ROUTES ====================

// Seed schemes (Admin only - for development)
SchemeRoutes.post("/seed", seedSchemesController);

export { SchemeRoutes };
