import type { RequestHandler } from "express";
import { parseProviderFilter } from "../schemas/optimizerSchema.js";
import { listModels } from "../services/api/previewService.js";

export const getModels: RequestHandler = (req, res, next) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json(listModels(parseProviderFilter(req.query.provider)));
  } catch (error) { next(error); }
};
