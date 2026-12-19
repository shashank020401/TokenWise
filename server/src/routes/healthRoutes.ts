import { Router } from "express";

import {
  getHealth,
} from "../controllers/healthController.js";

/* ====================================================== */
/* HEALTH ROUTES                                          */
/* ====================================================== */

const router = Router();

router.get("/", getHealth);

export default router;