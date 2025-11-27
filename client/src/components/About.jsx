// src/components/About.jsx
import { useRef, useEffect } from "react";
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

export default function About() {
  const rootRef = useRef(null);

  useEffect(() => {
    // Respect reduced motion preference
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      {/* decorative subtle background (safe, cheap) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <div className="w-full h-full" style={{ backgroundImage: "radial-gradient(circle at 10% 10%, rgba(11,61,145,0.04), transparent 6%), radial-gradient(circle at 90% 80%, rgba(245,166,35,0.02), transparent 12%)" }} />
      </div>

      <div className="max-w-4xl mx-auto text-center z-10 relative">
        {/* Heading wrapper is full-width so content centers properly on all screens */}
        <div className="w-full">
          {/* Keep a simple always-visible H2 (clear, centered, responsive) */}
          <h2
            id="about-heading"
            className="about-head text-xs sm:text-sm md:text-base tracking-widest uppercase font-semibold mb-3"
            style={{ color: "rgba(255,255,255,0.92)", letterSpacing: "0.18em" }}
          >
            About Sellestial DEVs
          </h2>

          {/* Optional ScrollFloat decorative element — small, doesn't hide heading */}
          <ScrollFloat animationDuration={0.9} ease="power2.out" scrollStart="center bottom" scrollEnd="bottom bottom-=20%">
            <span aria-hidden="true" className="block h-0" />
          </ScrollFloat>

          <h3 className="about-head text-lg md:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-white mb-4">
            We build modern, high-performing websites
          </h3>

          <p className="about-head mx-auto max-w-3xl text-sm md:text-base text-gray-300 leading-relaxed mb-8">
            We design and develop websites that are fast, accessible and built to scale. We focus on measurable results and a great user experience.
          </p>
        </div>
      </div>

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
    </section>
  );
}
