/**
 * The admin route segment comes only from the environment, so it never lives in source control.
 * With no segment configured the admin API is not mounted at all.
 */
export const getAdminRouteSegment = () => {
  const segment = String(process.env.ADMIN_ROUTE_SEGMENT || "")
    .trim()
    .replace(/^\/+|\/+$/g, "");

  if (!segment) {
    return "";
  }

  if (!/^[A-Za-z0-9-]+$/.test(segment)) {
    throw new Error("ADMIN_ROUTE_SEGMENT must contain only letters, numbers, and hyphens.");
  }

  return segment;
};

export const getAdminPanelPath = () => {
  const explicit = String(process.env.ADMIN_PANEL_PATH || "").trim();
  if (explicit) {
    return explicit.startsWith("/") ? explicit : `/${explicit}`;
  }
  const segment = getAdminRouteSegment();
  return segment ? `/${segment}` : "";
};
