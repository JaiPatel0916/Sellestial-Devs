import { Router } from "express";

import { listContacts, updateContact } from "../../controllers/contactController.js";
import { validateBody } from "../../middleware/validate.js";
import { contactStatusSchema } from "../../utils/schemas.js";

const router = Router();

router.get("/", listContacts);
router.patch("/:id", validateBody(contactStatusSchema), updateContact);

export default router;

