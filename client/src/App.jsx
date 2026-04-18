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

const SITE_URL = "https://www.sellestial.dev";
const DEFAULT_OG_IMAGE = `${SITE_URL}/logo2.png`;
const PUBLIC_ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const PRIVATE_ROBOTS = "noindex,nofollow,noarchive,nosnippet,max-image-preview:none";
const BRAND_NAME = "Sellestial Devs";
const BRAND_AND_SERVICE_KEYWORDS = [
  "sellestial",
  "sellestialdevs",
  "sellestial devs",
  "sellestial dev",
  "website development",
  "software solutions",
  "software soltions",
  "web development company",
  "ui ux design",
  "technical seo",
  "react development",
  "vite development",
  "digital marketing services",
  "cms integration",
  "server management",
  "ai ml integration",
  "graphic design services",
  "video editing services",
].join(", ");

const HOME_SERVICES = [
  {
    name: "Website development",
    description: "Conversion-focused websites with high performance and modern front-end engineering.",
  },
  {
    name: "Software solutions",
    description: "Custom product and workflow solutions for business growth and operations.",
  },
  {
    name: "UI/UX design",
    description: "Premium interface design systems optimized for trust and conversion.",
  },
  {
    name: "Technical SEO",
    description: "On-page, metadata, structured data, and crawlability optimization.",
  },
  {
    name: "CMS integration",
    description: "Editor-friendly content workflows without sacrificing performance.",
  },
  {
    name: "Digital marketing",
    description: "Performance marketing support with campaign and funnel alignment.",
  },
];

const HOME_FAQ = [
  {
    question: "What services does Sellestial Devs provide?",
    answer:
      "Sellestial Devs provides website development, software solutions, UI/UX design, technical SEO, CMS integration, and digital marketing support.",
  },
  {
    question: "Do you build SEO-friendly websites from the start?",
    answer:
      "Yes. Each project includes technical SEO fundamentals such as metadata, structured data, crawlability checks, and performance optimization.",
  },
  {
    question: "Can Sellestial Devs help with redesign and performance improvements?",
    answer:
      "Yes. Existing websites can be redesigned and optimized for better speed, UX clarity, and conversion flow without disrupting critical functionality.",
  },
  {
    question: "How can clients contact Sellestial Devs for a project?",
    answer:
      "Clients can submit the contact form on the website or reach out directly by email at sellestialdevs@gmail.com and phone at +91 75880 21308.",
  },
];

function buildRouteSchema({ normalizedPath, title, description, canonicalHref, robotsDirective }) {
  if (robotsDirective.startsWith("noindex")) {
    return null;
  }

  const pageId = normalizedPath === "/" ? `${SITE_URL}/#webpage` : `${canonicalHref}#webpage`;

  const baseWebPage = {
    "@type": "WebPage",
    "@id": pageId,
    url: canonicalHref,
    name: title,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#service` },
    inLanguage: "en-IN",
  };

  if (normalizedPath === "/") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        baseWebPage,
        {
          "@type": "ItemList",
          "@id": `${SITE_URL}/#service-list`,
          name: "Sellestial Devs services",
          itemListElement: HOME_SERVICES.map((service, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Service",
              name: service.name,
              description: service.description,
              provider: { "@id": `${SITE_URL}/#organization` },
            },
          })),
        },
        {
          "@type": "FAQPage",
          "@id": `${SITE_URL}/#faq`,
          mainEntity: HOME_FAQ.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        },
      ],
    };
  }

  const cleanLabel = normalizedPath.replace("/", "").replace(/-/g, " ");
  const routeLabel = cleanLabel ? cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1) : "Home";

  return {
    "@context": "https://schema.org",
    "@graph": [
      baseWebPage,
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalHref}#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: routeLabel,
            item: canonicalHref,
          },
        ],
      },
    ],
  };
}

