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
    let rafId = 0;
    let ticking = false;

    const render = () => {
      ticking = false;
      const viewportMid = window.innerHeight * 0.5;

      visible.forEach((el) => {
        const speed = Number.parseFloat(el.getAttribute("data-parallax") || "0.12");
        const rect = el.getBoundingClientRect();
        const elementMid = rect.top + rect.height * 0.5;
        const offset = (viewportMid - elementMid) * speed;
        el.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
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
    requestRender();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", requestRender);
      window.removeEventListener("resize", requestRender);
      window.cancelAnimationFrame(rafId);
      nodes.forEach((node) => node.style.removeProperty("--parallax-y"));
    };
  }, [selector]);
}