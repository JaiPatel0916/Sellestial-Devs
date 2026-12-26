const toHex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Returns the admin path segment when the current URL is the admin panel, otherwise null.
 * The comparison is by hash, so the bundle never contains the path itself. This only hides
 * the address; access control is enforced by the server.
 */
export const matchAdminSegment = async (pathname) => {
  const segment = String(pathname || "").replace(/^\/+|\/+$/g, "");
  if (!__ADMIN_ROUTE_HASH__ || !window.crypto?.subtle || !/^[A-Za-z0-9-]+$/.test(segment)) {
    return null;
  }

  const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(segment));
  return toHex(digest) === __ADMIN_ROUTE_HASH__ ? segment : null;
};
