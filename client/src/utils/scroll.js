import { useEffect } from "react";
import Lenis from "lenis";

let lenis = null;
let lockCount = 0;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) {
      return undefined;
    }

    lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
    return () => {
      lenis.destroy();
      lenis = null;
    };
  }, []);
}

const HEADER_OFFSET = 96;

export const scrollToTop = ({ immediate = false } = {}) => {
  if (lenis) {
    lenis.scrollTo(0, { immediate, force: true });
  } else {
    window.scrollTo({ top: 0, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
  }
};

export const scrollToElement = (element) => {
  // An element's own scroll margin replaces the header offset. Lenis already applies that margin.
  const margin = Number.parseFloat(window.getComputedStyle(element).scrollMarginTop) || 0;
  if (lenis) {
    lenis.scrollTo(element, { offset: margin ? 0 : -HEADER_OFFSET, force: true });
  } else {
    const top = element.getBoundingClientRect().top + window.scrollY - (margin || HEADER_OFFSET);
    window.scrollTo({ top, behavior: "auto" });
  }
};

/** Stops the page scrolling behind an overlay. Returns the matching unlock function. */
export const lockScroll = () => {
  lockCount += 1;
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";

  return () => {
    lockCount -= 1;
    if (lockCount === 0) {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  };
};
