const configuredBase = String(import.meta.env.VITE_API_BASE_URL || "/api")
  .trim()
  .replace(/\/+$/, "");

// Vercel preview deployments proxy /api on their own origin.
const isPreviewHost =
  typeof window !== "undefined" &&
  window.location.hostname.startsWith("sellestial-devs") &&
  window.location.hostname.endsWith(".vercel.app");

export const API_BASE = isPreviewHost ? "/api" : configuredBase;

const TIMEOUT_MS = 15000;
let refreshInFlight = null;

const toJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const describeFailure = (data, status) => {
  const fieldErrors = Object.entries(data?.details?.fieldErrors || {});
  if (fieldErrors.length) {
    const [field, messages] = fieldErrors[0];
    return `Please check the ${field} field: ${messages[0]}`;
  }
  if (data?.error) {
    return data.error;
  }
  return status >= 500 ? "The server is unavailable. Please try again shortly." : "Request failed.";
};

// Refresh tokens are single-use, so parallel 401 responses must share one refresh.
const refreshSession = () => {
  refreshInFlight ||= apiRequest("/auth/refresh", { method: "POST" }).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
};

export const apiRequest = async (path, { method = "GET", body, auth = false } = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        // The server requires this on state-changing requests as CSRF protection.
        ...(method === "GET" ? {} : { "X-Requested-With": "sellestial-web" }),
      },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error("We could not reach the server. Check your connection and try again.");
  }

  const data = await toJson(response);
  if (response.ok) {
    return data;
  }

  if (response.status === 401 && auth) {
    try {
      await refreshSession();
      return await apiRequest(path, { method, body });
    } catch {
      // Report the original failure below.
    }
  }

  const error = new Error(describeFailure(data, response.status));
  error.status = response.status;
  throw error;
};
