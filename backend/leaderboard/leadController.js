import { LeaderboardModel } from "./leadModel.js";

// Function to add a new score to the leaderboard
export const addScore = async (req, res) => {
    try {
        const { userId, score } = req.body;
        const newEntry = new LeaderboardModel({ userId, score });
        await newEntry.save();
        res.status(201).json({ message: "Score added to leaderboard", entry: newEntry });
    } catch (error) {
        res.status(500).json({ message: "Error adding score", error });
    }
};

// Function to get the top N scores from the leaderboard
export const getTopScores = async (req, res) => {
    const { limit = 10 } = req.query;

    try {
        const topScores = await LeaderboardModel.find()
            .sort({ score: -1 })
            .limit(Number(limit))
            .populate("userId", "name email");

        res.status(200).json(topScores);
    } catch (error) {
        res.status(500).json({ message: "Error fetching leaderboard", error });
    }
};
