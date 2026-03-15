import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://sellestial-devs.vercel.app",
  "https://sellestial.dev",
  "https://www.sellestial.dev",
];
const FRONTEND_VERCEL_HOST_PREFIX = "https://sellestial-devs";
const VERCEL_HOST_SUFFIX = ".vercel.app";

export const normalizeOrigin = (value = "") =>
  String(value)
    .trim()
    .replace(/\/+$/, "");

export const buildAllowedOrigins = () =>
  new Set([
    ...DEFAULT_ALLOWED_ORIGINS,
    ...(process.env.CORS_ORIGIN || "")
      .split(",")
      .map((origin) => normalizeOrigin(origin))
      .filter(Boolean),
  ]);

const isSellestialVercelOrigin = (origin) =>
  origin.startsWith(FRONTEND_VERCEL_HOST_PREFIX) && origin.endsWith(VERCEL_HOST_SUFFIX);

export const isOriginAllowed = (origin, allowedOrigins = buildAllowedOrigins()) => {
  const normalizedOrigin = normalizeOrigin(origin);
  if (!normalizedOrigin) {
    return true;
  }

  return allowedOrigins.has(normalizedOrigin) || isSellestialVercelOrigin(normalizedOrigin);
};

export const createServer = () => {
  const app = express();

  app.set("trust proxy", 1);

  const origins = buildAllowedOrigins();

  const requireHttps = (req, res, next) => {
    if (process.env.NODE_ENV !== "production") {
      return next();
    }

    const forwardedProto = req.headers["x-forwarded-proto"];
    if (req.secure || forwardedProto === "https") {
      return next();
    }

    return res.status(403).json({ error: "HTTPS is required." });
  };

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }

        if (!origins.size) {
          return callback(null, true);
        }

        if (isOriginAllowed(origin, origins)) {
          return callback(null, true);
        }

        const error = new Error("Not allowed by CORS");
        error.status = 403;
        return callback(error);
      },
      credentials: true,
      optionsSuccessStatus: 204,
    })
  );
  app.use(helmet());
  app.use(morgan("dev"));
  app.use(requireHttps);
  app.use(cookieParser());
  const jsonParser = express.json({ limit: "1mb" });
  app.use((req, res, next) => {
    if (req.path === "/api/visitors/track") {
      return next();
    }
    return jsonParser(req, res, next);
  });
  app.use(express.urlencoded({ extended: true }));

  app.use(routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

let fallbackServer;
const getFallbackServer = () => {
  if (!fallbackServer) {
    fallbackServer = createServer();
  }
  return fallbackServer;
};

export default function appHandler(req, res) {
  return getFallbackServer()(req, res);
}
