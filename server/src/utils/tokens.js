import crypto from "crypto";
import jwt from "jsonwebtoken";

const getSecrets = () => ({
  access: process.env.ACCESS_TOKEN_SECRET || "",
  refresh: process.env.REFRESH_TOKEN_SECRET || "",
  issuer: process.env.TOKEN_ISSUER || "sellestialdevs",
  accessTtl: process.env.ACCESS_TOKEN_TTL || "15m",
  refreshTtl: process.env.REFRESH_TOKEN_TTL || "7d",
});

const isProduction = () => process.env.NODE_ENV === "production";

export const signAccessToken = (user) => {
  const { access, issuer, accessTtl } = getSecrets();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    access,
    {
      expiresIn: accessTtl,
      issuer,
    }
  );
};

export const signRefreshToken = (user) => {
  const { refresh, issuer, refreshTtl } = getSecrets();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    refresh,
    {
      expiresIn: refreshTtl,
      issuer,
    }
  );
};

export const verifyRefreshToken = (token) => {
  const { refresh, issuer } = getSecrets();
  return jwt.verify(token, refresh, { issuer });
};

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const getAccessCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "none" : "lax",
  maxAge: 15 * 60 * 1000,
});

export const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth",
});

export const decodeExpiry = (token) => {
  const decoded = jwt.decode(token);
  if (!decoded || !decoded.exp) {
    return null;
  }
  return new Date(decoded.exp * 1000);
};