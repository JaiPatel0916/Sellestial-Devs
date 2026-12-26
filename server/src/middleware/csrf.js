const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
export const CSRF_HEADER_VALUE = "sellestial-web";

/**
 * Cross-site forms cannot set custom headers, and cross-site scripts that try are stopped
 * by the CORS preflight. Requiring one therefore blocks CSRF on cookie-authenticated routes.
 */
export const requireCsrfHeader = (req, res, next) => {
  if (SAFE_METHODS.has(req.method) || req.get("x-requested-with") === CSRF_HEADER_VALUE) {
    return next();
  }
  return res.status(403).json({ error: "Request blocked." });
};

export const noStore = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
