import { Router } from "express";

import { summarizeArticleController } from "./NewsController.js";

const NewsRoutes = Router();    

NewsRoutes.post("/summarize", summarizeArticleController);

export { NewsRoutes };
