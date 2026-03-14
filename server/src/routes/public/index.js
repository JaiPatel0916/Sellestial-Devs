import { Router } from "express";

import authRoutes from "./auth.js";
import pricingRoutes from "./pricing.js";
import promoRoutes from "./promocodes.js";
import visitorRoutes from "./visitors.js";
import contactRoutes from "./contacts.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/pricing", pricingRoutes);
router.use("/promocodes", promoRoutes);
router.use("/visitors", visitorRoutes);
router.use("/contacts", contactRoutes);

export default router;