const PAGE_META = {
  "/": {
    title: "Sellestial Devs | Website Development, Software Solutions, UI/UX & SEO",
    description:
      "Sellestial Devs builds conversion-focused websites and software solutions with premium UI/UX, high performance, and technical SEO.",
    keywords: BRAND_AND_SERVICE_KEYWORDS,
    robots: PUBLIC_ROBOTS,
    ogType: "website",
  },
  "/terms": {
    title: "Terms and Conditions | Sellestial Devs",
    description:
      "Read Sellestial Devs terms and conditions for project scope, delivery, pricing, ownership, and support policies.",
    keywords: "sellestial devs terms and conditions, project terms, service agreement",
    robots: PUBLIC_ROBOTS,
    ogType: "article",
  },
  "/privacy": {
    title: "Privacy Policy | Sellestial Devs",
    description:
      "Learn how Sellestial Devs handles contact data, analytics data, security, and privacy rights.",
    keywords: "sellestial devs privacy policy, data privacy, data protection",
    robots: PUBLIC_ROBOTS,
    ogType: "article",
  },
  [ADMIN_PANEL_PATH]: {
    title: "Admin Panel | Sellestial Devs",
    description: "Manage pricing, promo codes, visitors, and contact requests for Sellestial Devs.",
    keywords: "sellestial devs admin panel",
    robots: PRIVATE_ROBOTS,
    ogType: "website",
    canonical: `${SITE_URL}/`,
  },
};

const NOT_FOUND_META = {
  title: "Page Not Found | Sellestial Devs",
  description: "The requested page does not exist.",
  keywords: "sellestial devs",
  robots: PRIVATE_ROBOTS,
  ogType: "website",
  canonical: `${SITE_URL}/`,
};

function RouteMeta() {
  const location = useLocation();

  useEffect(() => {
    const normalizedPath =
      location.pathname === "/" ? "/" : location.pathname.replace(/\/+$/, "");

    const current = PAGE_META[normalizedPath] || NOT_FOUND_META;
    document.title = current.title;

    const upsertMeta = (attribute, key, content) => {
      let element = document.querySelector(`meta[${attribute}="${key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    const upsertJsonLd = (key, data) => {
      const selector = `script[type="application/ld+json"][data-seo-schema="${key}"]`;
      let element = document.querySelector(selector);

      if (!data) {
        if (element) {
          element.remove();
        }
        return;
      }

      const nextPayload = JSON.stringify(data);
      if (!element) {
        element = document.createElement("script");
        element.setAttribute("type", "application/ld+json");
        element.setAttribute("data-seo-schema", key);
        element.textContent = nextPayload;
        document.head.appendChild(element);
        return;
      }

      if (element.textContent !== nextPayload) {
        element.textContent = nextPayload;
      }
    };

    const upsertLink = (selector, attributes) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement("link");
        document.head.appendChild(element);
      }
      Object.entries(attributes).forEach(([name, value]) => {
        element.setAttribute(name, value);
      });
    };

    const canonicalHref =
      current.canonical ||
      (normalizedPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`);

    const robotsDirective = current.robots || PUBLIC_ROBOTS;
    const keywords = current.keywords || BRAND_AND_SERVICE_KEYWORDS;
    const socialTitle = current.socialTitle || current.title;
    const socialDescription = current.socialDescription || current.description;
    const routeSchema = buildRouteSchema({
      normalizedPath,
      title: current.title,
      description: current.description,
      canonicalHref,
      robotsDirective,
    });

    document.documentElement.setAttribute("lang", "en-IN");

    upsertMeta("name", "description", current.description);
    upsertMeta("name", "keywords", keywords);
    upsertMeta("name", "robots", robotsDirective);
    upsertMeta("name", "googlebot", robotsDirective);
    upsertMeta("name", "author", BRAND_NAME);
    upsertMeta("name", "publisher", BRAND_NAME);

    upsertMeta("property", "og:type", current.ogType || "website");
    upsertMeta("property", "og:site_name", BRAND_NAME);
    upsertMeta("property", "og:locale", "en_IN");
    upsertMeta("property", "og:locale:alternate", "en_US");
    upsertMeta("property", "og:title", socialTitle);
    upsertMeta("property", "og:description", socialDescription);
    upsertMeta("property", "og:url", canonicalHref);
    upsertMeta("property", "og:image", DEFAULT_OG_IMAGE);
    upsertMeta("property", "og:image:alt", "Sellestial Devs website development and software solutions");

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", socialTitle);
    upsertMeta("name", "twitter:description", socialDescription);
    upsertMeta("name", "twitter:image", DEFAULT_OG_IMAGE);
    upsertMeta("name", "twitter:image:alt", "Sellestial Devs website development and software solutions");

    upsertLink('link[rel="canonical"]', {
      rel: "canonical",
      href: canonicalHref,
    });

    upsertLink('link[rel="alternate"][hreflang="en-IN"]', {
      rel: "alternate",
      hreflang: "en-IN",
      href: canonicalHref,
    });

    upsertLink('link[rel="alternate"][hreflang="x-default"]', {
      rel: "alternate",
      hreflang: "x-default",
      href: `${SITE_URL}/`,
    });

    upsertJsonLd("route", routeSchema);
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
