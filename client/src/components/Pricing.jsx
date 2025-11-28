// src/components/Pricing.jsx
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);


const PLANS = [
  {
    id: "single",
    title: "Single-Page Site",
    price: 10000,
    short: "Landing / Brochure site",
    features: [
      "Single high-converting landing page",
      "Responsive layout for mobile & desktop",
      "Contact / enquiry form integration",
      "Basic on-page SEO (title, meta, OG tags)",
      "Google Analytics & basic event tracking",
      "Favicon, sitemap.xml & robots.txt",
      "Deployment help to your hosting",
      "1 week post-launch support",
    ],
    ctaLabel: "Get Started",
  },
  {
    id: "basic",
    title: "Plan 1 - Basic",
    price: 15000,
    short: "Small business website",
    features: [
      "Up to 5 fully responsive pages",
      "Home, About, Services, Contact, Blog/Extra",
      "Lead forms with email notifications",
      "Basic SEO setup & search-friendly URLs",
      "Performance optimisation for core pages",
      "1 month post-launch maintenance",
    ],
    ctaLabel: "Get Started",
  },
  {
    id: "pro",
    title: "Plan 2 - Professional",
    price: 35000,
    short: "Growing businesses",
    features: [
      "Everything in Basic plan",
      "Up to 15 pages with blog or resources",
      "Content Management System (CMS)",
      "Advanced SEO optimisation & schema",
      "Social media & analytics integration",
      "E-commerce ready (product/catalog setup)",
      "3 months priority support & updates",
    ],
    highlight: true,
    ctaLabel: "Get Started",
  },
  {
    id: "enterprise",
    title: "Plan 3 - Enterprise",
    price: 50000,
    short: "Large scale solutions",
    features: [
      "Everything in Professional plan",
      "Unlimited pages & custom layouts",
      "Custom web application features",
      "Secure auth, roles & permission logic",
      "Database & third-party API integrations",
      "Payment gateway & invoicing flows",
      "6 months priority maintenance & SLAs",
    ],
    ctaLabel: "Get Started",
  },
  {
    id: "custom",
    title: "Plan 4 - Custom",
    price: 0,
    short: "Full enterprise quote",
    features: [
      "Discovery workshop & requirements mapping",
      "Tailored architecture & tech stack",
      "Complex integrations & automations",
      "Dedicated project manager & weekly demos",
      "Security, backups & monitoring setup",
      "Training, documentation & ongoing SLA",
    ],
    ctaLabel: "Contact Us",
  },
];

