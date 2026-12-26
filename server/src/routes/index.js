import { Router } from "express";

import { getAdminRouteSegment } from "../config/adminRoute.js";
import adminRoutes from "./admin/index.js";
import publicRoutes from "./public/index.js";

export const createRoutes = () => {
  const router = Router();
  router.use("/api", publicRoutes);

  const segment = getAdminRouteSegment();
  if (segment) {
    router.use(`/api/${segment}`, adminRoutes);
  } else {
    console.warn("ADMIN_ROUTE_SEGMENT is not set, so the admin API is disabled.");
  }

  return router;
};
