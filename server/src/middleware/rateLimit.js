import rateLimit from "express-rate-limit";

import { getClientIp } from "../utils/clientIp.js";

// In-memory counters are per server instance. The login route is additionally
// protected by a database-backed account lockout.
const createLimiter = ({ windowMs, limit, message, ...rest }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => getClientIp(req) || "unknown",
    validate: { xForwardedForHeader: false },
    message: { error: message },
    ...rest,
  });

const MINUTE = 60 * 1000;

export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 5,
  skipSuccessfulRequests: true,
  message: "Too many login attempts. Try again later.",
});

export const authLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 100,
  message: "Too many requests. Slow down.",
});

export const adminLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 300,
  message: "Too many requests. Slow down.",
});

export const contactLimiter = createLimiter({
  windowMs: 10 * MINUTE,
  limit: 5,
  message: "You have sent several messages already. Please try again in a few minutes.",
});

export const promoLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 20,
  message: "Too many promo code attempts. Try again later.",
});

export const trackLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 60,
  message: "Too many requests. Slow down.",
});

export const publicReadLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 120,
  message: "Too many requests. Slow down.",
});
