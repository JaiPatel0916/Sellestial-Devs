// src/components/GooeyNavbar.jsx
import { useRef, useEffect, useState, useCallback } from "react";
import Lanyard from "./Lanyard";

/**
 * GooeyNavbar
 * - Lightweight particle burst on click (batched, performance-friendly)
 * - Underline indicator with ResizeObserver for robust positioning
 * - Mobile drawer + accessible nav items
 * - Automatically adds a "Pricing" link at the end if not present
 *
 * Replace your old GooeyNavbar with this file.
 */

const defaultColors = ["#FFD166", "#06B6D4", "#7C3BFF", "#FF6BCB", "#6EE7B7"];

const createParticleNode = (p) => {
  const particle = document.createElement("span");
  const point = document.createElement("span");
  particle.className = "gs-particle";
  point.className = "gs-point";
  particle.style.setProperty("--start-x", `${p.start[0]}px`);
  particle.style.setProperty("--start-y", `${p.start[1]}px`);
  particle.style.setProperty("--end-x", `${p.end[0]}px`);
  particle.style.setProperty("--end-y", `${p.end[1]}px`);
  particle.style.setProperty("--time", `${p.time}ms`);
  particle.style.setProperty("--scale", `${p.scale}`);
  particle.style.setProperty("--rotate", `${p.rotate}deg`);
  particle.style.setProperty("--color", p.color);
  particle.appendChild(point);
  return particle;
};

