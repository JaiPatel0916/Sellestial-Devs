import { Router } from "express";

import adminRoutes from "./admin/index.js";
import publicRoutes from "./public/index.js";

const router = Router();

router.use("/api", publicRoutes);
router.use("/api/admin", adminRoutes);

export default router;

