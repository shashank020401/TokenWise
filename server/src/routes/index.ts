import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import modelRoutes from "./modelRoutes.js";
import optimizerRoutes from "./optimizerRoutes.js";
import { getApiInfo } from "../controllers/healthController.js";

const router = Router();

router.get("/", getApiInfo);
router.use("/health", healthRoutes);
router.use("/models", modelRoutes);
router.use("/optimizer", optimizerRoutes);

// B11+ will add private reports, public sharing, leads and pricing subscriptions.
export default router;
