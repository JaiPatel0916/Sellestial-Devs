const PRODUCTION_ORIGINS = [
  "https://www.sellestial.dev",
  "https://sellestial.dev",
  "https://sellestial-devs.vercel.app",
];
const DEVELOPMENT_ORIGINS = ["http://localhost:5173", "http://localhost:4173"];

export const normalizeOrigin = (value = "") => String(value).trim().replace(/\/+$/, "");

export const buildAllowedOrigins = () =>
  new Set([
    ...PRODUCTION_ORIGINS,
    ...(process.env.NODE_ENV === "production" ? [] : DEVELOPMENT_ORIGINS),
    ...(process.env.CORS_ORIGIN || "").split(",").map(normalizeOrigin).filter(Boolean),
  ]);

/**
 * Preview deployments are allowed only when they carry this team's scope suffix.
 * Matching on the project-name prefix alone would let anyone register a look-alike project.
 */
const isTeamPreviewOrigin = (origin) => {
  const slug = String(process.env.VERCEL_TEAM_SLUG || "").trim();
  if (!/^[a-z0-9-]+$/i.test(slug)) {
    return false;
  }
  return new RegExp(`^https://sellestial-devs-[a-z0-9-]+-${slug}\\.vercel\\.app$`, "i").test(origin);
};

export const isOriginAllowed = (origin, allowedOrigins = buildAllowedOrigins()) => {
  const normalized = normalizeOrigin(origin);
  if (!normalized) {
    return true;
  }
  return allowedOrigins.has(normalized) || isTeamPreviewOrigin(normalized);
};
