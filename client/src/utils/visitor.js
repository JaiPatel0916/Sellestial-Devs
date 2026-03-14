import { apiRequest } from "./api";

const VISITOR_KEY = "sellestials_visitor_id";

const generateId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `v_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
};

const clampString = (value, max) => {
  if (!value) {
    return "";
  }
  const text = String(value).trim();
  return text.length > max ? text.slice(0, max) : text;
};

export const getVisitorId = () => {
  if (typeof window === "undefined") {
    return "";
  }

  const existing = window.localStorage.getItem(VISITOR_KEY);
  if (existing) {
    return existing;
  }

  const id = generateId();
  window.localStorage.setItem(VISITOR_KEY, id);
  return id;
};

export const trackPageView = async (path) => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    await apiRequest("/visitors/track", {
      method: "POST",
      body: {
        sessionId: clampString(getVisitorId(), 120),
        path: clampString(path || window.location.pathname, 200),
        referrer: clampString(document.referrer || "", 200),
        title: clampString(document.title || "", 160),
        userAgent: clampString(navigator.userAgent || "", 220),
      },
    });
  } catch {
    // Tracking should never block the UI.
  }
};

