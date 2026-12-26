import express, { Router } from "express";

import { trackVisitor } from "../../controllers/visitorController.js";
import { trackLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { visitorSchema } from "../../utils/schemas.js";

const router = Router();

// Accepts any content type so that navigator.sendBeacon payloads are readable.
const parseTrackBody = (req, res, next) => {
  if (typeof req.body === "string") {
    try {
      req.body = JSON.parse(req.body);
    } catch {
      req.body = {};
    }
  }
  return next();
};

router.post(
  "/track",
  trackLimiter,
  express.text({ type: "*/*", limit: "4kb" }),
  parseTrackBody,
  validateBody(visitorSchema),
  trackVisitor
);

export default router;
