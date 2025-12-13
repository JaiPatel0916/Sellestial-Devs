// src/components/LandingPage.jsx  (replace or modify your file)
import React from "react";
import LightRays from "./LightRays";
import RapierGate from "./RapierGate";
import { motion, useReducedMotion } from "framer-motion";

const LandingPage = () => {
  const reduceMotion = useReducedMotion();

  const headingVars = {
    initial: { opacity: 0, y: reduceMotion ? 0 : 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: "easeOut" },
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Galaxy background — ensure it's pointer-events-none and behind everything */}
      <div style={{ width: "100%", height: 700, position: "absolute", top: 0, left: 0, zIndex: 0 }} className="pointer-events-none">
        <RapierGate fallback={<div style={{ height: 700 }} />}>
          <LightRays
            raysOrigin="top-center"
            raysColor="#fbfbfbff"
            raysSpeed={1.5}
            lightSpread={0.8}
            rayLength={5.5}
            followMouse={true}
            mouseInfluence={0.5}
            noiseAmount={0.1}
            distortion={0.05}
            className="custom-rays"
          />
        </RapierGate>
      </div>

      {/* Hero Section must sit on top */}
      <main
        className="relative w-full h-full flex flex-col items-center justify-center text-white text-center px-6 z-10"
        aria-labelledby="hero-heading"
      >
        <motion.h2
          className="text-lg md:text-2xl font-light tracking-widest uppercase text-gray-400 mb-4 transform-gpu"
          {...headingVars}
        >
          Sellestials Devs
        </motion.h2>

        <motion.h1
          id="hero-heading"
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight drop-shadow-[0_6px_18px_rgba(0,0,0,0.6)] transform-gpu"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15 }}
        >
          We Build{" "}
          <span className="text-blue-400 font-semibold">
            Modern & Scalable
          </span>{" "}
          Websites
        </motion.h1>

        <motion.p
          className="mt-6 text-base md:text-lg text-gray-400 max-w-2xl"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.8 }}
        >
          UI/UX Design, Web Development, SEO – All in one place.
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap gap-6 justify-center"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.8 }}
        >
          <a
            href="#contact"
            className="cursor-target px-8 py-3 rounded-full bg-blue-600 
           text-white font-semibold shadow-xl hover:scale-105 transition-transform duration-200 ease-out"
            aria-label="Get a Quote"
          >
            Get a Quote
          </a>
          <a
            href="#pricing"
            className="cursor-target px-8 py-3 rounded-full border border-gray-500 
                       text-gray-400 font-semibold hover:bg-white/10 hover:scale-102 transition duration-200"
            aria-label="Get Price"
          >
            Get Price
          </a>
        </motion.div>

        <motion.div
          className="absolute bottom-12 flex flex-col items-center text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.7 }}
        >
          <motion.span animate={reduceMotion ? {} : { y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
            ↓
          </motion.span>
          <p className="text-xs mt-2">Scroll</p>
        </motion.div>
      </main>
    </div>
  );
};

export default LandingPage;
