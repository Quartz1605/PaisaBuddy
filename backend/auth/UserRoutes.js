import { Router } from "express";
import { userSignupController,userLoginController,setTotalIncomeController,getTotalIncomeController } from "./UserController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const UserRoutes = Router()

UserRoutes.post("/signup",userSignupController)
UserRoutes.post("/login",userLoginController)

// Protected routes - require authentication
UserRoutes.post("/set-income",authMiddleware,setTotalIncomeController)
UserRoutes.get("/income",authMiddleware,getTotalIncomeController)


export {UserRoutes}