import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  leadCaptureSchema,
} from "../schemas/leadSchema.js";

import {
  captureLead,
} from "../services/leadService.js";

import { AppError } from "../utils/AppError.js";

/* ====================================================== */
/* POST /api/leads                                        */
/* ====================================================== */

export async function createLead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    if (!req.sessionId) {
      throw AppError.unauthorized(
        "An active session is required."
      );
    }

    const input = leadCaptureSchema.parse(
      req.body
    );

    const result = await captureLead(
      input,
      req.sessionId
    );

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}