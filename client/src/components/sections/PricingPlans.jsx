import { useEffect, useState } from "react";
import { Check } from "lucide-react";

import JsonLd from "@/components/ui/JsonLd";
import Reveal from "@/components/motion/Reveal";
import { useContactModal } from "@/context/ContactModalContext";
import { DEFAULT_PLANS } from "@/data/content";
import { apiRequest } from "@/utils/api";

const formatPrice = (plan) => {
  if (plan.price === null || plan.price === undefined) {
    return "Custom quote";
  }

  let amount;
  try {
    amount = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: plan.currency || "INR",
      maximumFractionDigits: 0,
    }).format(plan.price);
  } catch {
    // A malformed currency code must not take the page down.
    amount = `${plan.currency} ${plan.price}`;
  }

  if (plan.billingInterval && plan.billingInterval !== "one-time") {
    return `${amount}/${plan.billingInterval === "monthly" ? "mo" : "yr"}`;
  }
  return amount;
};

/** Shows built-in plans immediately and swaps in the admin-managed ones when they arrive. */
function usePlans() {
  const [plans, setPlans] = useState(DEFAULT_PLANS);

  useEffect(() => {
    let active = true;
    apiRequest("/pricing")
      .then((data) => {
        if (active && Array.isArray(data?.plans) && data.plans.length) {
          setPlans(data.plans);
        }
      })
      .catch(() => {
        // Visitors keep seeing the built-in plans; an error banner would not help them.
      });
    return () => {
      active = false;
    };
  }, []);

  return plans;
}

export default function PricingPlans() {
  const plans = usePlans();
  const { openContactModal } = useContactModal();

  const schema = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Sellestial Devs pricing plans",
    itemListElement: plans
      .filter((plan) => plan.price !== null && plan.price !== undefined)
      .map((plan) => ({
        "@type": "Offer",
        priceCurrency: plan.currency || "INR",
        price: String(plan.price),
        itemOffered: { "@type": "Service", name: plan.title, description: (plan.features || []).join(", ") },
      })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan, index) => {
          const price = formatPrice(plan);
          return (
            <Reveal as="li" key={plan.id || plan._id || plan.title} delay={index * 0.07}>
              <article
                className={`card flex h-full flex-col p-6 ${plan.highlight ? "border-accent ring-1 ring-accent" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{plan.title}</h3>
                  {plan.highlight ? (
                    <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-accent-ink">
                      Recommended
                    </span>
                  ) : null}
                </div>
                <p className="mt-6 text-3xl font-bold tracking-tight">{price}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{plan.summary}</p>
                <ul className="mt-6 flex-1 space-y-3 border-t pt-6 text-sm" aria-label={`${plan.title} plan includes`}>
                  {(plan.features || []).map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openContactModal({ planTitle: plan.title, price })}
                  className={`btn mt-8 w-full ${plan.highlight ? "btn-primary" : "btn-secondary"}`}
                >
                  Request a proposal
                </button>
              </article>
            </Reveal>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-muted">
        Prices are starting references. Your final quote depends on scope, integrations and support needs, and is confirmed in
        writing before work begins.
      </p>
    </>
  );
}