const GooeyNavbar = ({ links = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const particleLayerRef = useRef(null);
  const resizeObserverRef = useRef(null);

  // ensure pricing exists (do not mutate original array)
  const displayedLinks = (Array.isArray(links) ? links.slice() : []).concat([{ label: "Pricing", href: "#pricing" }]);

  // --- helper: create points around a circle with noise
  const noise = (n = 1) => n / 2 - Math.random() * n;
  const getXY = (distance, pointIndex, totalPoints) => {
    const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  // batched particle generator (fast)
  const makeParticles = useCallback((rootEl, colors = defaultColors) => {
    if (!rootEl) return;
    const count = 10;
    const d = [90, 10];
    const r = 90;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const t = 700 + Math.round(noise(300));
      const start = getXY(d[0], count - i, count);
      const end = getXY(d[1] + noise(7), count - i, count);
      const rotate = (noise(r / 10) > 0 ? noise(r / 10) + r / 20 : noise(r / 10) - r / 20) * 10;
      const scale = 1 + noise(0.2);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const particle = createParticleNode({
        start,
        end,
        time: t,
        scale,
        rotate,
        color,
      });
      fragment.appendChild(particle);
    }

    // append all particles at once
    rootEl.appendChild(fragment);

    // trigger animation by forcing a reflow then adding active class
    // (CSS animation uses var(--time) for duration)
    requestAnimationFrame(() => {
      rootEl.classList.add("gs-active");
    });

    // cleanup after max time
    const maxTime = 1400;
    const cleanup = setTimeout(() => {
      try {
        // remove all particle children added (select by class)
        const children = Array.from(rootEl.querySelectorAll(".gs-particle"));
        children.forEach((c) => c.remove());
      } catch (e) {
        /* ignore */
      }
      rootEl.classList.remove("gs-active");
    }, maxTime);

    return () => clearTimeout(cleanup);
  }, []);

  // Update underline indicator position
  const updateIndicator = useCallback(() => {
    if (!containerRef.current || !indicatorRef.current) return;
    const navItems = Array.from(containerRef.current.querySelectorAll("li"));
    const item = navItems[activeIndex];
    if (!item) {
      indicatorRef.current.style.transform = `translateX(0px)`;
      indicatorRef.current.style.width = `0px`;
      return;
    }
    const { offsetLeft, offsetWidth } = item;
    indicatorRef.current.style.transform = `translateX(${offsetLeft}px)`;
    indicatorRef.current.style.width = `${offsetWidth}px`;
  }, [activeIndex]);

  // ResizeObserver to auto-update indicator on layout changes
  useEffect(() => {
    if (!containerRef.current) return;
    updateIndicator();
    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(containerRef.current);
    resizeObserverRef.current = ro;
    window.addEventListener("resize", updateIndicator);
    window.addEventListener("orientationchange", updateIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateIndicator);
      window.removeEventListener("orientationchange", updateIndicator);
    };
  }, [updateIndicator]);

  // Keep indicator updated when links change
  useEffect(() => {
    updateIndicator();
    // small timeout to handle fonts/layout changes
    const t = setTimeout(updateIndicator, 120);
    return () => clearTimeout(t);
  }, [displayedLinks.length, updateIndicator]);

  // Click/keyboard handler
  const handleActivate = useCallback(
    (index, anchorHref, e) => {
      e?.preventDefault();
      setActiveIndex(index);
      setMenuOpen(false);
      // create particles at particle layer
      if (particleLayerRef.current) {
        makeParticles(particleLayerRef.current);
      }
      // if anchor is an in-page anchor, use lenis if available
      if (anchorHref && anchorHref.startsWith("#")) {
        const id = anchorHref;
        const el = document.querySelector(id);
        if (el) {
          if (window.__lenisScrollTo) {
            window.__lenisScrollTo(el, { duration: 0.9 });
          } else {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }
      } else if (anchorHref && anchorHref !== "#") {
        // normal navigation fallback
        if (anchorHref.startsWith("/")) {
          // let router handle it normally — if using react-router, you likely want <Link> instead.
          window.location.href = anchorHref;
        } else if (anchorHref.startsWith("http")) {
          window.open(anchorHref, "_blank", "noopener");
        }
      }
    },
    [makeParticles]
  );

  // keyboard support for nav items (Enter/Space to activate)
  const onKeyNav = (index, href) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      handleActivate(index, href, e);
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (resizeObserverRef.current) {
        try {
          resizeObserverRef.current.disconnect();
        } catch {}
      }
    };
  }, []);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] md:w-auto">
      {/* inline scoped CSS for particle animations (kept minimal) */}
      <style>{`
        .gs-effect { position:absolute; inset:0; pointer-events:none; z-index:0; }
        .gs-particle, .gs-point { display:block; border-radius:9999px; transform-origin:center; position:absolute; top:50%; left:50%; }
        .gs-point { width:10px; height:10px; opacity:0; transform: scale(0); background: var(--color); }
        .gs-particle { width:16px; height:16px; opacity:0; }
        .gs-active .gs-particle {
          animation: gs-particle-move var(--time, 900ms) cubic-bezier(.2,.9,.2,1) forwards;
        }
        .gs-active .gs-point {
          animation: gs-point-pop var(--time, 900ms) cubic-bezier(.2,.9,.2,1) forwards;
        }
        @keyframes gs-particle-move {
          0% { transform: rotate(0deg) translate(var(--start-x), var(--start-y)) scale(var(--scale)); opacity:1; }
          100% { transform: rotate(var(--rotate)) translate(var(--end-x), var(--end-y)) scale(0.8); opacity:0; }
        }
        @keyframes gs-point-pop {
          0% { transform: scale(0); opacity:0; }
          30% { transform: scale(1); opacity:1; }
          100% { transform: scale(0); opacity:0; }
        }

        /* simple slide-in animation for mobile menu */
        @keyframes slide-in {
          from { transform: translateY(-8px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-in { animation: slide-in 220ms ease; }
      `}</style>

      {/* Nav pill */}
      <nav
        className="relative z-10 flex items-center justify-between rounded-full px-6 py-3 shadow-lg bg-black/40 backdrop-blur-md border border-white/5"
        role="navigation"
        aria-label="Primary"
      >
        {/* Brand + lanyard */}
        <div className="relative flex items-center gap-3">
          <div className="font-bold text-lg text-white select-none">⚡Sellestial DEVs</div>

          <div className="absolute top-full left-1/2 -translate-x-1/2 pointer-events-none">
            <Lanyard />
          </div>
        </div>

        {/* Desktop nav */}
        <ul
          ref={containerRef}
          className="hidden md:flex items-center gap-8 ml-8 text-white font-medium relative"
        >
          {displayedLinks.map((link, index) => (
            <li
              key={index}
              className={`relative cursor-pointer transition-colors duration-200 ${activeIndex === index ? "text-yellow-300 font-semibold" : "text-white/90 hover:text-white"}`
              }
              onClick={(e) => handleActivate(index, link.href, e)}
              role="menuitem"
              tabIndex={0}
              onKeyDown={onKeyNav(index, link.href)}
              aria-current={activeIndex === index ? "page" : undefined}
            >
              <a href={link.href} className="inline-block px-1 py-1">{link.label}</a>
            </li>
          ))}

          {/* underline indicator */}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="absolute -bottom-1 h-[3px] bg-yellow-400 rounded-full transition-all duration-500 ease-in-out"
            style={{ width: 0, transform: "translateX(0px)" }}
          />
        </ul>

        {/* Mobile hamburger */}
        <div className="md:hidden ml-4 flex items-center">
          <button
            onClick={() => setMenuOpen((s) => !s)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
            className="text-white bg-white/5 px-3 py-2 rounded-md"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Particle layer sits under nav visually but appended here for positioning */}
      <div className="gs-effect" ref={particleLayerRef} aria-hidden="true" />

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="absolute top-16 right-4 w-52 bg-black/80 rounded-lg p-3 shadow-xl md:hidden animate-slide-in">
          <ul className="flex flex-col gap-3 text-white">
            {displayedLinks.map((link, index) => (
              <li key={index} className={`cursor-pointer ${activeIndex === index ? "text-yellow-300 font-semibold" : "text-white/90"}`} onClick={(e) => handleActivate(index, link.href, e)}>
                <a href={link.href} className="block px-2 py-2 rounded-md">{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GooeyNavbar;
