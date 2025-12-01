// src/App.jsx
import React, { useMemo } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import "./index.css";

import LandingPage from "./components/LandingPage";
import TargetCursor from "./components/TargetCursor";
import GooeyNavbar from "./components/GooeyNavbar";
import About from "./components/About";
import Services from "./components/Services";
import Pricing from "./components/Pricing"
import Footer from "./components/Footer"
import Projects from "./components/Projects"
import Contact from "./components/Contact"



import useLenis from "./utils/useLenis";

function App() {
  // initialize Lenis once for the whole app
  useLenis();

  const navLinks = useMemo(() => [
    { label: "Home", href: "/" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Contact", href: "#contact" },
  ], []);

  return (
    <Router>
      <div className="min-h-screen relative bg-gray-950 text-white">
        <GooeyNavbar links={navLinks} />
        <LandingPage />
        <About />
        <Projects />
        <Services />
        <Pricing />
        <Contact />
        <Footer />

        <div className="fixed inset-0 pointer-events-none z-[999999]">
          <TargetCursor />
        </div>
      </div>
    </Router>
  );
}

export default App;
