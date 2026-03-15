import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const normalizeOrigin = (value = "") =>
  String(value)
    .trim()
    .replace(/\/+$/, "");

export const createServer = () => {
  const app = express();

  app.set("trust proxy", 1);

  const origins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => normalizeOrigin(origin))
    .filter(Boolean);

  if (process.env.NODE_ENV === "production" && origins.length === 0) {
    throw new Error("CORS_ORIGIN must be configured in production.");
  }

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

        if (!origins.length) {
          return callback(null, true);
        }

        if (origins.includes(normalizeOrigin(origin))) {
          return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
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
