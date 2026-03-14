import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  decodeExpiry,
  getAccessCookieOptions,
  getRefreshCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";

const ensureSecrets = () => {
  const access = process.env.ACCESS_TOKEN_SECRET || "";
  const refresh = process.env.REFRESH_TOKEN_SECRET || "";
  if (!access || !refresh) {
    throw new Error("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be configured");
  }
};

const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  role: user.role,
});

const pruneTokens = (tokens = []) => {
  const now = Date.now();
  return tokens.filter((token) => !token.expiresAt || token.expiresAt.getTime() > now).slice(-5);
};

export const login = asyncHandler(async (req, res) => {
  ensureSecrets();
  const email = req.body.email.toLowerCase();
  const password = req.body.password;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const refreshHash = hashToken(refreshToken);

  const nextTokens = pruneTokens([
    ...user.refreshTokens,
    { tokenHash: refreshHash, createdAt: new Date(), expiresAt: decodeExpiry(refreshToken) },
  ]);

  user.refreshTokens = nextTokens;
  await user.save();

  res.cookie("access_token", accessToken, getAccessCookieOptions());
  res.cookie("refresh_token", refreshToken, getRefreshCookieOptions());

  return res.json({ user: sanitizeUser(user) });
});

export const refresh = asyncHandler(async (req, res) => {
  ensureSecrets();
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    return res.status(401).json({ error: "Missing refresh token" });
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const tokenHash = hashToken(refreshToken);
  const existing = user.refreshTokens.find((token) => token.tokenHash === tokenHash);
  if (!existing) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const accessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  const newRefreshHash = hashToken(newRefreshToken);

  const remaining = user.refreshTokens.filter((token) => token.tokenHash !== tokenHash);
  const nextTokens = pruneTokens([
    ...remaining,
    { tokenHash: newRefreshHash, createdAt: new Date(), expiresAt: decodeExpiry(newRefreshToken) },
  ]);

  user.refreshTokens = nextTokens;
  await user.save();

  res.cookie("access_token", accessToken, getAccessCookieOptions());
  res.cookie("refresh_token", newRefreshToken, getRefreshCookieOptions());

  return res.json({ user: sanitizeUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  if (refreshToken) {
    let payload;
    try {
      payload = jwt.decode(refreshToken);
    } catch {
      payload = null;
    }

    if (payload?.sub) {
      const user = await User.findById(payload.sub);
      if (user) {
        const tokenHash = hashToken(refreshToken);
        user.refreshTokens = user.refreshTokens.filter((token) => token.tokenHash !== tokenHash);
        await user.save();
      }
    }
  }

  res.clearCookie("access_token", getAccessCookieOptions());
  res.clearCookie("refresh_token", getRefreshCookieOptions());

  return res.json({ success: true });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return res.json({ user: sanitizeUser(user) });
});
