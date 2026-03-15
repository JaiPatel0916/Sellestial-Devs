import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const metrics = [
  { label: "Avg Lighthouse", value: "95+" },
  { label: "Delivery Window", value: "2-6 weeks" },
  { label: "Post Launch", value: "Dedicated Support" },
];

export default function LandingPage() {
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start start", "end start"],
  });

  const backLayerY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -120]);
  const midLayerY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -70]);

  return (
    <section
      ref={rootRef}
      id="home"
      aria-labelledby="hero-heading"
      className="hero-noise relative flex min-h-screen items-center overflow-hidden px-6 pb-16 md:pt-10 md:px-12 lg:px-24"
    >
      <motion.div
        className="parallax-layer glow-ring absolute -left-24 top-28 h-80 w-80 rounded-full bg-cyan-300/30"
        style={{ y: backLayerY }}
        data-parallax="0.14"
        aria-hidden
      />
      <motion.div
        className="parallax-layer glow-ring absolute -right-20 top-44 h-72 w-72 rounded-full bg-emerald-300/30"
        style={{ y: midLayerY }}
        data-parallax="0.1"
        aria-hidden
      />
      <div className="grid-fade absolute inset-0 opacity-35" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <motion.p
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/30 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100"
          >
            High Impact Websites
          </motion.p>

          <motion.h1
            id="hero-heading"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="max-w-4xl text-4xl font-black leading-[1.02] text-white md:text-6xl lg:text-7xl"
          >
            Build a brand site that feels cinematic and still loads fast.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-2xl text-base leading-7 text-slate-200 md:text-lg"
          >
            We design and develop conversion-focused websites with premium motion, advanced parallax,
            and technical SEO from day one.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#contact"
              className="rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-[0_15px_35px_rgba(56,224,191,0.25)] transition hover:-translate-y-0.5"
            >
              Book Free Call
            </a>
            <a
              href="#portfolio"
              className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-white/10"
            >
              View Work
            </a>
          </motion.div>
        </div>

        <motion.aside
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.22 }}
          className="surface-card relative overflow-hidden p-6 md:p-8"
          data-parallax="0.08"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-300/15 via-transparent to-emerald-300/10" aria-hidden />
          <div className="relative">
            <h2 className="text-xl font-semibold text-white">What you get</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex gap-2">
                <span aria-hidden>01</span>
                <span>Intentional visual system, no template feel.</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden>02</span>
                <span>Advanced motion with reduced-motion fallback.</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden>03</span>
                <span>Performance budgets and clean, maintainable code.</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden>04</span>
                <span>SEO-ready metadata, schema, and crawl structure.</span>
              </li>
            </ul>
          </div>
        </motion.aside>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-0 right-0 px-6 md:px-12 lg:px-24" aria-hidden>
        <div className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-3">
          {metrics.map((item, index) => (
            <div
              key={item.label}
              className="floating-chip rounded-lg border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur"
              style={{ animationDelay: `${index * 0.7}s` }}
            >
              <p className="text-lg font-bold text-white">{item.value}</p>
              <p className="text-xs uppercase tracking-[0.15em] text-slate-300">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}