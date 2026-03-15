const DEFAULT_ADMIN_ROUTE_SEGMENT = "admin-rishi-jai-qwerty";

const sanitizeRouteSegment = (value, fallback = DEFAULT_ADMIN_ROUTE_SEGMENT) => {
  const raw = String(value || "").trim();
  const segment = raw.replace(/^\/+|\/+$/g, "");

  if (!segment) {
    return fallback;
  }

  return /^[A-Za-z0-9-]+$/.test(segment) ? segment : fallback;
};

const ADMIN_ROUTE_SEGMENT = sanitizeRouteSegment(import.meta.env.VITE_ADMIN_ROUTE_SEGMENT);

export const ADMIN_PANEL_PATH = `/${ADMIN_ROUTE_SEGMENT}`;
export const ADMIN_API_PREFIX = `/${ADMIN_ROUTE_SEGMENT}`;

export const adminApiPath = (path = "") => {
  const suffix = String(path || "").trim();
  if (!suffix || suffix === "/") {
    return ADMIN_API_PREFIX;
  }

  return `${ADMIN_API_PREFIX}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
};

export const isAdminPanelPath = (pathname = "") => {
  const target = String(pathname || "");
  return target === ADMIN_PANEL_PATH || target.startsWith(`${ADMIN_PANEL_PATH}/`);
};
