const parseAllowlist = () =>
  (process.env.ADMIN_IP_ALLOWLIST || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

export const ipAllowlist = (req, res, next) => {
  const allowlist = parseAllowlist();
  if (!allowlist.length) {
    return next();
  }

  const forwarded = req.headers["x-forwarded-for"];
  const ip = typeof forwarded === "string" && forwarded.length > 0 ? forwarded.split(",")[0].trim() : req.ip;

  if (!ip || !allowlist.includes(ip)) {
    return res.status(403).json({ error: "IP not allowed" });
  }

  return next();
};
