import { TRACK_KEY_PREFIX, VISITOR_KEY } from "@/lib/consent";
import { local, session } from "@/lib/storage";
import { apiRequest } from "./api";

const TRACK_DEDUPE_MS = 150000;
const inFlight = new Set();

const generateId = () =>
  window.crypto?.randomUUID?.() || `v_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

const clamp = (value, max) => String(value || "").trim().slice(0, max);

const getVisitorId = () => {
  const existing = local.get(VISITOR_KEY);
  if (existing) {
    return existing;
  }
  const id = generateId();
  local.set(VISITOR_KEY, id);
  return id;
};

const send = async (sessionId, path, trackKey) => {
  try {
    await apiRequest("/visitors/track", {
      method: "POST",
      body: {
        sessionId,
        path,
        // Query strings can carry personal data, so only the origin and path are kept.
        referrer: clamp(document.referrer.split(/[?#]/)[0], 200),
        title: clamp(document.title, 160),
        userAgent: clamp(navigator.userAgent, 220),
      },
    });
    session.set(trackKey, String(Date.now()));
  } catch {
    // Analytics must never affect the visitor.
  } finally {
    inFlight.delete(trackKey);
  }
};

/** Call only with analytics consent, or for the admin area's security log. */
export const trackPageView = (path, { ephemeral = false } = {}) => {
  const sessionId = clamp(ephemeral ? generateId() : getVisitorId(), 120);
  const normalized = clamp(path, 200) || "/";
  const trackKey = `${TRACK_KEY_PREFIX}${ephemeral ? "admin" : sessionId}:${normalized}`;

  if (inFlight.has(trackKey) || Date.now() - Number(session.get(trackKey) || 0) < TRACK_DEDUPE_MS) {
    return;
  }

  inFlight.add(trackKey);
  window.setTimeout(() => send(sessionId, normalized, trackKey), 300);
};
