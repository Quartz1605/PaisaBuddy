import { QuizModel } from "./QuizModel.js";

// Get all quiz questions
const getAllQuestionsController = async (req, res) => {
  try {
    const { category, difficulty, limit } = req.query;
    
    let query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    let questions = await QuizModel.find(query);
    
    if (limit) {
      const limitNum = parseInt(limit);
      questions = questions.slice(0, limitNum);
    }

    return res.status(200).json({
      message: "Questions retrieved successfully",
      count: questions.length,
      questions
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving questions: " + e });
  }
};

// Get question by ID
const getQuestionByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    
    const question = await QuizModel.findById(id);
    
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    return res.status(200).json({
      message: "Question retrieved successfully",
      question
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving question: " + e });
  }
};

// Create new question
const createQuestionController = async (req, res) => {
  try {
    const { question, options, answer, category, explanation, difficulty } = req.body;

    if (!question || !options || answer === undefined || !category || !explanation) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (options.length !== 4) {
      return res.status(400).json({ message: "Exactly 4 options are required" });
    }

    if (answer < 0 || answer > 3) {
      return res.status(400).json({ message: "Answer must be between 0 and 3" });
    }

    const newQuestion = await QuizModel.create({
      question,
      options,
      answer,
      category,
      explanation,
      difficulty: difficulty || "medium"
    });

    return res.status(201).json({
      message: "Question created successfully",
      question: newQuestion
    });

  } catch (e) {
    return res.status(500).json({ message: "Error creating question: " + e });
  }
};

// Update question
const updateQuestionController = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const question = await QuizModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    return res.status(200).json({
      message: "Question updated successfully",
      question
    });

  } catch (e) {
    return res.status(500).json({ message: "Error updating question: " + e });
  }
};

// Delete question
const deleteQuestionController = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await QuizModel.findByIdAndDelete(id);

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    return res.status(200).json({
      message: "Question deleted successfully"
    });

  } catch (e) {
    return res.status(500).json({ message: "Error deleting question: " + e });
  }
};

// Submit quiz answers and get results
const submitQuizController = async (req, res) => {
  try {
    const { answers } = req.body; // Array of { questionId, selectedAnswer }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: "Answers array is required" });
    }

    const questionIds = answers.map(answer => answer.questionId);
    const questions = await QuizModel.find({ _id: { $in: questionIds } });

    let correctAnswers = 0;
    const results = [];

    answers.forEach(userAnswer => {
      const question = questions.find(q => q._id.toString() === userAnswer.questionId);
      
      if (question) {
        const isCorrect = question.answer === userAnswer.selectedAnswer;
        if (isCorrect) correctAnswers++;
        
        results.push({
          questionId: question._id,
          question: question.question,
          userAnswer: userAnswer.selectedAnswer,
          correctAnswer: question.answer,
          isCorrect,
          explanation: question.explanation
        });
      }
    });

    const totalQuestions = results.length;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    return res.status(200).json({
      message: "Quiz submitted successfully",
      score,
      correctAnswers,
      totalQuestions,
      results
    });

  } catch (e) {
    return res.status(500).json({ message: "Error submitting quiz: " + e });
  }
};

// Get random questions for quiz
const getRandomQuestionsController = async (req, res) => {
  try {
    const { count = 10, category, difficulty } = req.query;
    
    let query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    const questions = await QuizModel.aggregate([
      { $match: query },
      { $sample: { size: parseInt(count) } }
    ]);

    return res.status(200).json({
      message: "Random questions retrieved successfully",
      count: questions.length,
      questions
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving random questions: " + e });
  }
};

// Get exactly 5 random questions for a quick quiz
const getQuickQuizController = async (req, res) => {
  try {
    const { category, difficulty } = req.query;
    
    let query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    const questions = await QuizModel.aggregate([
      { $match: query },
      { $sample: { size: 5 } }
    ]);

    return res.status(200).json({
      message: "Quick quiz (5 questions) retrieved successfully",
      count: questions.length,
      questions
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving quick quiz: " + e });
  }
};

// Get 5 questions from a specific category
const getCategoryQuizController = async (req, res) => {
  try {
    const { category } = req.params;
    const { difficulty } = req.query;
    
    // Validate category
    const validCategories = ["investments", "savings", "budgeting", "credit", "insurance"];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ 
        message: "Invalid category. Valid categories are: " + validCategories.join(", ")
      });
    }
    
    let query = { category };
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    const questions = await QuizModel.aggregate([
      { $match: query },
      { $sample: { size: 5 } }
    ]);

    if (questions.length === 0) {
      return res.status(404).json({ 
        message: `No questions found for category: ${category}` 
      });
    }

    return res.status(200).json({
      message: `5 questions from ${category} category retrieved successfully`,
      category: category,
      count: questions.length,
      questions
    });

  } catch (e) {
    return res.status(500).json({ message: "Error retrieving category quiz: " + e });
  }
};

export {
  getAllQuestionsController,
  getQuestionByIdController,
  createQuestionController,
  updateQuestionController,
  deleteQuestionController,
  submitQuizController,
  getRandomQuestionsController,
  getQuickQuizController,
  getCategoryQuizController
};