import { apiRequest } from "./api";

const VISITOR_KEY = "sellestials_visitor_id";
const TRACK_KEY_PREFIX = "sellestials_track_";
const TRACK_DEDUPE_MS = 150000; 
const inFlightTrackKeys = new Set();

const generateId = () => {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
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

const getTrackKey = (sessionId, path) => `${TRACK_KEY_PREFIX}${sessionId}:${path}`;

const wasRecentlyTracked = (trackKey) => {
  if (typeof window === "undefined") {
    return false;
  }

  const raw = window.sessionStorage.getItem(trackKey);
  if (!raw) {
    return false;
  }

  const lastTrackedAt = Number(raw);
  if (!Number.isFinite(lastTrackedAt)) {
    return false;
  }

  return Date.now() - lastTrackedAt < TRACK_DEDUPE_MS;
};

const markTrackedNow = (trackKey) => {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(trackKey, String(Date.now()));
};

const runWhenIdle = (task) => {
  if (typeof window === "undefined") {
    task();
    return;
  }

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(task, { timeout: 1500 });
    return;
  }

  window.setTimeout(task, 120);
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

export const trackPageView = (path) => {
  if (typeof window === "undefined") {
    return;
  }

  const sessionId = clampString(getVisitorId(), 120);
  const normalizedPath = clampString(path || window.location.pathname, 200) || "/";
  const trackKey = getTrackKey(sessionId, normalizedPath);

  if (inFlightTrackKeys.has(trackKey) || wasRecentlyTracked(trackKey)) {
    return;
  }

  inFlightTrackKeys.add(trackKey);
  runWhenIdle(async () => {
    try {
      await apiRequest("/visitors/track", {
        method: "POST",
        body: {
          sessionId,
          path: normalizedPath,
          referrer: clampString(document.referrer || "", 200),
          title: clampString(document.title || "", 160),
          userAgent: clampString(navigator.userAgent || "", 220),
        },
      });
      markTrackedNow(trackKey);
    } catch {
      // Tracking should never block the UI.
    } finally {
      inFlightTrackKeys.delete(trackKey);
    }
  });
};

