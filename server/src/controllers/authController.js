import bcrypt from "bcryptjs";

import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  ACCESS_COOKIE_MAX_AGE,
  REFRESH_COOKIE_MAX_AGE,
  decodeExpiry,
  getAccessCookieOptions,
  getRefreshCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";

const MAX_FAILED_LOGINS = 10;
const LOCK_DURATION_MS = 15 * 60 * 1000;
// One message for every failure, so responses never reveal which emails exist.
const LOGIN_FAILED = "Invalid email or password, or the account is temporarily locked.";

let decoyHash;
const getDecoyHash = () => {
  decoyHash ||= bcrypt.hash("decoy-password-for-timing", 12);
  return decoyHash;
};

const ensureSecrets = () => {
  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new Error("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be configured");
  }
};

const sanitizeUser = (user) => ({ id: user.id, email: user.email, role: user.role });

const pruneTokens = (tokens = []) => {
  const now = Date.now();
  return tokens.filter((token) => !token.expiresAt || token.expiresAt.getTime() > now).slice(-5);
};

const startSession = async (res, user, previousTokens) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.refreshTokens = pruneTokens([
    ...previousTokens,
    { tokenHash: hashToken(refreshToken), createdAt: new Date(), expiresAt: decodeExpiry(refreshToken) },
  ]);
  await user.save();

  res.cookie("access_token", accessToken, { ...getAccessCookieOptions(), maxAge: ACCESS_COOKIE_MAX_AGE });
  res.cookie("refresh_token", refreshToken, { ...getRefreshCookieOptions(), maxAge: REFRESH_COOKIE_MAX_AGE });

  return res.json({ user: sanitizeUser(user) });
};

const recordFailedLogin = async (user) => {
  const failures = user.failedLogins + 1;
  const shouldLock = failures >= MAX_FAILED_LOGINS;
  await User.updateOne(
    { _id: user._id },
    {
      failedLogins: shouldLock ? 0 : failures,
      lockedUntil: shouldLock ? new Date(Date.now() + LOCK_DURATION_MS) : null,
    }
  );
};

export const login = asyncHandler(async (req, res) => {
  ensureSecrets();
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email });

  // Always run bcrypt so a missing account takes as long as a wrong password.
  const passwordMatches = await bcrypt.compare(req.body.password, user?.passwordHash || (await getDecoyHash()));
  const isLocked = Boolean(user?.lockedUntil && user.lockedUntil.getTime() > Date.now());

  if (!user || isLocked || !passwordMatches) {
    if (user && !isLocked) {
      await recordFailedLogin(user);
    }
    return res.status(401).json({ error: LOGIN_FAILED });
  }

  user.failedLogins = 0;
  user.lockedUntil = null;
  return startSession(res, user, user.refreshTokens);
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
  const tokenHash = hashToken(refreshToken);
  if (!user?.refreshTokens.some((token) => token.tokenHash === tokenHash)) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  return startSession(
    res,
    user,
    user.refreshTokens.filter((token) => token.tokenHash !== tokenHash)
  );
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  if (refreshToken) {
    let payload = null;
    try {
      payload = verifyRefreshToken(refreshToken, { ignoreExpiration: true });
    } catch {
      // A forged or corrupt token has no session to revoke.
    }

    if (payload?.sub) {
      await User.updateOne(
        { _id: payload.sub },
        { $pull: { refreshTokens: { tokenHash: hashToken(refreshToken) } } }
      );
    }
  }

  res.clearCookie("access_token", getAccessCookieOptions());
  res.clearCookie("refresh_token", getRefreshCookieOptions());

  return res.json({ success: true });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    // An expired access cookie with a live refresh cookie should trigger a refresh, not a sign-out.
    if (req.cookies?.refresh_token) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return res.json({ user: null });
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return res.json({ user: sanitizeUser(user) });
});
