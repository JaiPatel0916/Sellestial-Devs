import { Router } from "express";

import { createPromo, deletePromo, listPromosAdmin, updatePromo } from "../../controllers/promoController.js";
import { validateBody } from "../../middleware/validate.js";
import { promoSchema } from "../../utils/schemas.js";

const router = Router();

router.get("/", listPromosAdmin);
router.post("/", validateBody(promoSchema), createPromo);
router.patch("/:id", validateBody(promoSchema), updatePromo);
router.delete("/:id", deletePromo);

export default router;

