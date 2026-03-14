import jwt from "jsonwebtoken";

const getAccessSecret = () => process.env.ACCESS_TOKEN_SECRET || "";
const getIssuer = () => process.env.TOKEN_ISSUER || "sellestialdevs";

const getAccessToken = (req) => req.cookies?.access_token;

export const requireAuth = (req, res, next) => {
  const token = getAccessToken(req);

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, getAccessSecret(), { issuer: getIssuer() });
    req.user = {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    };
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
};

export const optionalAuth = (req, res, next) => {
  const token = getAccessToken(req);

  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, getAccessSecret(), { issuer: getIssuer() });
    req.user = {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    };
  } catch {
    // ignore invalid token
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
