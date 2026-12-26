import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";

import { NAV_LINKS, SITE } from "@/config/site";
import { scrollToTop } from "@/utils/scroll";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  useEffect(() => scrollY.on("change", (value) => setScrolled(value > 12)), [scrollY]);
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKeyDown = (event) => event.key === "Escape" && setOpen(false);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = (event) => event.matches && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  const onLogoClick = () => {
    setOpen(false);
    if (pathname === "/") {
      scrollToTop();
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? "border-line bg-bg/90 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <motion.div className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent" style={{ scaleX: progress }} aria-hidden />

      <div className="container-site flex h-[4.5rem] items-center justify-between gap-4">
        <Logo onClick={onLogoClick} />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `relative block rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {link.label}
                      {isActive ? <span className="absolute inset-x-3.5 -bottom-px h-0.5 bg-accent" aria-hidden /> : null}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link to="/contact" className="btn btn-primary btn-sm hidden md:inline-flex">
            Start a project
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm h-10 w-10 !px-0 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t bg-bg lg:hidden"
          >
            <div className="container-site max-h-[calc(100dvh-4.5rem)] overflow-y-auto py-4" data-lenis-prevent>
              <ul>
                {NAV_LINKS.map((link) => (
                  <li key={link.to} className="border-b last:border-b-0">
                    <NavLink
                      to={link.to}
                      className={({ isActive }) => `block py-3.5 text-lg font-semibold ${isActive ? "text-accent" : "text-ink"}`}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <ThemeToggle />
                <a href={SITE.phoneHref} className="btn btn-secondary btn-sm">
                  {SITE.phone}
                </a>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
