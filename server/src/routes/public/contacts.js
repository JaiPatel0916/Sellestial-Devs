import { Router } from "express";

import { createContact } from "../../controllers/contactController.js";
import { contactLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { contactSchema } from "../../utils/schemas.js";

const router = Router();

router.post("/", contactLimiter, validateBody(contactSchema), createContact);

export default router;
