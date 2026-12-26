import { Router } from "express";

import { listPricingPublic } from "../../controllers/pricingController.js";
import { publicReadLimiter } from "../../middleware/rateLimit.js";

const router = Router();

router.get("/", publicReadLimiter, listPricingPublic);

export default router;
