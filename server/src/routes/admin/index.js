import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { noStore, requireCsrfHeader } from "../../middleware/csrf.js";
import { ipAllowlist } from "../../middleware/ipAllowlist.js";
import { adminLimiter } from "../../middleware/rateLimit.js";
import contactRoutes from "./contacts.js";
import pricingRoutes from "./pricing.js";
import promoRoutes from "./promocodes.js";
import visitorRoutes from "./visitors.js";

const router = Router();

router.use(adminLimiter);
router.use(ipAllowlist);
router.use(noStore);
router.use(requireAuth);
router.use(requireRole("admin"));
router.use(requireCsrfHeader);
router.use("/pricing", pricingRoutes);
router.use("/promocodes", promoRoutes);
router.use("/visitors", visitorRoutes);
router.use("/contacts", contactRoutes);

export default router;
