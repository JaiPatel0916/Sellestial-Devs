import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import GooeyNavbar from "./components/GooeyNavbar";
import LandingPage from "./components/LandingPage";
import Pricing from "./components/Pricing";
import Projects from "./components/Projects";
import Services from "./components/Services";
import { ParticleTextEffect } from "@/components/ui/particle-text-effect";
import { ADMIN_PANEL_PATH, isAdminPanelPath } from "@/config/routes";
import { ContactModalProvider } from "./context/ContactModalContext";
import useLenis from "./utils/useLenis";
import useParallax from "./utils/useParallax";
import { trackPageView } from "./utils/visitor";

const Terms = lazy(() => import("./components/Terms"));
const Privacy = lazy(() => import("./components/Privacy"));
const NotFound = lazy(() => import("./components/NotFound"));
const AdminPanel = lazy(() => import("@/components/ui/demo"));
const ContactModal = lazy(() => import("./components/ContactModal"));

const PAGE_META = {
  "/": {
    title: "Sellestial Devs | UI/UX, Development, SEO",
    description:
      "Sellestial Devs creates conversion-ready websites with premium UI/UX, strong performance, and technical SEO built in.",
  },
  "/terms": {
    title: "Terms and Conditions | Sellestial Devs",
    description:
      "Read Sellestial Devs terms and conditions for project scope, delivery, pricing, ownership, and support policies.",
  },
  "/privacy": {
    title: "Privacy Policy | Sellestial Devs",
    description:
      "Learn how Sellestial Devs handles contact data, analytics data, security, and privacy rights.",
  },
  [ADMIN_PANEL_PATH]: {
    title: "Admin Panel | Sellestial Devs",
    description: "Manage pricing, promo codes, visitors, and contact requests for Sellestial Devs.",
  },
};

const NOT_FOUND_META = {
  title: "404 | Sellestial Devs",
  description: "The requested page does not exist.",
};

function RouteMeta() {
  const location = useLocation();

  useEffect(() => {
    const current = PAGE_META[location.pathname] || NOT_FOUND_META;
    document.title = current.title;

    let desc = document.querySelector('meta[name="description"]');
    if (!desc) {
      desc = document.createElement("meta");
      desc.setAttribute("name", "description");
      document.head.appendChild(desc);
    }
    desc.setAttribute("content", current.description);

    const canonicalHref =
      location.pathname === "/"
        ? "https://www.sellestial.dev/"
        : `https://www.sellestials.com${location.pathname}`;

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalHref);
  }, [location.pathname]);

  return null;
}

function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  useParallax();

  useEffect(() => {
    const targetHash = location.state?.scrollTo;
    if (!targetHash) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 45;

    const tryScroll = () => {
      if (cancelled) {
        return;
      }

      attempts += 1;
      const target = document.querySelector(targetHash);
      if (target) {
        if (window.__lenisScrollTo) {
          window.__lenisScrollTo(target, { duration: 0.95 });
        } else {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        navigate(location.pathname, { replace: true, state: {} });
        return;
      }

      if (attempts < maxAttempts) {
        setTimeout(tryScroll, 60);
      } else {
        navigate(location.pathname, { replace: true, state: {} });
      }
    };

    setTimeout(tryScroll, 20);

    return () => {
      cancelled = true;
    };
  }, [location, navigate]);

  return (
    <>
      <LandingPage />
      <About />
      <Projects />
      <Services />
      <Pricing />
      <Contact />
    </>
  );
}

