// src/components/About.jsx
import React, { useRef, useEffect, useState } from "react";
import ScrollFloat from "./ScrollFloat";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Lightweight inline SVG icons — inherit currentColor */
const IconDesign = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20.71 7.04a1.003 1.003 0 0 0 0-1.41l-2.34-2.34a1.003 1.003 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconScale = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M3 7h18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 21V7" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 21v-6a2 2 0 0 0-2-2h-5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconSupport = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M21 12a9 9 0 11-4.5-7.72" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 21v-3a4 4 0 014-4h0" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const features = [
  { Icon: IconDesign, title: "Creative UI/UX", desc: "Beautiful, usable designs that help users act." },
  { Icon: IconScale, title: "Scalable Development", desc: "Clean architecture and maintainable code." },
  { Icon: IconSupport, title: "End-to-End Support", desc: "From planning to deployment — and beyond." },
];

/* Counter component: high-performance, accessible count-up */
function Counter({ id, end, suffix = "+", label, duration = 1400 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const hasRun = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Respect reduced motion: show final value immediately
      setValue(end);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRun.current) {
            hasRun.current = true;
            // animate with requestAnimationFrame
            const start = performance.now();
            const from = 0;
            const to = end;
            const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

            const step = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = easeOutCubic(t);
              const current = Math.floor(from + (to - from) * eased);
              setValue(current);
              if (t < 1) {
                requestAnimationFrame(step);
              } else {
                setValue(to); // ensure final exact value
              }
            };
            requestAnimationFrame(step);
            io.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [end, duration]);

  return (
    <div id={id} className="flex flex-col items-center">
      <div ref={ref} className="text-[2.25rem] md:text-[2.75rem] lg:text-[3rem] font-extrabold text-[#a9a3ff]">
        {value}
        <span className="text-[#a9a3ff] ml-1">{suffix}</span>
      </div>
      <div className="mt-2 text-sm text-gray-300 text-center">{label}</div>
    </div>
  );
}

