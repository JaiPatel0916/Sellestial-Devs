import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useState } from "react";
import ServiceModal from "./ServiceModal";

const services = [
  {
    id: "web-presence",
    title: "Website Development",
    subtitle: "Fast, scalable, conversion-ready websites.",
    icon: "WD",
    longDescription:
      "We build performant websites with clear structure, reusable components, and modern deployment workflows. Your team gets a maintainable codebase, not a fragile prototype.",
    bullets: [
      "Component-based architecture",
      "Core Web Vitals optimization",
      "Analytics and conversion tracking",
    ],
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    subtitle: "Visual systems that guide users to action.",
    icon: "UX",
    longDescription:
      "Our design process combines user intent mapping, hierarchy, and motion principles. Every layout decision is tied to clarity and business goals.",
    bullets: ["Design systems", "Responsive prototypes", "Usability-first flows"],
  },
  {
    id: "seo",
    title: "Technical SEO",
    subtitle: "Search visibility engineered into the build.",
    icon: "SEO",
    longDescription:
      "We implement metadata, schema, crawlable architecture, canonical strategy, and loading performance so search engines can understand and trust your site.",
    bullets: ["Schema and metadata", "Indexing readiness", "Content architecture advice"],
  },
  {
    id: "growth",
    title: "Growth Enhancements",
    subtitle: "Landing funnels, experiments, and CRO.",
    icon: "GR",
    longDescription:
      "After launch we improve conversion paths through focused experiments, page speed tuning, and funnel fixes.",
    bullets: ["Landing page optimization", "A/B test support", "Lead quality improvements"],
  },
  {
    id: "maintenance",
    title: "Maintenance and Support",
    subtitle: "Ongoing reliability and safe change velocity.",
    icon: "MS",
    longDescription:
      "We provide release support, security updates, backups, and operational monitoring so your team can move fast with lower risk.",
    bullets: ["Routine updates", "Security patching", "Priority support options"],
  },
  {
    id: "hosting",
    title: "Deployment and Hosting",
    subtitle: "Stable infra with modern deployment pipelines.",
    icon: "DH",
    longDescription:
      "From DNS and SSL to CI/CD and CDN setup, we prepare production infrastructure for reliability and speed.",
    bullets: ["Domain + SSL", "Automated deployment", "Monitoring basics"],
  },
];

const INTRO_VIEWPORT = { once: true, amount: 0.28, margin: "0px 0px -8% 0px" };
const CARD_VIEWPORT = { once: true, amount: 0.22, margin: "0px 0px -10% 0px" };

export default function Services() {
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const handleCloseModal = useCallback(() => setSelected(null), []);

  return (
    <section id="services" className="section-shell relative px-6 py-8 md:px-12 lg:px-24">
      <div
        className="parallax-layer absolute left-2 top-16 h-40 w-40 rounded-full bg-cyan-300/12 blur-3xl sm:left-8 sm:h-52 sm:w-52"
        data-parallax="0.08"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={INTRO_VIEWPORT}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-3xl"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Services</p>
          <h2 className="section-title">End-to-end website services from concept to growth.</h2>
          <p className="section-copy mt-4">
            Pick a complete package or combine services based on your stage. We keep execution quality high and communication simple.
          </p>
        </motion.div>

        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Sellestial Devs services">
          {services.map((service, index) => (
            <motion.li
              key={service.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.5, delay: index * 0.06 }}
              className="list-none"
            >
              <article className="surface-card flex h-full flex-col p-5 sm:p-6">
                <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-200/30 bg-cyan-300/12 text-[11px] font-bold text-cyan-100 sm:h-12 sm:w-12 sm:text-xs">
                  {service.icon}
                </div>

                <h3 className="text-lg font-semibold text-white sm:text-xl">{service.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-300">{service.subtitle}</p>

                <button
                  type="button"
                  onClick={() => setSelected(service)}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:w-auto"
                  aria-label={`Learn more about ${service.title}`}
                >
                  Learn more
                </button>
              </article>
            </motion.li>
          ))}
        </ul>
      </div>

      <ServiceModal open={Boolean(selected)} service={selected} onClose={handleCloseModal} />
    </section>
  );
}
