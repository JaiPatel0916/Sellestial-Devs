import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

import LandingPage from "./components/LandingPage";
import CustomCursor from "./components/CustomCursor"; // glowing dot

function App() {
  return (
    <Router>
      <div className="min-h-screen relative">
        {/* App routes */}
        <Routes>
          <Route path="/" element={<LandingPage />} />
        </Routes>

        {/* Cursor System (global overlays, always active) */}
         
        <div className="fixed inset-0 pointer-events-none z-[999999]">
          <CustomCursor /> {/* precise glowing dot */}
        </div>
      </div>
    </Router>
  );
}

export default App;