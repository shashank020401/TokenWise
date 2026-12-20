import type { RequestHandler } from "express";

/* ====================================================== */
/* ADDITIONAL API SECURITY HEADERS                         */
/* ====================================================== */

export const securityHeaders: RequestHandler = (
  _req,
  res,
  next
) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()"
  );

  res.setHeader(
    "Referrer-Policy",
    "no-referrer"
  );

  res.setHeader(
    "X-Content-Type-Options",
    "nosniff"
  );

  // Prevent caching of private API responses.
  // Public endpoints may explicitly override this.
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
};

export default securityHeaders;