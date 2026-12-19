import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodError } from "zod";

import { AppError } from "../utils/AppError.js";
import { logger } from "../config/logger.js";

/* ====================================================== */
/* ERROR RESPONSE TYPE                                    */
/* ====================================================== */

interface ErrorResponse {
  success: false;
  code: string;
  message: string;
  retryable: boolean;
  details?: Record<string, string[]>;
}

/* ====================================================== */
/* VALIDATION ERROR FORMATTER                             */
/* ====================================================== */

const formatZodErrors = (
  error: ZodError
): Record<string, string[]> => {
  const details: Record<string, string[]> =
    Object.create(null);

  for (const issue of error.issues) {
    const field =
      issue.path.join(".") || "root";

    const messages = details[field] ?? [];

    messages.push(issue.message);

    details[field] = messages;
  }

  return details;
};

/* ====================================================== */
/* BODY PARSER ERROR TYPE                                 */
/* ====================================================== */

interface ParserError extends Error {
  type?: string;
  status?: number;
}

/* ====================================================== */
/* GLOBAL ERROR HANDLER                                   */
/* ====================================================== */

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;

  let response: ErrorResponse = {
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred.",
    retryable: true,
  };

  /* Application Errors */

  if (error instanceof AppError) {
    statusCode = error.statusCode;

    response = {
      success: false,
      code: error.code,
      message: error.message,
      retryable: error.retryable,

      ...(error.details
        ? { details: error.details }
        : {}),
    };
  }

  /* Zod Validation Errors */

  else if (error instanceof ZodError) {
    statusCode = 400;

    response = {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Request validation failed.",
      retryable: false,
      details: formatZodErrors(error),
    };
  }

  /* Express Body Parser Errors */

  else if (error instanceof Error) {
    const parserError = error as ParserError;

    if (parserError.type === "entity.parse.failed") {
      statusCode = 400;

      response = {
        success: false,
        code: "INVALID_JSON",
        message: "Invalid JSON request body.",
        retryable: false,
      };
    }

    else if (parserError.type === "entity.too.large") {
      statusCode = 413;

      response = {
        success: false,
        code: "PAYLOAD_TOO_LARGE",
        message: "Request body exceeds the allowed size.",
        retryable: false,
      };
    }
  }

  /* Structured Error Logging */

  const logData = {
    method: req.method,
    path: req.path,
    statusCode,
    code: response.code,
  };

  if (statusCode >= 500) {
    logger.error(
      {
        ...logData,
        errorName:
          error instanceof Error
            ? error.name
            : "UnknownError",
      },
      "Server request failed"
    );
  } else {
    logger.warn(
      logData,
      "Client request rejected"
    );
  }

  /* Return Safe Error Response */

  res.status(statusCode).json(response);
};

export default errorHandler;