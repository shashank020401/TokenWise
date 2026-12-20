import { Router } from "express";

import {
  createLead,
} from "../controllers/leadController.js";

import {
  leadRateLimit,
} from "../middlewares/leadRateLimit.js";

import {
  requireSession,
  requireSameOrigin,
} from "../middlewares/anonymousSession.js";

import {
  requireJson,
} from "../middlewares/optimizerRateLimit.js";

const router = Router();

/* ====================================================== */
/* LEAD CAPTURE                                           */
/* ====================================================== */

router.post(
  "/",

  requireJson,

  requireSameOrigin,

  leadRateLimit,

  requireSession,

  createLead
);

export default router;