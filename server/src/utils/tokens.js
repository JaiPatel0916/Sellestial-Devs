import crypto from "crypto";
import jwt from "jsonwebtoken";

const ALGORITHM = "HS256";

const getSecrets = () => ({
  access: process.env.ACCESS_TOKEN_SECRET || "",
  refresh: process.env.REFRESH_TOKEN_SECRET || "",
  issuer: process.env.TOKEN_ISSUER || "sellestialdevs",
  accessTtl: process.env.ACCESS_TOKEN_TTL || "15m",
  refreshTtl: process.env.REFRESH_TOKEN_TTL || "7d",
});

const isProduction = () => process.env.NODE_ENV === "production";

const sign = (claims, secret, expiresIn, issuer) =>
  // jwtid keeps two tokens issued within the same second distinct.
  jwt.sign(claims, secret, { algorithm: ALGORITHM, expiresIn, issuer, jwtid: crypto.randomUUID() });

export const signAccessToken = (user) => {
  const { access, issuer, accessTtl } = getSecrets();
  return sign({ sub: user.id, role: user.role, email: user.email }, access, accessTtl, issuer);
};

export const signRefreshToken = (user) => {
  const { refresh, issuer, refreshTtl } = getSecrets();
  return sign({ sub: user.id, role: user.role }, refresh, refreshTtl, issuer);
};

export const verifyAccessToken = (token) => {
  const { access, issuer } = getSecrets();
  return jwt.verify(token, access, { issuer, algorithms: [ALGORITHM] });
};

export const verifyRefreshToken = (token, options = {}) => {
  const { refresh, issuer } = getSecrets();
  return jwt.verify(token, refresh, { issuer, algorithms: [ALGORITHM], ...options });
};

export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: process.env.COOKIE_SAMESITE || (isProduction() ? "none" : "lax"),
});

export const getAccessCookieOptions = () => ({ ...baseCookieOptions(), path: "/" });
export const getRefreshCookieOptions = () => ({ ...baseCookieOptions(), path: "/api/auth" });

export const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000;
export const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const decodeExpiry = (token) => {
  const decoded = jwt.decode(token);
  return decoded?.exp ? new Date(decoded.exp * 1000) : null;
};
