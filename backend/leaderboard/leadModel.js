import mongoose from "mongoose";

const Schema = mongoose.Schema;

const LeaderboardSchema = new Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    score: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
})

const LeaderboardModel = mongoose.model("LeaderboardModel", LeaderboardSchema)

export { LeaderboardModel }