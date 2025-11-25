import { Router } from "express";
import {
  getAllQuestionsController,
  getQuestionByIdController,
  createQuestionController,
  updateQuestionController,
  deleteQuestionController,
  submitQuizController,
  getRandomQuestionsController,
  getQuickQuizController,
  getCategoryQuizController
} from "./QuizController.js";

const QuizRoutes = Router();

// Get all questions with optional filters
QuizRoutes.get("/questions", getAllQuestionsController);

// Get random questions for quiz
QuizRoutes.get("/questions/random", getRandomQuestionsController);

// Get exactly 5 random questions for quick quiz
QuizRoutes.get("/quick-quiz", getQuickQuizController);

// Get 5 questions from a specific category
QuizRoutes.get("/category/:category", getCategoryQuizController);

// Get question by ID
QuizRoutes.get("/questions/:id", getQuestionByIdController);

// Create new question
QuizRoutes.post("/questions", createQuestionController);

// Update question
QuizRoutes.put("/questions/:id", updateQuestionController);

// Delete question
QuizRoutes.delete("/questions/:id", deleteQuestionController);

// Submit quiz answers
QuizRoutes.post("/submit", submitQuizController);

export { QuizRoutes };