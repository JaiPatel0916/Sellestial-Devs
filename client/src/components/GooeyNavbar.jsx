import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import sdLogo from "../assets/sd logo.png";

function isHashLink(href) {
  return typeof href === "string" && href.startsWith("#");
}

export default function GooeyNavbar({ links = [] }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const progressBarRef = useRef(null);
  const progressRef = useRef(-1);

  const visibleLinks = useMemo(() => links, [links]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      );
      const nextProgress = Math.min(1, scrollTop / maxScroll);
      if (Math.abs(nextProgress - progressRef.current) > 0.002) {
        progressRef.current = nextProgress;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${nextProgress})`;
        }
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId) {
        return;
      }
      rafId = requestAnimationFrame(updateProgress);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    const hashLinks = visibleLinks.filter((item) => isHashLink(item.href));
    if (!hashLinks.length) {
      return;
    }

    const elements = hashLinks
      .map((item) => ({ href: item.href, el: document.querySelector(item.href) }))
      .filter((item) => item.el);

    if (!elements.length) {
      return;
    }

    const ratios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(`#${entry.target.id}`, entry.intersectionRatio);
        });

        const sorted = [...ratios.entries()].sort((a, b) => b[1] - a[1]);
        const [top] = sorted;
        if (top && top[1] > 0.2) {
          setActiveHash((current) => (current === top[0] ? current : top[0]));
        } else {
          setActiveHash((current) => (current === "" ? current : ""));
        }
      },
      {
        root: null,
        threshold: [0.2, 0.4, 0.65],
        rootMargin: "-20% 0px -40% 0px",
      }
    );

    elements.forEach(({ el }) => observer.observe(el));

    return () => observer.disconnect();
  }, [location.pathname, visibleLinks]);

  const handleNav = (href) => (event) => {
    event.preventDefault();
    setMobileOpen(false);

    if (href === "/") {
      if (location.pathname !== "/") {
        navigate("/");
      } else if (window.__lenisScrollTo) {
        window.__lenisScrollTo(0, { duration: 0.9 });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (isHashLink(href)) {
      if (location.pathname !== "/") {
        navigate("/", { state: { scrollTo: href } });
        return;
      }

      const target = document.querySelector(href);
      if (target && window.__lenisScrollTo) {
        window.__lenisScrollTo(target, { duration: 0.9 });
      } else {
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (href.startsWith("/")) {
      navigate(href);
      return;
    }

    window.open(href, "_blank", "noopener,noreferrer");
  };

  const isActive = (href) => {
    if (href === "/") {
      return location.pathname === "/" && !activeHash;
    }

    if (isHashLink(href)) {
      return location.pathname === "/" && activeHash === href;
    }

    return location.pathname === href;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[1200] px-4 pt-4">
      <div className="mx-auto max-w-7xl pointer-events-none">
        <nav
          id="site-nav"
          role="navigation"
          aria-label="Primary"
          className="pointer-events-auto relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/72 px-4 py-3 shadow-[0_18px_36px_rgba(2,6,23,0.45)] backdrop-blur-xl"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/10">
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 transition-transform duration-150"
              style={{ transform: "scaleX(0)" }}
              aria-hidden
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <a
              href="/"
              onClick={handleNav("/")}
              className="group flex items-center gap-3 rounded-lg px-2 py-1"
              aria-label="Sellestial Devs home"
            >
              <div className="grid h-10 w-12 place-items-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-cyan-300/20 via-sky-300/10 to-emerald-300/10 p-1">
                <img
                  src={sdLogo}
                  alt="Sellestial Devs logo"
                  className="h-full w-full object-contain"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="hidden min-[420px]:block">
                <div className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200/80">
                  Sellestial
                </div>
                <div className="text-xs text-slate-300">Digital Product Studio</div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((current) => !current)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-100 md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label="Toggle navigation menu"
            >
              <span className="text-lg">{mobileOpen ? "X" : "="}</span>
            </button>

            <ul className="hidden items-center gap-2 md:flex">
              {visibleLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={handleNav(link.href)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-white text-slate-950"
                          : "text-slate-200 hover:bg-white/10 hover:text-white"
                      }`}
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href="#contact"
                  onClick={handleNav("#contact")}
                  className="ml-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-300 px-4 py-2 text-sm font-semibold text-slate-900"
                >
                  Start Project
                </a>
              </li>
            </ul>
          </div>

          {mobileOpen && (
            <div id="mobile-nav" className="mt-3 border-t border-white/10 pt-3 md:hidden">
              <ul className="grid gap-2">
                {visibleLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={handleNav(link.href)}
                        className={`block rounded-lg px-3 py-2 text-sm ${
                          active
                            ? "bg-white text-slate-950"
                            : "bg-white/[0.04] text-slate-100 hover:bg-white/10"
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
