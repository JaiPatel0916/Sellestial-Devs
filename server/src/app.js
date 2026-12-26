import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { buildAllowedOrigins, isOriginAllowed, normalizeOrigin } from "./config/cors.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { createRoutes } from "./routes/index.js";

export { buildAllowedOrigins, isOriginAllowed, normalizeOrigin };

const requireHttps = (req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    return next();
  }

  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    return next();
  }

  return res.status(403).json({ error: "HTTPS is required." });
};

export const createServer = () => {
  const app = express();
  const origins = buildAllowedOrigins();

  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || isOriginAllowed(origin, origins)) {
          return callback(null, true);
        }

        const error = new Error("Not allowed by CORS");
        error.status = 403;
        return callback(error);
      },
      credentials: true,
      optionsSuccessStatus: 204,
      maxAge: 600,
    })
  );
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan(process.env.NODE_ENV === "production" ? "tiny" : "dev"));
  }
  app.use(requireHttps);
  app.use(cookieParser());

  const jsonParser = express.json({ limit: "32kb" });
  app.use((req, res, next) => {
    if (req.path === "/api/visitors/track") {
      return next();
    }
    return jsonParser(req, res, next);
  });

  app.use(createRoutes());

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

let fallbackServer;

export default function appHandler(req, res) {
  fallbackServer ||= createServer();
  return fallbackServer(req, res);
}
