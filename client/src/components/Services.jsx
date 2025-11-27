// src/components/Services.jsx
import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ServiceModal from "./ServiceModal";

gsap.registerPlugin(ScrollTrigger);

const IconWeb = () => ( /* same SVGs as before */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const IconApp = () => (/* ... */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>);
const IconHosting = () => (/* ... */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M3 12h18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>);
const IconDesign = () => (/* ... */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M3 21l7-4 7 4 4-10-11-7L3 21z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>);
const IconSeo = () => (/* ... */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M3 12h18M12 3v18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>);
const IconSupport = () => (/* ... */ <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path d="M12 2v4M8 6h8M6 10v6a6 6 0 0012 0v-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>);

const SERVICES = [
  {
    id: "web-dev",
    title: "Website Development",
    subtitle: "Modern responsive websites",
    Icon: IconWeb,
    longDescription:
      "We build fast, responsive websites optimized for conversion and accessibility. Our development process includes performance budgets, accessibility checks, and SEO basics out of the box.",
    bullets: ["Responsive layouts", "Performance optimization", "Accessibility (WCAG basics)"],
  },
  {
    id: "web-app",
    title: "Custom Web Applications",
    subtitle: "Tailored web solutions",
    Icon: IconApp,
    longDescription:
      "Custom web apps built with maintainability and scalability in mind. We use modern frameworks, CI/CD and containerized deployments for robust production systems.",
    bullets: ["API design", "Authentication & security", "Scalable architecture"],
  },
  {
    id: "hosting",
    title: "Domain & Hosting Setup",
    subtitle: "Reliable hosting & deployments",
    Icon: IconHosting,
    longDescription:
      "We configure hosting, DNS, SSL, and deployment pipelines. We optimize for uptime and fast global performance using CDNs and best practices.",
    bullets: ["DNS & SSL", "CI/CD setup", "Monitoring & alerts"],
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    subtitle: "Beautiful user experiences",
    Icon: IconDesign,
    longDescription:
      "Human-centered design, interactive prototypes, and design systems that scale across products to maintain visual consistency and strong usability.",
    bullets: ["User research", "Prototyping", "Design systems"],
  },
  {
    id: "seo",
    title: "SEO Optimization",
    subtitle: "Improve search rankings",
    Icon: IconSeo,
    longDescription:
      "Technical SEO, on-page optimization, and site structure consulting to improve organic visibility and long-term traffic.",
    bullets: ["Technical audits", "Content strategy", "Structured data"],
  },
  {
    id: "support",
    title: "Maintenance & Support",
    subtitle: "24/7 ongoing support",
    Icon: IconSupport,
    longDescription:
      "We offer ongoing site maintenance, security patching, backups, and monitoring so your site stays healthy and up-to-date.",
    bullets: ["Backups & recovery", "Security updates", "Monitoring"],
  },
];

export default function Services() {
  const rootRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const cards = rootRef.current.querySelectorAll(".service-card");
      gsap.set(cards, { transformOrigin: "50% 60%" });
      gsap.fromTo(
        cards,
        { y: 20, opacity: 0, scale: 0.995 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
      cards.forEach((card) => {
        const tl = gsap.timeline({ paused: true });
        tl.to(card, { y: -8, scale: 1.02, boxShadow: "0 18px 40px rgba(2,8,23,0.55)", duration: 0.34, ease: "power2.out" });
        card.addEventListener("mouseenter", () => tl.play());
        card.addEventListener("mouseleave", () => tl.reverse());
        card.addEventListener("focus", () => tl.play());
        card.addEventListener("blur", () => tl.reverse());
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const openModal = (service) => {
    setSelectedService(service);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedService(null);
  };

  return (
    <section ref={rootRef} id="services" aria-labelledby="services-heading" className="relative py-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 id="services-heading" className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Our Services
          </h2>
          <p className="mt-3 text-gray-300 max-w-3xl mx-auto">Comprehensive web solutions to elevate your digital presence</p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" role="list" aria-label="Services offered">
          {SERVICES.map((s) => (
            <li key={s.id} className="service-card list-none">
              <article
                tabIndex={0}
                aria-labelledby={`${s.id}-title`}
                className="group cursor-target h-full flex flex-col p-6 rounded-2xl bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01))] border border-[rgba(255,255,255,0.04)] shadow-[0_6px_20px_rgba(2,8,23,0.45)] focus:outline-none"
                style={{ willChange: "transform, box-shadow" }}
              >
                <div className="flex-0 flex items-center justify-center w-14 h-14 rounded-lg mb-4" style={{ background: "linear-gradient(180deg, rgba(11,61,145,0.12), rgba(11,61,145,0.06))", color: "#91B4FF" }} aria-hidden="true">
                  <s.Icon />
                </div>

                <div className="flex-1">
                  <h3 id={`${s.id}-title`} className="text-lg font-semibold text-white mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-gray-300">{s.subtitle}</p>
                </div>

                <div className="mt-auto pt-4">
                  <button
                    className="inline-flex items-center gap-2 text-sm font-medium text-white/90 px-3 py-2 rounded-md bg-[linear-gradient(90deg,#0B3D91,#7C3BFF)] hover:scale-102 transform-gpu transition-transform duration-200 shadow-[0_6px_18px_rgba(11,61,145,0.12)] focus:ring-2 focus:ring-offset-2 focus:ring-[rgba(11,61,145,0.14)]"
                    onClick={() => openModal(s)}
                    aria-label={`Learn more about ${s.title}`}
                  >
                    Learn more →
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      {/* Modal */}
      <ServiceModal open={modalOpen} onClose={closeModal} service={selectedService} />
    </section>
  );
}
