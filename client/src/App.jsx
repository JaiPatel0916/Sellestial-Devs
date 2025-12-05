// src/App.jsx
import React, { useMemo } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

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

import useLenis from "./utils/useLenis";

import { ContactModalProvider } from "./context/ContactModalContext";
import ContactModal from "./components/ContactModal";

function Home() {
  // Home is the single-page "app" content (anchors remain usable)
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
