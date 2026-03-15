import { Router } from "express";

import adminRoutes from "./admin/index.js";
import publicRoutes from "./public/index.js";

const router = Router();
const DEFAULT_ADMIN_ROUTE_SEGMENT = "admin-rishi-jai-qwerty";

const sanitizeRouteSegment = (value, fallback = DEFAULT_ADMIN_ROUTE_SEGMENT) => {
  const raw = String(value || "").trim();
  const segment = raw.replace(/^\/+|\/+$/g, "");

  if (!segment) {
    return fallback;
  }

  if (!/^[A-Za-z0-9-]+$/.test(segment)) {
    throw new Error("ADMIN_ROUTE_SEGMENT must contain only letters, numbers, and hyphens.");
  }

  return segment;
};

const adminRouteSegment = sanitizeRouteSegment(process.env.ADMIN_ROUTE_SEGMENT);

router.use("/api", publicRoutes);
router.use(`/api/${adminRouteSegment}`, adminRoutes);

export default router;

