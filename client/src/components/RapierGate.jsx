// src/components/RapierGate.jsx
import React, { useEffect, useState } from "react";

/**
 * Simple RapierGate:
 * - tries to import and init @dimforge/rapier3d-compat (the recommended runtime for @react-three/rapier)
 * - if not present, it will quietly continue and allow the app to render (no physics)
 *
 * This avoids Vite resolution issues and is reliable.
 */
export default function RapierGate({ children, fallback = null }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        // Try the recommended compat package only.
        const compat = await import("@dimforge/rapier3d-compat").catch(() => null);

        if (compat && typeof compat.init === "function") {
          // call init; if it returns a promise, await it
          const maybePromise = compat.init({});
          if (maybePromise && typeof maybePromise.then === "function") {
            await maybePromise;
          }
          // Now rapier is initialized
        }
      } catch (err) {
        // Don't block the UI — log so you can see if something unexpected happened.
        // If compat isn't installed, that's fine: the app will continue without physics.
        // eslint-disable-next-line no-console
        console.warn("RapierGate: initialization failed or compat not available:", err);
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return ready ? <>{children}</> : fallback;
}
