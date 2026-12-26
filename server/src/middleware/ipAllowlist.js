import { getClientIp, normalizeIp } from "../utils/clientIp.js";

const parseAllowlist = () =>
  (process.env.ADMIN_IP_ALLOWLIST || "")
    .split(",")
    .map((value) => normalizeIp(value.trim()))
    .filter(Boolean);

export const ipAllowlist = (req, res, next) => {
  const allowlist = parseAllowlist();
  if (!allowlist.length) {
    return next();
  }

  const ip = getClientIp(req);
  if (!ip || !allowlist.includes(ip)) {
    return res.status(403).json({ error: "IP not allowed" });
  }

  return next();
};
