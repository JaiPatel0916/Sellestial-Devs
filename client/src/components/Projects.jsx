// src/components/Projects.jsx
import React, { useEffect, useRef, useState } from "react";
import InfiniteMenu from "./InfiniteMenu";

// Use import.meta.url to create robust URLs (works with canvas renderers + Vite)
const Project1 = new URL("../assets/Project1.png", import.meta.url).href;
const Project2 = new URL("../assets/Project2.png", import.meta.url).href;
// If you have a third local image, add similarly:
// const Project3 = new URL("../assets/Project3.png", import.meta.url).href;

const SAMPLE_ITEMS = [
  {
    image: Project1, // <-- use the imported variable (not a string)
    link: "https://apnakabadiwala.com/",
    title: "Apna Kabadi Wala",
    description: "A streamlined web platform that enables users to easily book scrap pickup services, and get transparent scrap value estimates — making recycling simple and accessible.",
  },
  {
    image: Project2,
    link: "https://drshivclinic.netlify.app/",
    title: "Dr. Shiv Clinic",
    description: "A modern clinic website enabling patients to book appointments online with real-time confirmation for Dr. Shiv Clinic in Nagpur.",
  },
//   {
//     image: "https://picsum.photos/760/520?random=3",
//     link: "/projects/project-3",
//     title: "Portfolio Site",
//     description: "Modern portfolio with CMS and SEO optimizations.",
//   },
];

export default function Projects({ items = SAMPLE_ITEMS }) {
  const rootRef = useRef(null);
  const hintRef = useRef(null);
  const menuContainerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      setVisible(true);
      return;
    }
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }
    const el = rootRef.current;
    if (!el) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const hintEl = hintRef.current;
    if (!hintEl) return;
    const onFirst = () => {
      hintEl.classList.add("opacity-0", "pointer-events-none");
      setTimeout(() => (hintEl.style.display = "none"), 420);
      window.removeEventListener("pointerdown", onFirst);
      window.removeEventListener("touchstart", onFirst);
      window.removeEventListener("keydown", onFirst);
    };
    window.addEventListener("pointerdown", onFirst, { once: true });
    window.addEventListener("touchstart", onFirst, { once: true });
    window.addEventListener("keydown", onFirst, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirst);
      window.removeEventListener("touchstart", onFirst);
      window.removeEventListener("keydown", onFirst);
    };
  }, []);

  useEffect(() => {
    const container = menuContainerRef.current;
    if (!container) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const focusable = Array.from(
          container.querySelectorAll("a, button, [tabindex]:not([tabindex='-1'])")
        ).filter((n) => !n.hasAttribute("disabled"));
        if (!focusable.length) return;
        const idx = focusable.indexOf(document.activeElement);
        if (e.key === "ArrowRight") {
          const next = focusable[(idx + 1 + focusable.length) % focusable.length];
          next?.focus?.();
          e.preventDefault();
        } else {
          const prev = focusable[(idx - 1 + focusable.length) % focusable.length];
          prev?.focus?.();
          e.preventDefault();
        }
      }
    };
    container.addEventListener("keydown", onKey);
    return () => container.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      id="portfolio"
      ref={rootRef}
      aria-labelledby="projects-heading"
      className="relative py-16 px-6 md:px-12 lg:px-24"
      style={{
        background:
          "radial-gradient(800px 400px at 10% 10%, rgba(9,12,20,0.5), transparent 6%), radial-gradient(900px 450px at 90% 90%, rgba(6,8,15,0.45), transparent 8%), linear-gradient(180deg,#020312 0%, #070916 100%)",
      }}
    >
      <div className="max-w-6xl mx-auto text-center mb-8">
        <h2 id="projects-heading" className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white">
          Portfolio
        </h2>
        <p className="mt-3 text-gray-300 max-w-3xl mx-auto">
          A selection of recent work — drag to explore more projects.
        </p>
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div
          ref={hintRef}
          className="absolute right-6 top-4 z-20 flex items-center gap-3 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.04)] text-sm text-gray-300 px-3 py-2 rounded-full backdrop-blur-sm transition-opacity duration-300"
          aria-hidden
        >
          <svg className="w-4 h-4 text-white animate-pulse" viewBox="0 0 24 24" fill="none">
            <path d="M4 12h16M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="whitespace-nowrap">Drag to see more projects</span>
        </div>

        <div
          ref={menuContainerRef}
          className={`relative w-full h-[520px] md:h-[420px] lg:h-[500px] rounded-xl overflow-hidden ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-6"
          } transition-all duration-600`}
        >
          {typeof InfiniteMenu !== "undefined" && InfiniteMenu ? (
            <div className="h-full w-full">
              {/* InfiniteMenu often expects image URLs; we passed items with `image` as URLs above */}
              <InfiniteMenu items={itemsWithLazy(itemsOrDefault(items))} aria-label="Portfolio" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
              {items.map((it, idx) => (
                <a
                  key={idx}
                  href={it.link}
                  className="block rounded-lg overflow-hidden shadow-lg border border-[rgba(255,255,255,0.03)] bg-[rgba(255,255,255,0.02)] focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <img src={it.image} alt={it.title} loading="lazy" className="w-full h-48 object-cover" />
                  
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-white">{it.title}</h3>
                    <p className="text-sm text-slate-300 mt-1">{it.description}</p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

    </section>
  );
}

function itemsOrDefault(external) {
  return external || SAMPLE_ITEMS;
}

function itemsWithLazy(list) {
  try {
    return list.map((it) => {
      return {
        ...it,
        imgNode: (
          <img
            src={it.image}
            alt={it.title || "project image"}
            loading="lazy"
            decoding="async"
            width={1200}
            height={800}
            className="w-full h-full object-cover"
            style={{ display: "block" }}
          />
        ),
      };
    });
  } catch (e) {
    return list;
  }
}
