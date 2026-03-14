import { Router } from "express";

import { listVisitors, visitorStats } from "../../controllers/visitorController.js";

const router = Router();

router.get("/", listVisitors);
router.get("/stats", visitorStats);

export default router;

