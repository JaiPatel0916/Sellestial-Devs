// src/utils/useLenis.js
import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function useLenis(options = {}) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Ensure ScrollTrigger registered
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (e) {
      // ignore if already registered
    }

    // If a global lenis already exists (hot reload), destroy it to avoid duplicates
    if (window.__LENIS__) {
      try {
        window.__LENIS__.destroy();
      } catch (e) {}
      window.__LENIS__ = null;
      window.__lenisScrollTo = null;
    }

    // IMPORTANT: disable native CSS smooth behavior so Lenis is authoritative
    try {
      document.documentElement.style.scrollBehavior = "auto";
      document.body.style.scrollBehavior = "auto";
    } catch (e) {
      // ignore
    }

    // Create Lenis instance
    const lenis = new Lenis({
      duration: options.duration ?? 1.2,
      easing: options.easing ?? (t => 1 - Math.pow(1 - t, 3)),
      smooth: options.smooth ?? true,
      smoothTouch: options.smoothTouch ?? false,
      wheelMultiplier: options.wheelMultiplier ?? 1,
      touchMultiplier: options.touchMultiplier ?? 2,
      // option to specify element if needed: el: options.el ?? undefined
    });

    // Expose for debugging/programmatic use
    window.__LENIS__ = lenis;
    window.__lenisScrollTo = (target, opts = {}) => {
      if (!window.__LENIS__) return;
      if (typeof target === "number") {
        lenis.scrollTo(target, opts);
      } else if (typeof target === "string") {
        // allow ids without # too
        const sel = target.startsWith("#") ? target : `#${target}`;
        const el = document.querySelector(sel);
        if (el) {
          lenis.scrollTo(el, opts);
        } else {
          // try raw selector as fallback
          const el2 = document.querySelector(target);
          if (el2) lenis.scrollTo(el2, opts);
        }
      } else if (target instanceof Element) {
        lenis.scrollTo(target, opts);
      }
    };

    // Simple debug flag (remove or set false in production)
    const debug = !!options.debug;
    if (debug) {
      console.info("[useLenis] initialized lenis:", lenis);
    }

    // RAF loop (call lenis.raf each frame)
    let rafId = null;
    const onRaf = (time) => {
      try {
        lenis.raf(time);
      } catch (e) {
        // swallow to avoid breaking app
        if (debug) console.error("[useLenis] lenis.raf error", e);
      }
      // Keep ScrollTrigger in sync
      if (ScrollTrigger && typeof ScrollTrigger.update === "function") {
        ScrollTrigger.update();
      }
      rafId = requestAnimationFrame(onRaf);
    };
    rafId = requestAnimationFrame(onRaf);

    // Refresh ScrollTrigger after layout settles
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          ScrollTrigger?.refresh();
        } catch (e) {
          if (debug) console.warn("[useLenis] ScrollTrigger.refresh error", e);
        }
      });
    });

    // Refresh on resize/orientationchange
    const onResize = () => {
      setTimeout(() => {
        try {
          ScrollTrigger?.refresh();
        } catch (e) {
          if (debug) console.warn("[useLenis] refresh on resize failed", e);
        }
      }, 120);
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });

    // Intercept anchor clicks with hash targets and use Lenis scrollTo
    // This ensures Navbar anchors scroll smoothly via Lenis (instead of instant native jump)
    const anchorHandler = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#" || href === "#!") return;
      // If element exists for the anchor, hijack and use lenis
      const sel = href.startsWith("#") ? href : `#${href}`;
      const el = document.querySelector(sel);
      if (el && window.__lenisScrollTo) {
        e.preventDefault();
        window.__lenisScrollTo(el, { duration: options.anchorDuration ?? 1.0 });
      }
    };
    document.addEventListener("click", anchorHandler, { passive: false });

    // Return cleanup
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.removeEventListener("click", anchorHandler);
      try {
        lenis.destroy();
      } catch (e) {}
      window.__LENIS__ = null;
      window.__lenisScrollTo = null;
      if (debug) console.info("[useLenis] lenis destroyed");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(options)]);
}
