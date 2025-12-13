// src/components/GooeyNavbar.jsx
import { useRef, useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Lanyard from "./Lanyard";
import BrandIcon from "./BrandIcon";


const defaultColors = ["#FFD166", "#06B6D4", "#7C3BFF", "#FF6BCB", "#6EE7B7"];

// Create a particle DOM node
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
  const navigate = useNavigate();
  const location = useLocation();

  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const particleLayerRef = useRef(null);

  // Add pricing to links
  const displayedLinks = [...links, { label: "Pricing", href: "#pricing" }];

  // Helpers
  const noise = (n = 1) => n / 2 - Math.random() * n;
  const getXY = (distance, i, total) => {
    const angle = ((360 + noise(8)) / total) * i * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  // Particle generator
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
      const rotate = (noise(r / 10) + r / 20) * 10;
      const scale = 1 + noise(0.2);
      const color = colors[Math.floor(Math.random() * colors.length)];

      fragment.appendChild(
        createParticleNode({ start, end, time: t, scale, rotate, color })
      );
    }

    rootEl.appendChild(fragment);
    requestAnimationFrame(() => rootEl.classList.add("gs-active"));

    setTimeout(() => {
      [...rootEl.querySelectorAll(".gs-particle")].forEach((n) => n.remove());
      rootEl.classList.remove("gs-active");
    }, 1300);
  }, []);

  // Update underline
  const updateIndicator = useCallback(() => {
    if (!containerRef.current || !indicatorRef.current) return;

    const navItems = [...containerRef.current.querySelectorAll("li")];
    const item = navItems[activeIndex];
    if (!item) return;

    indicatorRef.current.style.transform = `translateX(${item.offsetLeft}px)`;
    indicatorRef.current.style.width = `${item.offsetWidth}px`;
  }, [activeIndex]);

  useEffect(() => {
    setTimeout(updateIndicator, 50);
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  // -----------------------------------------
  // MAIN ROUTER + LENIS AWARE CLICK HANDLER
  // -----------------------------------------
  const handleNavClick = (index, href) => async (e) => {
    e.preventDefault();
    setActiveIndex(index);
    setMenuOpen(false);

    if (particleLayerRef.current) makeParticles(particleLayerRef.current);

    const isHash = href.startsWith("#");
    const isHomeHash = href.startsWith("/#");

    // Case 1: Already on "/" and clicking "#section"
    if (isHash && location.pathname !== "/") {
      // navigate to home and pass the target anchor via state
      navigate("/", { state: { scrollTo: href } });
      return;
    }


    // Case 2: Clicking "/#section" while NOT on "/"
    if (isHash && location.pathname !== "/") {
      navigate("/");

      setTimeout(() => {
        if (window.__lenisScrollTo) {
          window.__lenisScrollTo(href, { duration: 1 });
        } else {
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);

      return;
    }

    // Case 3: Clicking pure "/" (Home)
    if (href === "/") {
      if (location.pathname !== "/") navigate("/");
      else {
        if (window.__lenisScrollTo) window.__lenisScrollTo(0);
      }
      return;
    }

    // Case 4: Normal internal navigation
    if (href.startsWith("/")) {
      navigate(href);
      return;
    }

    // Case 5: External link
    if (href.startsWith("http")) {
      window.open(href, "_blank");
    }
  };

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] md:w-auto">
      <style>{`
        .gs-effect { position:absolute; inset:0; pointer-events:none; z-index:0; }
        .gs-particle, .gs-point {
          display:block; position:absolute; top:50%; left:50%; border-radius:50%;
        }
        .gs-point { width:10px; height:10px; opacity:0; transform:scale(0); background:var(--color); }
        .gs-particle { width:16px; height:16px; opacity:0; }
        .gs-active .gs-particle {
          animation: gs-particle-move var(--time) cubic-bezier(.2,.9,.2,1) forwards;
        }
        .gs-active .gs-point {
          animation: gs-point-pop var(--time) cubic-bezier(.2,.9,.2,1) forwards;
        }
        @keyframes gs-particle-move {
          0% { transform: translate(var(--start-x), var(--start-y)) scale(var(--scale)); opacity:1; }
          100% { transform: translate(var(--end-x), var(--end-y)) scale(0.5); opacity:0; }
        }
        @keyframes gs-point-pop {
          0% { transform:scale(0); opacity:0; }
          30% { transform:scale(1); opacity:1; }
          100% { transform:scale(0); opacity:0; }
        }
      `}</style>

      <nav className="relative z-10 flex gap-10 items-center justify-between rounded-full px-6 py-3 shadow-lg bg-black/40 backdrop-blur-md border border-white/5">
  {/* Brand */}
  <div className="relative flex items-center gap-3">
    <a
      href="/"
      aria-label="Sellestial Devs Home"
      className="group flex items-center gap-3 select-none"
    >
      {/* Logo container */}
      <div className="h-9 w-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3BFF]/60 via-[#06B6D4]/50 to-[#4ADE80]/50 p-[1.5px] transition-transform duration-300 group-hover:scale-105">
        <div className="h-full w-full rounded-lg bg-black/90 flex items-center justify-center">
          <BrandIcon
            className="
              h-6 w-auto
              text-white
              transition-all duration-300
              group-hover:text-[#7C3BFF]
              drop-shadow-[0_0_10px_rgba(124,59,255,0.55)]
            "
          />
        </div>
      </div>

      {/* Text brand (desktop only) */}
      <span className="hidden md:block font-extrabold tracking-wide text-white leading-none">
        Sellestial
        <span className="text-[#7C3BFF] ml-1">Devs</span>
      </span>
    </a>

    {/* Lanyard */}
    <div className="absolute top-2 left-1/4 -translate-x-1/2 pointer-events-none hidden md:block">
      <Lanyard />
    </div>
  </div>

  {/* DESKTOP NAV */}
  <ul ref={containerRef} className="hidden md:flex gap-8 text-white font-medium relative">
    {displayedLinks.map((link, index) => (
      <li
        key={index}
        className={`cursor-pointer ${
          activeIndex === index
            ? "text-yellow-300 font-semibold"
            : "text-white/90 hover:text-white"
        }`}
        onClick={handleNavClick(index, link.href)}
      >
        <a href={link.href}>{link.label}</a>
      </li>
    ))}
    <span
      ref={indicatorRef}
      className="absolute -bottom-1 h-[3px] bg-yellow-400 rounded-full transition-all duration-500"
    />
  </ul>

  {/* MOBILE */}
  <button
    className="md:hidden text-white bg-white/5 px-3 py-2 rounded-md"
    onClick={() => setMenuOpen((s) => !s)}
  >
    {menuOpen ? "✕" : "☰"}
  </button>
</nav>


      {/* Particle Layer */}
      <div className="gs-effect" ref={particleLayerRef} />

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="absolute top-16 right-4 w-52 bg-black/80 rounded-lg p-3 shadow-xl md:hidden animate-slide-in">
          <ul className="flex flex-col gap-3 text-white">
            {displayedLinks.map((link, index) => (
              <li key={index} onClick={handleNavClick(index, link.href)}>
                <a className="block px-2 py-2 rounded-md" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GooeyNavbar;
