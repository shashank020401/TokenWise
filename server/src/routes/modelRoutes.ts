import { Router } from "express";
import { env } from "../config/env.js";
import { requestLimiter } from "../config/requestProtection.js";
import { rateLimit } from "../middlewares/optimizerRateLimit.js";
import { getModels } from "../controllers/modelController.js";

const router = Router();
router.get("/", rateLimit(requestLimiter, "models", Math.min(env.RATE_LIMIT_MAX_REQUESTS, 60), Math.max(env.RATE_LIMIT_WINDOW_SECONDS, 60)), getModels);
export default router;
