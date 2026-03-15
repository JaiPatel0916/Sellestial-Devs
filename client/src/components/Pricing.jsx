import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useContactModal } from "../context/ContactModalContext";
import { apiRequest } from "../utils/api";

const DEFAULT_PLANS = [
  {
    id: "launch",
    title: "Launch",
    price: 7999,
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
    price: 20999,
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
    price: 34999,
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

const formatterCache = new Map();
const INTRO_VIEWPORT = { once: true, amount: 0.28, margin: "0px 0px -8% 0px" };
const CARD_VIEWPORT = { once: true, amount: 0.22, margin: "0px 0px -10% 0px" };

const getCurrencyFormatter = (currency) => {
  if (!formatterCache.has(currency)) {
    formatterCache.set(
      currency,
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      })
    );
  }
  return formatterCache.get(currency);
};

const formatPrice = (plan) => {
  if (plan?.price === null || plan?.price === undefined) {
    return "Custom Quote";
  }

  const currency = plan?.currency || "INR";
  const formatter = getCurrencyFormatter(currency);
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

  const normalizedPlans = useMemo(
    () =>
      plans.map((plan) => {
        const id = plan.id || plan._id || plan.title;
        const title = plan.title || "Plan";
        const features = Array.isArray(plan.features) ? plan.features : [];
        const formattedPrice = formatPrice(plan);

        return {
          ...plan,
          id,
          title,
          features,
          formattedPrice,
          isCustomQuote: plan.price === null || plan.price === undefined,
        };
      }),
    [plans]
  );

  const catalogSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "OfferCatalog",
      name: "Sellestial Devs pricing plans",
      itemListElement: normalizedPlans.map((plan) => ({
        "@type": "Offer",
        priceCurrency: plan.currency || "INR",
        price: plan.price !== null && plan.price !== undefined ? String(plan.price) : undefined,
        itemOffered: {
          "@type": "Service",
          name: plan.title,
          description: plan.features.join(" | "),
        },
      })),
    }),
    [normalizedPlans]
  );

  const getPrefillEmail = useCallback(() => {
    if (typeof window === "undefined") {
      return "";
    }
    return window.localStorage.getItem("sellestials_email") || "";
  }, []);

  return (
    <section id="pricing" className="section-shell relative px-6 py-8 md:px-12 lg:px-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }} />

      <div
        className="parallax-layer absolute right-0 top-24 h-44 w-44 rounded-full bg-amber-300/12 blur-3xl sm:h-52 sm:w-52 lg:h-56 lg:w-56"
        data-parallax="0.1"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={INTRO_VIEWPORT}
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

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {normalizedPlans.map((plan, index) => (
            <motion.article
              key={plan.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.55, delay: index * 0.06 }}
              className={`surface-card flex h-full flex-col p-5 sm:p-6 ${
                plan.highlight ? "ring-1 ring-cyan-300/40" : ""
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-white sm:text-xl">{plan.title}</h3>
                {plan.highlight ? (
                  <span className="rounded-full border border-cyan-200/40 bg-cyan-300/15 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cyan-100">
                    Popular
                  </span>
                ) : null}
              </div>

              <p className="text-2xl font-black text-white sm:text-[1.75rem]">{plan.formattedPrice}</p>
              <p className="mt-2 text-sm text-slate-300">{plan.summary}</p>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-200" aria-label={`${plan.title} plan features`}>
                {plan.features.map((feature) => (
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
                    price: plan.isCustomQuote ? "Custom Quote" : plan.formattedPrice,
                    prefillEmail: getPrefillEmail(),
                  })
                }
                className="mt-6 w-full rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 transition hover:-translate-y-0.5 sm:w-auto"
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
