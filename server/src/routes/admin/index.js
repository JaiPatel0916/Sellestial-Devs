import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { ipAllowlist } from "../../middleware/ipAllowlist.js";
import { adminLimiter } from "../../middleware/rateLimit.js";
import pricingRoutes from "./pricing.js";
import promoRoutes from "./promocodes.js";
import visitorRoutes from "./visitors.js";
import contactRoutes from "./contacts.js";

const router = Router();

router.use(adminLimiter);
router.use(ipAllowlist);
router.use(requireAuth);
router.use(requireRole("admin"));
router.use("/pricing", pricingRoutes);
router.use("/promocodes", promoRoutes);
router.use("/visitors", visitorRoutes);
router.use("/contacts", contactRoutes);

export default router;

