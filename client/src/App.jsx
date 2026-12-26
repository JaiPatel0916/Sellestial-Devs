import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";

import ContactModal from "@/components/ContactModal";
import CookieConsent from "@/components/consent/CookieConsent";
import BackToTop from "@/components/layout/BackToTop";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Seo from "@/components/layout/Seo";
import { matchAdminSegment } from "@/config/routes";
import { PAGE_META } from "@/config/seo";
import { ConsentProvider, useConsent } from "@/context/ConsentContext";
import { ContactModalProvider } from "@/context/ContactModalContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Home from "@/pages/Home";
import { scrollToElement, scrollToTop, useSmoothScroll } from "@/utils/scroll";
import { trackPageView } from "@/utils/visitor";

const ServicesPage = lazy(() => import("@/pages/ServicesPage"));
const WorkPage = lazy(() => import("@/pages/WorkPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const PricingPage = lazy(() => import("@/pages/PricingPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const Privacy = lazy(() => import("@/pages/legal/Privacy"));
const Terms = lazy(() => import("@/pages/legal/Terms"));
const Cookies = lazy(() => import("@/pages/legal/Cookies"));
const Refunds = lazy(() => import("@/pages/legal/Refunds"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const AdminPanel = lazy(() => import("@/admin/AdminPanel"));

const normalizePath = (pathname) => (pathname === "/" ? "/" : pathname.replace(/\/+$/, ""));

/** undefined while checking, null for an ordinary page, or the segment for the admin panel. */
function useAdminSegment(path) {
  const isPublic = Boolean(PAGE_META[path]);
  const [result, setResult] = useState({ path: null, segment: null });

  useEffect(() => {
    if (isPublic) {
      return undefined;
    }
    let active = true;
    matchAdminSegment(path)
      .catch(() => null)
      .then((segment) => active && setResult({ path, segment }));
    return () => {
      active = false;
    };
  }, [path, isPublic]);

  if (isPublic) {
    return null;
  }
  return result.path === path ? result.segment : undefined;
}

/** New pages start at the top; links with a hash land on their section, even on lazy pages. */
function useScrollOnNavigate() {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef(null);

  useEffect(() => {
    const changedPage = previousPath.current !== null && previousPath.current !== pathname;
    previousPath.current = pathname;

    if (!hash) {
      if (changedPage) {
        scrollToTop({ immediate: true });
      }
      return undefined;
    }

    let frame = 0;
    let attempts = 0;
    const find = () => {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        scrollToElement(target);
      } else if (attempts++ < 120) {
        frame = requestAnimationFrame(find);
      }
    };
    frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);
}

function PageLoader() {
  return (
    <div role="status" className="grid min-h-[80vh] place-items-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden />
      <span className="sr-only">Loading</span>
    </div>
  );
}

function Shell() {
  const location = useLocation();
  const path = normalizePath(location.pathname);
  const adminSegment = useAdminSegment(path);
  const isAdmin = Boolean(adminSegment);
  const { consent } = useConsent();
  const analytics = consent?.analytics === true;

  useSmoothScroll();
  useScrollOnNavigate();

  useEffect(() => {
    if (adminSegment === undefined) {
      return;
    }
    if (adminSegment) {
      trackPageView(path, { ephemeral: true });
    } else if (analytics) {
      trackPageView(path);
    }
  }, [path, adminSegment, analytics]);

  if (adminSegment === undefined) {
    return <PageLoader />;
  }

  if (isAdmin) {
    return (
      <>
        <Seo path={path} isAdmin />
        <ErrorBoundary resetKey={path}>
          <Suspense fallback={<PageLoader />}>
            <AdminPanel segment={adminSegment} />
          </Suspense>
        </ErrorBoundary>
      </>
    );
  }

  return (
    <>
      <Seo path={path} />
      <a
        href="#main"
        className="btn btn-primary sr-only !absolute left-4 top-4 z-[200] focus:not-sr-only focus:!fixed"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={path}>
          <Suspense fallback={<PageLoader />}>
            <motion.div key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/cookies" element={<Cookies />} />
                <Route path="/refunds" element={<Refunds />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BackToTop />
      <CookieConsent />
      <ContactModal />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <ConsentProvider>
            <ContactModalProvider>
              <Shell />
            </ContactModalProvider>
          </ConsentProvider>
        </ThemeProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}
