import { Router } from "express";

import {
  createPricing,
  deletePricing,
  listPricingAdmin,
  updatePricing,
} from "../../controllers/pricingController.js";
import { validateBody } from "../../middleware/validate.js";
import { pricingSchema } from "../../utils/schemas.js";

const router = Router();

router.get("/", listPricingAdmin);
router.post("/", validateBody(pricingSchema), createPricing);
router.put("/:id", validateBody(pricingSchema), updatePricing);
router.delete("/:id", deletePricing);

export default router;

