import { Router } from "express";

import { listPricingPublic } from "../../controllers/pricingController.js";

const router = Router();

router.get("/", listPricingPublic);

export default router;

