// src/App.jsx
import React, { useMemo } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import LandingPage from "./components/LandingPage";
import TargetCursor from "./components/TargetCursor";
import GooeyNavbar from "./components/GooeyNavbar";
import About from "./components/About";
import Services from "./components/Services";
import Pricing from "./components/Pricing";
import Footer from "./components/Footer";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Terms from "./components/Terms";
import Privacy from "./components/Privacy";

import useLenis from "./utils/useLenis";

import { ContactModalProvider } from "./context/ContactModalContext";
import ContactModal from "./components/ContactModal";

function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const targetHash = location.state?.scrollTo;
    if (!targetHash) return;

    let cancelled = false;
    const maxAttempts = 60;        // ~3 seconds (60 * 50ms)
    const attemptInterval = 50;
    let attempts = 0;

    const getNavOffset = () => {
      // Try exact id first, then generic header/nav, then fallback
      const navSelectors = ["#site-nav", "nav[role='navigation']", "nav", "header"];
      for (const s of navSelectors) {
        const el = document.querySelector(s);
        if (el) {
          const h = Math.ceil(el.getBoundingClientRect().height);
          return h + 8; // small gap
        }
      }
      return 80; // fallback if nothing found
    };

    // Wait for all images inside a container to load (helps big hero/canvas components)
    const waitForImagesIn = (container, timeout = 1500) => {
      if (!container) return Promise.resolve();
      const imgs = Array.from(container.querySelectorAll("img"));
      if (!imgs.length) return Promise.resolve();

      const promises = imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((res) => {
          const t = setTimeout(res, timeout); // give up per-image after timeout
          img.addEventListener(
            "load",
            () => {
              clearTimeout(t);
              res();
            },
            { once: true }
          );
          img.addEventListener(
            "error",
            () => {
              clearTimeout(t);
              res();
            },
            { once: true }
          );
        });
      });
      return Promise.all(promises);
    };

    const ensureVisible = (el, offset) => {
      const rect = el.getBoundingClientRect();
      // Want el.top approximately equal to offset (within a few px)
      return rect.top <= offset + 4 && rect.top >= offset - 40;
    };

    const doScrollTo = async () => {
      attempts += 1;
      const el = document.querySelector(targetHash);
      if (!el) {
        if (attempts < maxAttempts && !cancelled) {
          setTimeout(doScrollTo, attemptInterval);
        } else {
          // clear state and give up
          navigate(location.pathname, { replace: true, state: {} });
        }
        return;
      }

      // Wait briefly for images inside the target to finish (helps big media)
      await waitForImagesIn(el, 1200);

      const offset = getNavOffset();
      const rect = el.getBoundingClientRect();
      const absoluteTop = Math.max(0, window.scrollY + rect.top - offset);

      // Use Lenis if available and functional
      try {
        if (window.__lenisScrollTo && typeof window.__lenisScrollTo === "function") {
          // Lenis scroll to pixel position is reliable; wrap in try/catch
          window.__lenisScrollTo(Math.round(absoluteTop), { duration: 0.9 });
        } else {
          window.scrollTo({ top: Math.round(absoluteTop), behavior: "smooth" });
        }
      } catch (err) {
        window.scrollTo({ top: Math.round(absoluteTop), behavior: "smooth" });
      }

      // After scrolling, wait a tick and verify result. If not aligned, retry a few times.
      const verifyDelay = 380;
      setTimeout(() => {
        if (cancelled) return;
        const elem = document.querySelector(targetHash);
        if (!elem) {
          navigate(location.pathname, { replace: true, state: {} });
          return;
        }
        if (ensureVisible(elem, offset)) {
          // success — clear state so it doesn't re-run
          navigate(location.pathname, { replace: true, state: {} });
        } else if (attempts < maxAttempts) {
          // layout probably changed (images/canvas). try again.
          setTimeout(doScrollTo, attemptInterval);
        } else {
          // give up after many attempts
          navigate(location.pathname, { replace: true, state: {} });
        }
      }, verifyDelay);
    };

    // Kick off after small delay (let React mount)
    setTimeout(doScrollTo, 40);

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
export default function App() {
  // initialize Lenis once for the whole app
  useLenis();

  const navLinks = useMemo(
    () => [
      { label: "Home", href: "/" },
      { label: "About", href: "#about" },
      { label: "Portfolio", href: "#portfolio" },
      { label: "Services", href: "#services" },
      { label: "Contact", href: "#contact" },
    ],
    []
  );

  return (
    <Router>
      <ContactModalProvider>
        <div className="min-h-screen relative bg-gray-950 text-white">
          <GooeyNavbar links={navLinks} />

          {/* Routing */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>

          <Footer />
          <ContactModal />

          {/* Global target cursor overlay */}
          <div className="fixed inset-0 pointer-events-none z-[999999]">
            <TargetCursor />
          </div>
        </div>
      </ContactModalProvider>
    </Router>
  );
}
