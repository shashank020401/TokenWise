export interface AppErrorOptions {
  statusCode?: number;
  code?: string;
  retryable?: boolean;
  details?: Record<string, string[]>;
}

/* ====================================================== */
/* APPLICATION ERROR                                      */
/* ====================================================== */

export class AppError extends Error {
  public readonly statusCode: number;

  public readonly code: string;

  public readonly retryable: boolean;

  public readonly isOperational: boolean;

  public readonly details:
    | Record<string, string[]>
    | undefined;

  constructor(
    message: string,
    options: AppErrorOptions = {}
  ) {
    super(message);

    this.name = "AppError";

    this.statusCode =
      options.statusCode ?? 500;

    this.code =
      options.code ?? "INTERNAL_SERVER_ERROR";

    this.retryable =
      options.retryable ?? false;

    this.details =
      options.details;

    this.isOperational = true;

    Error.captureStackTrace?.(this, AppError);
  }

  /* ==================================================== */
  /* BAD REQUEST                                          */
  /* ==================================================== */

  static badRequest(
    message = "Invalid request.",
    details?: Record<string, string[]>
  ): AppError {
    return new AppError(message, {
      statusCode: 400,
      code: "BAD_REQUEST",
      details,
    });
  }

  /* ==================================================== */
  /* UNAUTHORIZED                                         */
  /* ==================================================== */

  static unauthorized(
    message = "Authorization required."
  ): AppError {
    return new AppError(message, {
      statusCode: 401,
      code: "UNAUTHORIZED",
    });
  }

  /* ==================================================== */
  /* FORBIDDEN                                            */
  /* ==================================================== */

  static forbidden(
    message = "Access denied."
  ): AppError {
    return new AppError(message, {
      statusCode: 403,
      code: "FORBIDDEN",
    });
  }

  /* ==================================================== */
  /* NOT FOUND                                            */
  /* ==================================================== */

  static notFound(
    message = "Resource not found."
  ): AppError {
    return new AppError(message, {
      statusCode: 404,
      code: "NOT_FOUND",
    });
  }

  /* ==================================================== */
  /* CONFLICT                                             */
  /* ==================================================== */

  static conflict(
    message = "Resource already exists."
  ): AppError {
    return new AppError(message, {
      statusCode: 409,
      code: "CONFLICT",
    });
  }

  /* ==================================================== */
  /* RATE LIMIT                                           */
  /* ==================================================== */

  static tooManyRequests(
    message = "Too many requests. Please try again later."
  ): AppError {
    return new AppError(message, {
      statusCode: 429,
      code: "RATE_LIMIT_EXCEEDED",
      retryable: true,
    });
  }

  /* ==================================================== */
  /* SERVICE UNAVAILABLE                                  */
  /* ==================================================== */

  static serviceUnavailable(
    message = "Service temporarily unavailable."
  ): AppError {
    return new AppError(message, {
      statusCode: 503,
      code: "SERVICE_UNAVAILABLE",
      retryable: true,
    });
  }

  /* ==================================================== */
  /* INTERNAL ERROR                                       */
  /* ==================================================== */

  static internal(
    message = "An unexpected error occurred."
  ): AppError {
    return new AppError(message, {
      statusCode: 500,
      code: "INTERNAL_SERVER_ERROR",
      retryable: true,
    });
  }
}

export default AppError;