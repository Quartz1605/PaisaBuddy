import { Router } from "express";
import {addScore, getTopScores } from "./leadController.js";

const leadroutes = Router();

leadroutes.post("/add", addScore);
leadroutes.get("/top", getTopScores);

export { leadroutes };
