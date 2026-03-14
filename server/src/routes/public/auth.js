import { Router } from "express";

import { login, logout, me, refresh } from "../../controllers/authController.js";
import { optionalAuth, requireAuth } from "../../middleware/auth.js";
import { authLimiter, loginLimiter } from "../../middleware/rateLimit.js";
import { validateBody } from "../../middleware/validate.js";
import { loginSchema } from "../../utils/schemas.js";

const router = Router();

router.post("/login", loginLimiter, validateBody(loginSchema), login);
router.post("/refresh", authLimiter, refresh);
router.post("/logout", authLimiter, optionalAuth, logout);
router.get("/me", optionalAuth, me);

export default router;