export default function About() {
  const rootRef = useRef(null);

  useEffect(() => {
    // Respect reduced motion preference
    const reduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // subtle reveal for heading and intro
      gsap.fromTo(
        rootRef.current.querySelectorAll(".about-head"),
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.04 }
      );

      // cards reveal on scroll
      gsap.fromTo(
        rootRef.current.querySelectorAll(".about-card"),
        { y: 24, opacity: 0, scale: 0.992 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 82%",
            toggleActions: "play none none none",
            // markers: true
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={rootRef}
      aria-labelledby="about-heading"
      className="relative py-12 px-6 md:px-12 lg:px-24"
      style={{ background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)" }}
    >
      {/* decorative subtle background (cheap & safe) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <div className="w-full h-full" style={{ backgroundImage: "radial-gradient(circle at 10% 10%, rgba(11,61,145,0.04), transparent 6%), radial-gradient(circle at 90% 80%, rgba(124,59,255,0.02), transparent 12%)" }} />
      </div>

      <div className="max-w-4xl mx-auto text-center z-10 relative">
        {/* Heading wrapper */}
        <div className="w-full">
          {/* Matched heading style (same as Pricing/Services) */}
          <h2
            id="about-heading"
            className="about-head text-sm md:text-base tracking-widest uppercase font-semibold mb-3"
            style={{ color: "rgba(255,255,255,0.92)", letterSpacing: "0.18em" }}
          >
            About Sellestial DEVs
          </h2>

          <ScrollFloat animationDuration={0.9} ease="power2.out" scrollStart="center bottom" scrollEnd="bottom bottom-=20%">
            <span aria-hidden="true" className="block h-0" />
          </ScrollFloat>

          <h3 className="about-head text-2xl md:text-3xl lg:text-4xl font-extrabold text-white mb-4">
            We build modern, high-performing websites
          </h3>

          {/* Updated description as requested */}
          <p className="about-head mx-auto max-w-3xl text-base text-gray-300 leading-relaxed mb-8">
            We are a passionate team of developers and designers committed to creating exceptional digital experiences. Our mission is to transform your ideas into powerful, scalable web solutions that drive business growth. With a vision to be the leading web development partner, we combine creativity with cutting-edge technology to deliver results that exceed expectations.
          </p>
        </div>
      </div>

      {/* Feature cards (keeps previous look & reveal) */}
      <div className="max-w-6xl mx-auto">
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-6" role="list" aria-label="Our services">
          {features.map((f, i) => (
            <li key={i} className="about-card list-none">
              <article
                className="cursor-target group p-6 rounded-xl transition-transform duration-200 focus:outline-none flex flex-col h-full"
                tabIndex={0}
                aria-labelledby={`feature-${i}-title`}
                style={{
                  background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(255,255,255,0.04)",
                  boxShadow: "0 8px 24px rgba(7,18,33,0.45)",
                }}
              >
                <div className="flex items-start gap-4 mb-3">
                  <div className="flex items-center justify-center rounded-md p-2" style={{ background: "rgba(11,61,145,0.09)", color: "#0B3D91", minWidth: 44, minHeight: 44 }} aria-hidden="true">
                    <f.Icon />
                  </div>

                  <div>
                    <h4 id={`feature-${i}-title`} className="text-lg font-semibold text-white">
                      {f.title}
                    </h4>
                    <p className="text-sm text-gray-300 mt-1">{f.desc}</p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="text-xs font-medium text-gray-400">Learn more</span>
                  <svg className="w-4 h-4 text-[#0B3D91] transform transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      {/* Achievements / Live Counters block (centered) */}
      <div className="max-w-6xl mx-auto mt-14">
        <h4 className="text-center text-2xl md:text-3xl font-extrabold text-white mb-3">Our Achievements</h4>
        <p className="text-center text-sm md:text-base text-gray-300 max-w-3xl mx-auto mb-8">
          Numbers that speak for our dedication and expertise in delivering exceptional digital solutions
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          <div className="flex justify-center">
            <div className="w-full max-w-xs p-6 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.02))] border border-[rgba(255,255,255,0.03)] shadow-md text-center">
              <div className="inline-flex items-center justify-center rounded-lg w-12 h-12 bg-gradient-to-br from-[#7C3BFF] to-[#ff6bcb] text-white mb-3">
                {/* simple icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M3 7h18v13H3zM7 3h10v4H7z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <Counter id="projects" end={150} suffix="+" label="Projects Completed" />
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full max-w-xs p-6 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.02))] border border-[rgba(255,255,255,0.03)] shadow-md text-center">
              <div className="inline-flex items-center justify-center rounded-lg w-12 h-12 bg-gradient-to-br from-[#06B6D4] to-[#7C3BFF] text-white mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <Counter id="customers" end={120} suffix="+" label="Satisfied Customers" />
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full max-w-xs p-6 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.02))] border border-[rgba(255,255,255,0.03)] shadow-md text-center">
              <div className="inline-flex items-center justify-center rounded-lg w-12 h-12 bg-gradient-to-br from-[#4ADE80] to-[#06B6D4] text-white mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 2v6M12 22v-6M4.2 7.5l4.2 2.4M19.8 14.5l-4.2-2.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <Counter id="years" end={5} suffix="+" label="Years Experience" />
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full max-w-xs p-6 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.02))] border border-[rgba(255,255,255,0.03)] shadow-md text-center">
              <div className="inline-flex items-center justify-center rounded-lg w-12 h-12 bg-gradient-to-br from-[#f97316] to-[#7C3BFF] text-white mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 8v5l3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.2"/></svg>
              </div>
              <Counter id="support" end={24} suffix="/7" label="Support Hours" />
            </div>
          </div>
        </div>

        {/* live stats box like in screenshot */}
        <div className="mx-auto mt-10 max-w-2xl rounded-xl bg-slate-900 border border-slate-800 p-6 text-slate-200 shadow-lg">
          <div className="text-sm text-emerald-400 font-medium mb-2 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" aria-hidden /> Live Stats
          </div>
          <p className="text-sm text-slate-300">
            These numbers are constantly growing as we continue to deliver outstanding results for our clients. Join our growing family of satisfied customers and experience the Sellestial DEVs difference.
          </p>
        </div>
      </div>
    </section>
  );
}