function AppRoutes() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/") {
      if (window.__lenisScrollTo) {
        window.__lenisScrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  return (
    <main id="main-content" className="relative z-10">
      <Suspense
        fallback={
          <div className="min-h-[60vh] grid place-items-center text-slate-200">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path={ADMIN_PANEL_PATH} element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
  );
}

function AppShell({
  navLinks,
  isPreloaderVisible,
  isPreloaderFading,
  handlePreloaderComplete,
}) {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(max-width: 640px)").matches;
  });
  const isAdminRoute = isAdminPanelPath(location.pathname);
  const isKnownPublicRoute =
    location.pathname === "/" || location.pathname === "/terms" || location.pathname === "/privacy";
  const isNotFoundRoute = !isAdminRoute && !isKnownPublicRoute;
  const shouldHideSiteChrome = isAdminRoute || isNotFoundRoute;
  const shouldSkipPreloader = isAdminRoute || isNotFoundRoute;
  const showPreloader = isPreloaderVisible && !shouldSkipPreloader;
  const preloaderConfig = useMemo(
    () =>
      isMobile
        ? {
          pixelSteps: 9,
          maxParticles: 2200,
          fontScale: 0.82,
          wordDurationMs: 3600,
          maxSettleWaitMs: 650,
        }
        : {
          pixelSteps: 8,
          maxParticles: 4600,
          fontScale: 0.65,
          wordDurationMs: 4200,
          maxSettleWaitMs: 800,
        },
    [isMobile]
  );

  useEffect(() => {
    if (shouldSkipPreloader && isPreloaderVisible) {
      handlePreloaderComplete({ immediate: true });
    }
  }, [shouldSkipPreloader, isPreloaderVisible, handlePreloaderComplete]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mobileQuery = window.matchMedia("(max-width: 640px)");
    const handleMobileQueryChange = (event) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mobileQuery.matches);

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", handleMobileQueryChange);
    } else if (typeof mobileQuery.addListener === "function") {
      mobileQuery.addListener(handleMobileQueryChange);
    }

    return () => {
      if (typeof mobileQuery.removeEventListener === "function") {
        mobileQuery.removeEventListener("change", handleMobileQueryChange);
      } else if (typeof mobileQuery.removeListener === "function") {
        mobileQuery.removeListener(handleMobileQueryChange);
      }
    };
  }, []);

  return (
    <>
      <RouteMeta />
      <div className="main-shell min-h-screen text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>

        {!shouldHideSiteChrome ? <GooeyNavbar links={navLinks} /> : null}
        <AppRoutes />
        {!shouldHideSiteChrome ? <Footer /> : null}
        <Suspense fallback={null}>
          <ContactModal />
        </Suspense>
      </div>

      {showPreloader ? (
        <ParticleTextEffect
          words={["SellestialDevs", "Welcomes You"]}
          fullscreen
          {...preloaderConfig}
          loopWords={false}
          settleRatioThreshold={0.9}
          settleDistanceThreshold={3.2}
          settleSpeedThreshold={0.55}
          showInstructions={false}
          onComplete={handlePreloaderComplete}
          className={`fixed inset-0 z-[4000] transition-opacity duration-700 ${isPreloaderFading ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
        />
      ) : null}

      {showPreloader && !isPreloaderFading ? (
        <button
          type="button"
          onClick={() => handlePreloaderComplete()}
          className="fixed right-5 top-5 z-[4100] rounded-lg border border-white/20 bg-slate-950/70 px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-100 backdrop-blur transition hover:bg-slate-900/85 focus:outline-none focus:ring-2 focus:ring-cyan-300/70"
          aria-label="Skip preloader"
        >
          Skip
        </button>
      ) : null}
    </>
  );
}

export default function App() {
  useLenis({ duration: 1.05, anchorDuration: 0.85 });
  const [isPreloaderVisible, setIsPreloaderVisible] = useState(true);
  const [isPreloaderFading, setIsPreloaderFading] = useState(false);
  const preloaderTimeoutRef = useRef();

  const navLinks = useMemo(
    () => [
      { label: "Home", href: "/" },
      { label: "About", href: "#about" },
      { label: "Portfolio", href: "#portfolio" },
      { label: "Services", href: "#services" },
      { label: "Pricing", href: "#pricing" },
      { label: "Contact", href: "#contact" },
    ],
    []
  );

  const handlePreloaderComplete = useCallback((options = {}) => {
    const immediate = options.immediate === true;

    if (immediate) {
      if (preloaderTimeoutRef.current) {
        window.clearTimeout(preloaderTimeoutRef.current);
        preloaderTimeoutRef.current = undefined;
      }
      setIsPreloaderFading(false);
      setIsPreloaderVisible(false);
      return;
    }

    if (preloaderTimeoutRef.current) {
      return;
    }

    setIsPreloaderFading(true);
    preloaderTimeoutRef.current = window.setTimeout(() => {
      setIsPreloaderVisible(false);
      preloaderTimeoutRef.current = undefined;
    }, 450);
  }, []);

  useEffect(() => {
    return () => {
      if (preloaderTimeoutRef.current) {
        window.clearTimeout(preloaderTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPreloaderVisible) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isPreloaderVisible]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const preloadContactModal = () => {
      import("./components/ContactModal");
    };

    let idleId;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(preloadContactModal, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    idleId = window.setTimeout(preloadContactModal, 240);
    return () => window.clearTimeout(idleId);
  }, []);

  return (
    <Router>
      <ContactModalProvider>
        <AppShell
          navLinks={navLinks}
          isPreloaderVisible={isPreloaderVisible}
          isPreloaderFading={isPreloaderFading}
          handlePreloaderComplete={handlePreloaderComplete}
        />
      </ContactModalProvider>
    </Router>
  );
}
