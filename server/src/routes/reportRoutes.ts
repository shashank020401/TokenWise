import { Router } from "express";
import { env } from "../config/env.js";
import { requestLimiter } from "../config/requestProtection.js";
import { requireSession, requireSameOrigin } from "../middlewares/anonymousSession.js";
import { rateLimit, requireJson } from "../middlewares/optimizerRateLimit.js";
import { readPrivateReport, sharePrivateReport, readPublicReport, renderPublicImage, revokePublicReport, readShareStatus } from "../controllers/reportController.js";
const router=Router();
const limit=(scope:string,max:number)=>rateLimit(requestLimiter,scope,Math.min(env.RATE_LIMIT_MAX_REQUESTS,max),Math.max(env.RATE_LIMIT_WINDOW_SECONDS,60));
router.post("/share",requireJson,requireSameOrigin,limit("report-share",10),requireSession,sharePrivateReport);
router.get("/public/:id/og.png",limit("report-og",20),renderPublicImage);
router.get("/public/:id",limit("public-report",60),readPublicReport);
router.post("/:id/revoke",requireSameOrigin,limit("report-revoke",10),requireSession,revokePublicReport);
router.get("/:id/share",limit("report-share-status",60),requireSession,readShareStatus);
router.get("/:id",limit("private-report",60),requireSession,readPrivateReport);
export default router;

