import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useContactModal } from "../context/ContactModalContext";
import { apiRequest } from "../utils/api";

const DEFAULT_PLANS = [
  {
    id: "launch",
    title: "Launch",
    price: 14999,
    summary: "For one-page or compact business websites",
    features: [
      "Up to 5 sections/pages",
      "Responsive design",
      "Lead form integration",
      "Core SEO setup",
      "Performance optimization",
    ],
  },
  {
    id: "growth",
    title: "Growth",
    price: 34999,
    summary: "For growing businesses with content expansion",
    highlight: true,
    features: [
      "Everything in Launch",
      "Up to 15 pages",
      "CMS integration",
      "Structured data and advanced SEO",
      "3 months support",
    ],
  },
  {
    id: "scale",
    title: "Scale",
    price: 54999,
    summary: "For product-grade websites and custom flows",
    features: [
      "Everything in Growth",
      "Custom app-like sections",
      "Third-party integrations",
      "Automation workflows",
      "Priority support",
    ],
  },
  {
    id: "custom",
    title: "Custom",
    price: null,
    summary: "For specialized enterprise requirements",
    features: [
      "Architecture and discovery workshops",
      "Security and compliance guidance",
      "Dedicated timeline planning",
      "SLA based support",
    ],
  },
];

const formatPrice = (plan) => {
  if (plan?.price === null || plan?.price === undefined) {
    return "Custom Quote";
  }

  const currency = plan?.currency || "INR";
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  const base = formatter.format(plan.price);
  if (plan?.billingInterval && plan.billingInterval !== "one-time") {
    const intervalLabel = plan.billingInterval === "monthly" ? "mo" : "yr";
    return `${base}/${intervalLabel}`;
  }

  return base;
};

export default function Pricing() {
  const reduceMotion = useReducedMotion();
  const { openContactModal } = useContactModal();
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchPlans = async () => {
      try {
        const data = await apiRequest("/pricing");
        if (mounted && Array.isArray(data?.plans) && data.plans.length > 0) {
          setPlans(data.plans);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load pricing yet.");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    fetchPlans();

    return () => {
      mounted = false;
    };
  }, []);

  const catalogSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "OfferCatalog",
      name: "Sellestial Devs pricing plans",
      itemListElement: plans.map((plan) => ({
        "@type": "Offer",
        priceCurrency: plan.currency || "INR",
        price: plan.price !== null && plan.price !== undefined ? String(plan.price) : undefined,
        itemOffered: {
          "@type": "Service",
          name: plan.title,
          description: (plan.features || []).join(" | "),
        },
      })),
    }),
    [plans]
  );

  return (
    <section id="pricing" className="section-shell relative px-6 py-24 md:px-12 lg:px-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }} />

      <div className="parallax-layer absolute right-0 top-24 h-56 w-56 rounded-full bg-amber-300/12 blur-3xl" data-parallax="0.1" aria-hidden />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-3xl"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">Pricing</p>
          <h2 className="section-title">Simple plans with clear scope and upgrade path.</h2>
          <p className="section-copy mt-4">
            Final scope is confirmed before execution. Every plan includes performance checks and SEO-friendly implementation.
          </p>
        </motion.div>

        {error ? (
          <div className="mb-6 rounded-xl border border-rose-300/30 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, index) => (
            <motion.article
              key={plan.id || plan._id || plan.title}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className={`surface-card flex h-full flex-col p-6 ${
                plan.highlight ? "ring-1 ring-cyan-300/40" : ""
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-xl font-semibold text-white">{plan.title}</h3>
                {plan.highlight ? (
                  <span className="rounded-full border border-cyan-200/40 bg-cyan-300/15 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-100">
                    Popular
                  </span>
                ) : null}
              </div>

              <p className="text-2xl font-black text-white">{formatPrice(plan)}</p>
              <p className="mt-2 text-sm text-slate-300">{plan.summary}</p>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-200" aria-label={`${plan.title} plan features`}>
                {(plan.features || []).map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden>+</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  openContactModal({
                    planTitle: plan.title,
                    price: plan.price !== null && plan.price !== undefined ? formatPrice(plan) : "Custom Quote",
                    prefillEmail: localStorage.getItem("sellestials_email") || "",
                  })
                }
                className="mt-6 rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 transition hover:-translate-y-0.5"
              >
                Get Proposal
              </button>
            </motion.article>
          ))}
        </div>

        <p className="mt-6 text-xs text-slate-400">
          {isLoading
            ? "Loading live pricing from the admin dashboard."
            : "Prices shown are baseline references. Final quote depends on feature scope, integrations, and support expectations."}
        </p>
      </div>
    </section>
  );
}
