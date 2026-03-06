import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";

const defaultEasing = (t) => 1 - Math.pow(1 - t, 3);

function withHashFallback(target) {
  if (typeof target !== "string") {
    return null;
  }

  const normalized = target.startsWith("#") ? target : `#${target}`;
  return document.querySelector(normalized) || document.querySelector(target);
}

export default function useLenis(options = {}) {
  const duration = options.duration ?? 1.05;
  const easing = options.easing ?? defaultEasing;
  const smooth = options.smooth ?? true;
  const smoothTouch = options.smoothTouch ?? false;
  const wheelMultiplier = options.wheelMultiplier ?? 1;
  const touchMultiplier = options.touchMultiplier ?? 1.5;
  const anchorDuration = options.anchorDuration ?? 0.9;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (window.__LENIS__) {
      try {
        window.__LENIS__.destroy();
      } catch {
        // noop
      }
      window.__LENIS__ = null;
      window.__lenisScrollTo = null;
    }

    const lenis = new Lenis({
      duration,
      easing,
      smooth,
      smoothTouch,
      wheelMultiplier,
      touchMultiplier,
    });

    window.__LENIS__ = lenis;
    window.__lenisScrollTo = (target, opts = {}) => {
      if (typeof target === "number") {
        lenis.scrollTo(target, opts);
        return;
      }

      if (target instanceof Element) {
        lenis.scrollTo(target, opts);
        return;
      }

      const found = withHashFallback(target);
      if (found) {
        lenis.scrollTo(found, opts);
      }
    };

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onAnchorClick = (event) => {
      const anchor = event.target.closest && event.target.closest('a[href^="#"]');
      if (!anchor) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href === "#") {
        return;
      }

      const element = withHashFallback(href);
      if (!element) {
        return;
      }

      event.preventDefault();
      lenis.scrollTo(element, { duration: anchorDuration });
    };

    document.addEventListener("click", onAnchorClick, { passive: false });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("click", onAnchorClick);

      try {
        lenis.destroy();
      } catch {
        // noop
      }

      window.__LENIS__ = null;
      window.__lenisScrollTo = null;
    };
  }, [anchorDuration, duration, easing, smooth, smoothTouch, touchMultiplier, wheelMultiplier]);
}