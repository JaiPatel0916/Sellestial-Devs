const normalizeBase = (value = "/api") =>
  String(value || "/api")
    .trim()
    .replace(/\/+$/, "");

const configuredApiBase = normalizeBase(import.meta.env.VITE_API_BASE_URL || "/api");
const isConfiguredBaseAbsolute = /^https?:\/\//i.test(configuredApiBase);
const shouldUseSameOriginApi =
  typeof window !== "undefined" &&
  window.location.hostname.startsWith("sellestial-devs") &&
  window.location.hostname.endsWith(".vercel.app");

const API_BASE = shouldUseSameOriginApi && !isConfiguredBaseAbsolute ? "/api" : configuredApiBase;

const toJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

export const apiRequest = async (
  path,
  { method = "GET", body, headers, auth = false, skipRefresh = false } = {}
) => {
  const baseHeaders = {
    ...(body ? { "Content-Type": "application/json" } : {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...baseHeaders,
      ...headers,
    },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await toJson(response);

  if (response.ok) {
    return data;
  }

  if (
    response.status === 401 &&
    auth &&
    !skipRefresh &&
    path !== "/auth/login" &&
    path !== "/auth/refresh"
  ) {
    try {
      await apiRequest("/auth/refresh", { method: "POST", skipRefresh: true });
      return apiRequest(path, { method, body, headers, auth, skipRefresh: true });
    } catch {
      // fall through to error handling
    }
  }

  const message = data?.error || "Request failed";
  const error = new Error(message);
  error.details = data?.details;
  throw error;
};

export { API_BASE };
