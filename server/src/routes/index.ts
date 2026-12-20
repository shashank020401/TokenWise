import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import modelRoutes from "./modelRoutes.js";
import optimizerRoutes from "./optimizerRoutes.js";
import { getApiInfo } from "../controllers/healthController.js";

import reportRoutes from "./reportRoutes.js";

const router = Router();

router.get("/", getApiInfo);
router.use("/health", healthRoutes);
router.use("/models", modelRoutes);
router.use("/optimizer", optimizerRoutes);

router.use("/reports", reportRoutes);

// B12+ will add lead capture and subscriptions.
export default router;
