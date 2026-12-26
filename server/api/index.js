import app, { buildAllowedOrigins, isOriginAllowed, normalizeOrigin } from "../src/app.js";
import { connectDb } from "../src/config/db.js";

const allowedOrigins = buildAllowedOrigins();

const appendCorsHeaders = (req, res) => {
  const requestOrigin = normalizeOrigin(req.headers.origin || "");
  if (!requestOrigin || !isOriginAllowed(requestOrigin, allowedOrigins)) {
    return;
  }

  res.setHeader("Access-Control-Allow-Origin", requestOrigin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
};

const isHealthRequest = (url = "") => {
  const path = String(url || "").split("?")[0];
  return path === "/health" || path === "/api/health";
};

let dbReadyPromise;

const ensureDbConnection = async () => {
  if (!dbReadyPromise) {
    dbReadyPromise = connectDb(process.env.MONGODB_URI).catch((error) => {
      dbReadyPromise = undefined;
      throw error;
    });
  }

  return dbReadyPromise;
};

export default async function handler(req, res) {
  try {
    if (req.method !== "OPTIONS" && !isHealthRequest(req.url)) {
      await ensureDbConnection();
    }

    return app(req, res);
  } catch (error) {
    console.error("API request failed", error);
    appendCorsHeaders(req, res);

    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return undefined;
    }

    res.statusCode = Number(error.status) || 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        error:
          process.env.NODE_ENV === "production"
            ? "Request failed. Check server logs."
            : error.message || "Request failed",
      })
    );
    return undefined;
  }
}
