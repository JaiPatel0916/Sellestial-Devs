import express from "express";
import { Router } from "express";

import { trackVisitor } from "../../controllers/visitorController.js";
import { visitorSchema } from "../../utils/schemas.js";

const router = Router();

const sanitizeVisitor = (payload = {}) => {
  const rawSession = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
  const rawPath = typeof payload.path === "string" ? payload.path.trim() : "";
  const safeSession =
    rawSession.length > 0
      ? rawSession.slice(0, 120)
      : `anon_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  return {
    sessionId: safeSession,
    path: rawPath.length > 0 ? rawPath.slice(0, 200) : "/",
    referrer: typeof payload.referrer === "string" ? payload.referrer.trim().slice(0, 200) : "",
    title: typeof payload.title === "string" ? payload.title.trim().slice(0, 160) : "",
    userAgent: typeof payload.userAgent === "string" ? payload.userAgent.trim().slice(0, 220) : "",
  };
};

const trackBodyParser = express.text({ type: "*/*", limit: "4kb" });

router.post(
  "/track",
  trackBodyParser,
  (req, res, next) => {
    let payload = req.body;
    if (typeof payload === "string") {
      const trimmed = payload.trim();
      if (trimmed) {
        try {
          payload = JSON.parse(trimmed);
        } catch {
          payload = {};
        }
      } else {
        payload = {};
      }
    }

    const result = visitorSchema.safeParse(payload);
    req.body = result.success ? result.data : sanitizeVisitor(payload);
    return next();
  },
  trackVisitor
);

export default router;

