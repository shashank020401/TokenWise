import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";
import type { RequestLimiter } from "../services/api/requestLimiter.js";

export function rateLimit(limiter: RequestLimiter, scope: string, max: number, seconds: number): RequestHandler {
  return async (req, res, next) => {
    try {
      // Express's trust proxy setting determines this value; never read X-Forwarded-For directly.
      const ip = req.ip || req.socket.remoteAddress;
      if (!ip) throw AppError.serviceUnavailable("Client rate limit could not be verified.");
      const decision = await limiter.check(scope, ip, max, seconds);
      if (!decision.allowed) {
        res.setHeader("Retry-After", String(decision.retryAfter));
        throw AppError.tooManyRequests();
      }
      next();
    } catch (error) {
      next(error instanceof AppError ? error : AppError.serviceUnavailable("Request protection is temporarily unavailable."));
    }
  };
}

export const requireJson: RequestHandler = (req, _res, next) => {
  if (!req.is("application/json")) {
    next(new AppError("Content-Type must be application/json.", { statusCode: 415, code: "UNSUPPORTED_MEDIA_TYPE" }));
    return;
  }
  next();
};
