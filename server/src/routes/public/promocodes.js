import { Router } from "express";

import { redeemPromoPublic, validatePromoPublic } from "../../controllers/promoController.js";
import { validateBody } from "../../middleware/validate.js";
import { promoRedeemSchema } from "../../utils/schemas.js";

const router = Router();

router.post("/validate", validateBody(promoRedeemSchema), validatePromoPublic);
router.post("/redeem", validateBody(promoRedeemSchema), redeemPromoPublic);

export default router;

