export const adminAuth = (req, res, next) => {
  const requiredKey = process.env.ADMIN_API_KEY;

  if (!requiredKey) {
    return res.status(500).json({ error: "ADMIN_API_KEY is not configured" });
  }

  const providedKey = req.header("x-admin-key");
  if (!providedKey || providedKey !== requiredKey) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return next();
};

