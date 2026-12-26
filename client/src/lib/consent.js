import { local, session } from "./storage";

const CONSENT_KEY = "sd_consent";
// Raise this when a category is added or changes meaning, to ask visitors again.
const CONSENT_VERSION = 1;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export const VISITOR_KEY = "sellestials_visitor_id";
export const TRACK_KEY_PREFIX = "sellestials_track_";
export const EMAIL_KEY = "sellestials_email";

export const readConsent = () => {
  try {
    const saved = JSON.parse(local.get(CONSENT_KEY));
    const isCurrent = saved?.version === CONSENT_VERSION && Date.now() - Date.parse(saved.decidedAt) < MAX_AGE_MS;
    return isCurrent ? { analytics: saved.analytics === true, preferences: saved.preferences === true } : null;
  } catch {
    return null;
  }
};

export const hasConsent = (category) => readConsent()?.[category] === true;

/** Deletes anything stored under a category the visitor has not allowed. */
export const purgeDisallowed = (consent) => {
  if (!consent?.analytics) {
    local.remove(VISITOR_KEY);
    session.keys().filter((key) => key.startsWith(TRACK_KEY_PREFIX)).forEach((key) => session.remove(key));
  }
  if (!consent?.preferences) {
    local.remove(EMAIL_KEY);
  }
};

export const writeConsent = ({ analytics, preferences }) => {
  const consent = { analytics: Boolean(analytics), preferences: Boolean(preferences) };
  local.set(
    CONSENT_KEY,
    JSON.stringify({ ...consent, version: CONSENT_VERSION, decidedAt: new Date().toISOString() })
  );
  purgeDisallowed(consent);
  return consent;
};
