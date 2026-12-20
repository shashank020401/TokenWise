import type { RequestHandler } from "express";
import { parseOptimizationRequest } from "../schemas/optimizerSchema.js";
import { parseIntakeRequest } from "../schemas/intakeSchema.js";
import { toClientIntake } from "../services/api/intakeAdapter.js";
import { previewOptimization } from "../services/api/previewService.js";
import type { IntakeResult } from "../types/intake.js";
import { AppError } from "../utils/AppError.js";

export function createOptimizerControllers(
  extract: (raw: unknown) => Promise<IntakeResult>,
  maxWorkloads: number,
) {
  const intake: RequestHandler = async (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      let description: string;
      try { description = parseIntakeRequest(req.body); }
      catch { throw AppError.badRequest("Enter a valid description without credentials."); }
      // Match the current frontend minimum length.
      if (description.length < 20) throw AppError.badRequest("Describe your workload in at least 20 characters.");
      const result = await extract({ description });
      res.status(200).json(toClientIntake(result));
    } catch (error) { next(error); }
  };
  const preview: RequestHandler = (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const request = parseOptimizationRequest(req.body, maxWorkloads);
      res.status(200).json(previewOptimization(request));
    } catch (error) { next(error); }
  };
  // The original intake endpoint remains compatible with older clients.
  const intakeBatch: RequestHandler = async (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      let description: string;
      try { description = parseIntakeRequest(req.body); }
      catch { throw AppError.badRequest("Enter a valid description without credentials."); }
      if (description.length < 20) throw AppError.badRequest("Describe your workload in at least 20 characters.");
      // Preserve all drafts, provenance and manual fallback responses.
      res.status(200).json(await extract({ description }));
    } catch (error) { next(error); }
  };
  return { intake, intakeBatch, preview };
}