function formatRupee(value) {
  if (!value) return "Quote";
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function Pricing() {
  const rootRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      const cards = rootRef.current.querySelectorAll(".pricing-card");
      gsap.set(cards, { transformOrigin: "50% 65%" });

      gsap.fromTo(
        cards,
        { y: 30, opacity: 0, scale: 0.995 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // JSON-LD: OfferCatalog with promotionalOffer only for eligible plans
  const catalog = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Sellestial DEVs - Plans & Pricing",
    itemListElement: PLANS.map((p) => {
      const offer = {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: p.title,
          description: p.features.join(" • "),
        },
      };
      if (p.price && p.price > 0) {
        offer.price = p.price.toString();
        offer.priceCurrency = "INR";
      }
      // promotionalOffer only for plans with free SEO (>= 15000)
      if (p.price >= 15000) {
        offer.promotionalOffer = {
          "@type": "Offer",
          name: "Free SEO Included",
          description:
            "Complimentary SEO optimisation (on-page basics and initial technical checks) included with this plan.",
        };
      }
      return offer;
    }),
  };

  return (
    <section
      ref={rootRef}
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative py-16 px-6 md:px-12 lg:px-24"
      style={{ background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)" }} // matches About section
    >
      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalog) }}
      />

      <div className="max-w-6xl mx-auto text-center mb-8">
        <h2
          id="pricing-heading"
          className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight"
        >
          Plans &amp; Pricing
        </h2>
        <p className="mt-3 text-gray-300 max-w-3xl mx-auto">
          Choose a plan that fits your stage — from single-page launches to
          full-scale platforms. Free SEO included on selected plans.
        </p>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 items-start">
          {PLANS.map((plan) => {
            const eligibleForFreeSEO = plan.price >= 15000;
            const isHighlight = !!plan.highlight;

            return (
              <article
                key={plan.id}
                className={[
                  "pricing-card flex flex-col p-6 rounded-2xl border transform-gpu transition-all duration-300",
                  "border-[rgba(255,255,255,0.04)]",
                  "bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01))]",
                  "shadow-[0_12px_40px_rgba(2,8,23,0.5)]",
                  "hover:-translate-y-2 hover:shadow-[0_18px_50px_rgba(2,8,23,0.7)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(11,61,145,0.25)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                ].join(" ")}
                tabIndex={0}
                aria-labelledby={`${plan.id}-title`}
                style={
                  isHighlight
                    ? {
                        boxShadow:
                          "0 18px 50px rgba(124,59,255,0.18), 0 8px 28px rgba(2,8,23,0.6)",
                      }
                    : undefined
                }
              >
                {/* top row: label + badges */}
                <div className="flex items-start justify-between">
                  <div className="text-sm text-gray-300">{plan.short}</div>

                  {isHighlight && (
                    <div
                      className="ml-2 px-5 py-1 rounded-full text-xs font-semibold"
                      style={{
                        background:
                          "linear-gradient(90deg,#7C3BFF,#ff6bcb)",
                        color: "white",
                        boxShadow:
                          "0 6px 24px rgba(124,59,255,0.12)",
                      }}
                      aria-hidden
                    >
                      Best Seller
                    </div>
                  )}
                </div>

                {/* title + price */}
                <header className="mt-4 mb-4">
                  <h3
                    id={`${plan.id}-title`}
                    className="text-lg md:text-xl font-bold text-white"
                  >
                    {plan.title}
                  </h3>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="text-2xl md:text-3xl font-extrabold text-white">
                      {formatRupee(plan.price)}
                    </div>
                    <div className="text-xs text-gray-400">
                      {plan.price ? "Starting from" : "Based on requirements"}
                    </div>
                  </div>

                  {/* Free SEO badge only for eligible plans */}
                  {eligibleForFreeSEO && (
                    <div className="inline-flex items-center gap-2 mt-3 px-2 py-1 rounded-full text-xs font-medium text-green-50 bg-green-700/10 border border-green-700/20">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        className="flex-shrink-0"
                        aria-hidden
                      >
                        <path
                          d="M20 6L9 17l-5-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Free SEO Included</span>
                    </div>
                  )}
                </header>

                {/* features */}
                <ul
                  className="text-sm text-gray-300 space-y-3 mb-6 flex-1"
                  aria-label={`${plan.title} features`}
                >
                  {plan.features.map((f, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        className="flex-shrink-0 mt-1 text-green-400"
                        aria-hidden
                      >
                        <path
                          d="M20 6L9 17l-5-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="mt-auto">
                  <button
                    className={[
                      "w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-white font-semibold",
                      "transform-gpu transition-transform duration-200 cursor-target",
                      isHighlight
                        ? "bg-gradient-to-r from-[#7C3BFF] to-[#ff6bcb]"
                        : "bg-gradient-to-r from-[#0B3D91] to-[#1E90FF]",
                      "shadow-[0_10px_30px_rgba(11,61,145,0.12)] hover:scale-[1.02]",
                      "focus:ring-2 focus:ring-offset-2 focus:ring-[rgba(11,61,145,0.12)]",
                    ].join(" ")}
                    onClick={() => {
                      const contactEl = document.querySelector("#contact");
                      if (contactEl && window.__lenisScrollTo) {
                        window.__lenisScrollTo(contactEl, { duration: 0.9 });
                      } else if (contactEl) {
                        contactEl.scrollIntoView({ behavior: "smooth" });
                      } else {
                        console.info(
                          "Contact anchor not found - replace CTA handler if needed."
                        );
                      }
                    }}
                    aria-label={`Choose ${plan.title}`}
                  >
                    {plan.ctaLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-8 text-center text-sm text-gray-400">
        <span>
          All prices are indicative. Final quote depends on detailed
          requirements. Taxes extra where applicable.
        </span>
      </div>
    </section>
  );
}
