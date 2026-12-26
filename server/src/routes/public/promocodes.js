import { Router } from "express";

import { redeemPromo, validatePromoPublic } from "../../controllers/promoController.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { requireCsrfHeader } from "../../middleware/csrf.js";
import { promoLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { promoRedeemSchema } from "../../utils/schemas.js";

const router = Router();

router.post("/validate", promoLimiter, validateBody(promoRedeemSchema), validatePromoPublic);
// Redeeming spends a limited resource, so it is an admin action.
router.post(
  "/redeem",
  promoLimiter,
  requireAuth,
  requireRole("admin"),
  requireCsrfHeader,
  validateBody(promoRedeemSchema),
  redeemPromo
);

export default router;
