import { Router } from "express";

/* ====================================================== */
/* ROUTES                                                 */
/* ====================================================== */

import healthRoutes from "./healthRoutes.js";

import modelRoutes from "./modelRoutes.js";

import optimizerRoutes from "./optimizerRoutes.js";

import reportRoutes from "./reportRoutes.js";

import leadRoutes from "./leadRoutes.js";
import subscriptionRoutes from "./subscriptionRoutes.js";

/* ====================================================== */
/* CONTROLLERS                                            */
/* ====================================================== */

import {
  getApiInfo,
} from "../controllers/healthController.js";

/* ====================================================== */
/* API ROUTER                                             */
/* ====================================================== */

const router = Router();

router.get("/", getApiInfo);

/* System */

router.use("/health", healthRoutes);

/* Model catalog */

router.use("/models", modelRoutes);

/* Optimization */

router.use("/optimizer", optimizerRoutes);

/* Reports */

router.use("/reports", reportRoutes);

/* Lead capture */

router.use("/leads", leadRoutes);

router.use("/subscriptions", subscriptionRoutes);

export default router;