import { Router } from "express";
import { requestLimiter } from "../config/requestProtection.js";
import { rateLimit, requireJson } from "../middlewares/optimizerRateLimit.js";
import { requireSameOrigin } from "../middlewares/anonymousSession.js";
import { subscribe, confirm, unsubscribe } from "../controllers/subscriptionController.js";

const router = Router();
router.post("/", requireJson, requireSameOrigin, rateLimit(requestLimiter, "pricing-subscribe", 5, 3600), subscribe);
router.post("/confirm", requireJson, requireSameOrigin, rateLimit(requestLimiter, "pricing-confirm", 15, 3600), confirm);
router.post("/unsubscribe", requireJson, requireSameOrigin, rateLimit(requestLimiter, "pricing-unsubscribe", 30, 3600), unsubscribe);
export default router;
