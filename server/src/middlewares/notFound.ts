import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/AppError.js";

/* ====================================================== */
/* NOT FOUND MIDDLEWARE                                   */
/* ====================================================== */

export const notFound = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(
    AppError.notFound(
      `Route not found: ${req.method} ${req.path}`
    )
  );
};

export default notFound;