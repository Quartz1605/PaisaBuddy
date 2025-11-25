import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import cookieParser from "cookie-parser"
import cors from "cors"
import { UserRoutes } from "./auth/UserRoutes.js"
import { QuizRoutes } from "./quiz/QuizRoutes.js"
import { BudgetRoutes } from "./budget/BudgetRoutes.js"
import { GoalRoutes } from "./goals/GoalRoutes.js"
import { ChatRoutes } from "./chatbot/ChatRoutes.js"
import { leadroutes } from "./leaderboard/leadRoutes.js"
import { PortfolioRoutes } from "./portfolio/PortfolioRoutes.js"
import { MarketRoutes } from "./market/MarketRoutes.js"
import { ForumRoutes } from "./forum/ForumRoutes.js"
import { NewsRoutes } from "./news/NewsRoutes.js"
import { SchemeRoutes } from "./schemes/SchemeRoutes.js"


dotenv.config()

mongoose.connect(process.env.MONGO_URI).then(() => {console.log("Connection Successfull")}).catch((e) => {console.log("Some error happened " + e)})

const app = express();

app.use(express.json())
app.use(cookieParser())
app.use(cors({
  origin: [
    "http://localhost:3000", 
    "http://localhost:3001",
    process.env.FRONTEND_URL || "https://paisabuddy-gods-plan.vercel.app/",
    /\.vercel\.app$/,  // Allow any Vercel deployment
    /\.netlify\.app$/  // Allow any Netlify deployment (backup)
  ],
  credentials: true
}))

app.get("/",(req,res) => {
  res.send("Welcome to the backend.")
})

//auth routes
app.use("/auth",UserRoutes)

//quiz routes
app.use("/quiz",QuizRoutes)

//leaderboard routes
app.use("/leaderboard", leadroutes);

//budget routes
app.use("/budget", BudgetRoutes);


//goals routes
app.use("/goals",GoalRoutes)

// portfolio routes
app.use("/portfolio", PortfolioRoutes)

// market data routes
app.use("/market", MarketRoutes)
//chatbot routes
app.use("/chat",ChatRoutes)

// forum routes
app.use("/forum", ForumRoutes)

// news routes
app.use("/news", NewsRoutes);

// schemes routes
app.use("/schemes", SchemeRoutes);




app.listen(process.env.PORT, () => {

  console.log(`http://localhost:${process.env.PORT}`)

})