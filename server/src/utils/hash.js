import crypto from "crypto";

export const hashIp = (ip, salt = "") => {
  if (!ip) {
    return null;
  }

  return crypto.createHash("sha256").update(`${salt}${ip}`).digest("hex");
};

