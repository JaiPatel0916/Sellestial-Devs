export const normalizeIp = (value) => {
  if (!value) {
    return "";
  }
  if (value === "::1") {
    return "127.0.0.1";
  }
  return value.startsWith("::ffff:") ? value.slice("::ffff:".length) : value;
};

/**
 * Vercel overwrites x-forwarded-for at its edge, so the first entry is trustworthy there.
 * Anywhere else a caller can send any value, so rely on Express's proxy-aware req.ip.
 */
export const getClientIp = (req) => {
  if (process.env.VERCEL) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.length > 0) {
      return normalizeIp(forwarded.split(",")[0].trim());
    }
  }
  return normalizeIp(req.ip);
};
