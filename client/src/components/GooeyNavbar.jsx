import { useRef, useEffect, useState } from "react";
import Lanyard from "./Lanyard"


const GooeyNavbar = ({ links }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const indicatorRef = useRef(null);
  const containerRef = useRef(null);
  const filterRef = useRef(null);

  // --- Gooey Particles ---
  const noise = (n = 1) => n / 2 - Math.random() * n;
  const getXY = (distance, pointIndex, totalPoints) => {
    const angle =
      ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };
  const createParticle = (i, t, d, r, colors, count) => {
    let rotate = noise(r / 10);
    return {
      start: getXY(d[0], count - i, count),
      end: getXY(d[1] + noise(7), count - i, count),
      time: t,
      scale: 1 + noise(0.2),
      color: colors[Math.floor(Math.random() * colors.length)],
      rotate: rotate > 0 ? (rotate + r / 20) * 10 : (rotate - r / 20) * 10,
    };
  };
  const makeParticles = (element) => {
    const count = 10;
    const d = [90, 10];
    const r = 100;
    element.style.setProperty("--time", `1200ms`);
    for (let i = 0; i < count; i++) {
      const t = 800 + noise(300);
      const p = createParticle(i, t, d, r, [1, 2, 3, 4, 5], count);

      setTimeout(() => {
        const particle = document.createElement("span");
        const point = document.createElement("span");
        particle.classList.add("particle");
        particle.style.setProperty("--start-x", `${p.start[0]}px`);
        particle.style.setProperty("--start-y", `${p.start[1]}px`);
        particle.style.setProperty("--end-x", `${p.end[0]}px`);
        particle.style.setProperty("--end-y", `${p.end[1]}px`);
        particle.style.setProperty("--time", `${p.time}ms`);
        particle.style.setProperty("--scale", `${p.scale}`);
        particle.style.setProperty(
          "--color",
          `var(--color-${p.color}, white)`
        );
        particle.style.setProperty("--rotate", `${p.rotate}deg`);
        point.classList.add("point");
        particle.appendChild(point);
        element.appendChild(particle);
        requestAnimationFrame(() => {
          element.classList.add("active");
        });
        setTimeout(() => {
          try {
            element.removeChild(particle);
          } catch { }
        }, t);
      }, 30);
    }
  };

  // --- Underline Indicator ---
  useEffect(() => {
    if (!containerRef.current || !indicatorRef.current) return;
    const navItems = containerRef.current.querySelectorAll("li");
    if (navItems[activeIndex]) {
      const { offsetLeft, offsetWidth } = navItems[activeIndex];
      indicatorRef.current.style.transform = `translateX(${offsetLeft}px)`;
      indicatorRef.current.style.width = `${offsetWidth}px`;
    }
  }, [activeIndex]);

  // --- Handle Nav Click ---
  const handleClick = (index) => {
    setActiveIndex(index);
    if (filterRef.current) {
      const particles = filterRef.current.querySelectorAll(".particle");
      particles.forEach((p) => filterRef.current.removeChild(p));
      makeParticles(filterRef.current);
    }
    setMenuOpen(false); // close mobile drawer
  };

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] md:w-auto">
      <style>{`
        .effect {
          position:absolute;
          pointer-events:none;
        }
        .particle,.point {
          display:block;
          opacity:0;
          width:16px;
          height:16px;
          border-radius:9999px;
          transform-origin:center;
        }
        .particle {
          position:absolute;
          top:50%;
          left:50%;
          animation: particle var(--time) ease forwards;
        }
        .point {
          background: var(--color);
          opacity:1;
          animation: point var(--time) ease;
        }
        @keyframes particle {
          0% { transform: rotate(0deg) translate(var(--start-x),var(--start-y)); opacity:1; }
          100% { transform: rotate(var(--rotate)) translate(var(--end-x),var(--end-y)); opacity:0; }
        }
        @keyframes point {
          0% { transform:scale(0); opacity:0; }
          40% { opacity:1; }
          100% { transform:scale(0); opacity:0; }
        }
      `}</style>

      {/* Floating pill navbar container */}
      <nav className="backdrop-blur-lg bg-black/40 rounded-full shadow-lg px-6 py-3 flex items-center justify-between">
        {/* Brand */}
        {/* Brand + Lanyard */}
        <div className="relative flex items-center justify-center">
          {/* (Optional placeholder text for sizing) */}
          <div className="font-bold text-lg text-white">⚡Sellestial Devs</div>

          {/* Attach lanyard BELOW the navbar */}
          <div className="absolute top-full left-1/2 -translate-x-1/2">
            <Lanyard />
          </div>
        </div>
        {/* Desktop nav */}
        <ul
          ref={containerRef}
          className="hidden md:flex relative gap-8 text-white font-medium ml-8"
        >
          {links.map((link, index) => (
            <li
              key={index}
              className={`cursor-pointer ${activeIndex === index ? "text-yellow-300 font-bold" : ""
                }`}
              onClick={() => handleClick(index)}
            >
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
          {/* Underline Indicator */}
          <span
            ref={indicatorRef}
            className="absolute -bottom-1 h-[3px] bg-yellow-400 rounded-full transition-transform duration-500 ease-in-out"
          />
        </ul>

        {/* Hamburger (mobile) */}
        <button
          className="md:hidden text-white ml-auto"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile menu drawer */}
      {menuOpen && (
        <div className="absolute top-16 right-0 w-48 bg-black/80 rounded-lg p-4 shadow-xl md:hidden animate-slide-in">
          <ul className="flex flex-col gap-4 text-white">
            {links.map((link, index) => (
              <li
                key={index}
                className={`cursor-pointer ${activeIndex === index ? "text-yellow-300" : ""
                  }`}
                onClick={() => handleClick(index)}
              >
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Particle Filter Layer */}
      <span className="effect filter absolute inset-0" ref={filterRef}></span>
    </div>
  );
};

export default GooeyNavbar;