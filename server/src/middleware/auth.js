import { verifyAccessToken } from "../utils/tokens.js";

const readUser = (req) => {
  const token = req.cookies?.access_token;
  if (!token) {
    return null;
  }

  try {
    const payload = verifyAccessToken(token);
    return { id: payload.sub, role: payload.role, email: payload.email };
  } catch {
    return null;
  }
};

export const requireAuth = (req, res, next) => {
  const user = readUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.user = user;
  return next();
};

export const optionalAuth = (req, res, next) => {
  const user = readUser(req);
  if (user) {
    req.user = user;
  }
  return next();
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (req.user.role !== role) {
    return res.status(403).json({ error: "Forbidden" });
  }

  return next();
};
