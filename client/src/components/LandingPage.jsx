import React from "react";
import Galaxy from "./Galaxy";
import { motion } from "framer-motion";

const LandingPage = () => {
  return (
    <main className="relative w-full h-screen overflow-hidden text-white" aria-labelledby="hero-heading">
      {/* Galaxy Background */}
      <div className="absolute inset-0 -z-10">
        <Galaxy
          mouseRepulsion
          mouseInteraction
          density={1.0}
          glowIntensity={0.4}
          saturation={0.2}
          hueShift={220}
          twinkleIntensity={0.8}
          rotationSpeed={0.2}
          repulsionStrength={2}
        />
      </div>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center h-full px-6 text-center relative z-10" role="region" aria-label="Hero">
        {/* Brand / Logo */}
        <motion.h2
          className="text-lg md:text-2xl font-light tracking-widest uppercase text-gray-300 mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Sellestials
        </motion.h2>

        {/* Heading */}
        <motion.h1
          id="hero-heading"
          className="text-5xl md:text-7xl font-extrabold leading-tight drop-shadow-[0_2px_20px_rgba(0,0,0,0.8)]"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          We Build{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-400 animate-gradient-x">
            Modern & Scalable
          </span>{" "}
          Websites
        </motion.h1>

        {/* Subheading */}
        <motion.p
          className="mt-6 text-lg md:text-xl text-gray-300 max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1 }}
        >
          UI/UX Design, Web Development, SEO – All in one place.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="mt-10 flex flex-wrap gap-6 justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          <a
            href="#quote"
            className="cursor-target px-8 py-3 rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-400 
                       text-white font-semibold shadow-xl hover:scale-110 hover:shadow-[0_0_30px_8px_rgba(59,130,246,0.6)]
                       transition duration-300 ease-out backdrop-blur-md"
          >
            Get a Quote
          </a>
          <a
            href="tel:+1234567890"
            className="cursor-target px-8 py-3 rounded-full border border-gray-400 
                       text-gray-300 font-semibold hover:bg-white/10 hover:scale-105
                       transition duration-300 backdrop-blur-sm"
          >
            Call Now
          </a>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-12 flex flex-col items-center text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            ↓
          </motion.span>
          <p className="text-xs mt-2">Scroll</p>
        </motion.div>
      </section>
    </main>
  );
};

export default LandingPage;
