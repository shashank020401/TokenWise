import { Router } from "express";
import { env } from "../config/env.js";
import prisma from "../config/database.js";
import { requestLimiter } from "../config/requestProtection.js";
import { readIntakeConfig } from "../config/intakeConfig.js";
import { createPostgresBudgetStore } from "../services/ai/budgetStore.js";
import { createWorkloadIntakeService } from "../services/ai/workloadIntakeService.js";
import { createOptimizerControllers } from "../controllers/optimizerController.js";
import { rateLimit, requireJson } from "../middlewares/optimizerRateLimit.js";

import { createAnalyzeController } from "../controllers/reportController.js";
import { ensureSession, requireSameOrigin } from "../middlewares/anonymousSession.js";

const router = Router();
const extract = createWorkloadIntakeService({ config: readIntakeConfig(), budget: createPostgresBudgetStore(prisma) });
const controllers = createOptimizerControllers(extract, env.MAX_WORKLOADS);

router.post("/intake", requireJson,
  rateLimit(requestLimiter, "ai-intake", Math.min(env.AI_RATE_LIMIT_MAX_REQUESTS, 5), Math.max(env.AI_RATE_LIMIT_WINDOW_SECONDS, 60)),
  controllers.intake);
// Both intake endpoints share the same rate-limit bucket.
router.post("/intake/batch", requireJson,
  rateLimit(requestLimiter, "ai-intake", Math.min(env.AI_RATE_LIMIT_MAX_REQUESTS, 5), Math.max(env.AI_RATE_LIMIT_WINDOW_SECONDS, 60)),
  controllers.intakeBatch);
router.post("/preview", requireJson,
  rateLimit(requestLimiter, "optimization-preview", Math.min(env.RATE_LIMIT_MAX_REQUESTS, 30), Math.max(env.RATE_LIMIT_WINDOW_SECONDS, 60)),
  controllers.preview);

router.post("/analyze", requireJson, requireSameOrigin,
  rateLimit(requestLimiter, "optimization-analyze", Math.min(env.RATE_LIMIT_MAX_REQUESTS, 15), Math.max(env.RATE_LIMIT_WINDOW_SECONDS, 60)),
  ensureSession, createAnalyzeController(env.MAX_WORKLOADS));
export default router;
