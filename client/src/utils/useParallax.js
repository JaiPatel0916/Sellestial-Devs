import { useEffect } from "react";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function useParallax(selector = "[data-parallax]") {
  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) {
      return;
    }

    const nodes = Array.from(document.querySelectorAll(selector));
    if (!nodes.length) {
      return;
    }

    const visible = new Set();
    const previousOffsets = new WeakMap();
    let rafId = 0;
    let ticking = false;

    const render = () => {
      ticking = false;
      if (visible.size === 0 || document.visibilityState === "hidden") {
        return;
      }
      const viewportMid = window.innerHeight * 0.5;

      visible.forEach((el) => {
        const speed = Number.parseFloat(el.getAttribute("data-parallax") || "0.12");
        const rect = el.getBoundingClientRect();
        const elementMid = rect.top + rect.height * 0.5;
        const nextOffset = Number(((viewportMid - elementMid) * speed).toFixed(2));
        const prevOffset = previousOffsets.get(el);
        if (prevOffset === undefined || Math.abs(nextOffset - prevOffset) >= 0.2) {
          previousOffsets.set(el, nextOffset);
          el.style.setProperty("--parallax-y", `${nextOffset}px`);
        }
      });
    };

    const requestRender = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      rafId = window.requestAnimationFrame(render);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target);
          } else {
            visible.delete(entry.target);
            previousOffsets.delete(entry.target);
            entry.target.style.removeProperty("--parallax-y");
          }
        });
        requestRender();
      },
      { root: null, rootMargin: "20% 0px 20% 0px", threshold: 0 }
    );

    nodes.forEach((node) => io.observe(node));

    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestRender);
    document.addEventListener("visibilitychange", requestRender, { passive: true });
    requestRender();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", requestRender);
      window.removeEventListener("resize", requestRender);
      document.removeEventListener("visibilitychange", requestRender);
      window.cancelAnimationFrame(rafId);
      nodes.forEach((node) => node.style.removeProperty("--parallax-y"));
    };
  }, [selector]);
}
