import { Router } from "express";

import { login, logout, me, refresh } from "../../controllers/authController.js";
import { optionalAuth } from "../../middleware/auth.js";
import { noStore, requireCsrfHeader } from "../../middleware/csrf.js";
import { ipAllowlist } from "../../middleware/ipAllowlist.js";
import { authLimiter, loginLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { loginSchema } from "../../utils/schemas.js";

const router = Router();

router.use(noStore);
router.use(requireCsrfHeader);
router.post("/login", ipAllowlist, loginLimiter, validateBody(loginSchema), login);
router.post("/refresh", authLimiter, refresh);
router.post("/logout", authLimiter, optionalAuth, logout);
router.get("/me", authLimiter, optionalAuth, me);

export default router;
