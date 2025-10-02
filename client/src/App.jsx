import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

import LandingPage from "./components/LandingPage";
import CustomCursor from "./components/CustomCursor"; // glowing dot
import GooeyNavbar from "./components/GooeyNavbar"; // NEW NAVBAR

function App() {
  // Define your nav links (these can later map to routes or scroll anchors)
  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <Router>
      <div className="min-h-screen relative bg-gray-950 text-white">
        {/* Sticky Gooey Navbar - all pages */}
        <GooeyNavbar links={navLinks} />

        {/* App Routes */}
        <Routes>
          <Route path="/" element={<LandingPage />} />
          {/* You can add more pages matching navLinks here */}
          {/* <Route path="/about" element={<AboutPage />} /> */}
          {/* <Route path="/services" element={<ServicesPage />} /> */}
        </Routes>

        {/* Cursor System (global overlays, always active, above everything) */}
        <div className="fixed inset-0 pointer-events-none z-[999999]">
          <CustomCursor />
        </div>
      </div>
    </Router>
  );
}

export default App;