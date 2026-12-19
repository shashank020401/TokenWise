import { Router } from "express";

import healthRoutes from "./healthRoutes.js";

import {
  getApiInfo,
} from "../controllers/healthController.js";

/* ====================================================== */
/* API ROUTER                                             */
/* ====================================================== */

const router = Router();

/* API Information */

router.get("/", getApiInfo);

/* Health */

router.use("/health", healthRoutes);

/* ====================================================== */
/* FUTURE ROUTES                                          */
/* ====================================================== */

// router.use("/models", modelRoutes);

// router.use("/optimizer", optimizerRoutes);

// router.use("/reports", reportRoutes);

// router.use("/leads", leadRoutes);

// router.use("/og", ogRoutes);

// router.use("/pricing", pricingRoutes);

export default router;