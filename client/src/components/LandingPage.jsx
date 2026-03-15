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

  const backLayerY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -96]);
  const midLayerY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -56]);

  return (
    <section
      ref={rootRef}
      id="home"
      aria-labelledby="hero-heading"
      className="hero-noise relative overflow-hidden px-4 pb-12 pt-24 sm:px-6 md:px-10 md:pt-18 lg:px-16 lg:pb-28 lg:pt-10"
    >
      <motion.div
        className="glow-ring absolute -left-28 top-20 h-64 w-64 rounded-full bg-cyan-300/30 sm:h-80 sm:w-80"
        style={{ y: backLayerY }}
        aria-hidden
      />
      <motion.div
        className="glow-ring absolute -right-20 top-44 hidden h-72 w-72 rounded-full bg-emerald-300/30 sm:block"
        style={{ y: midLayerY }}
        aria-hidden
      />
      <div className="grid-fade absolute inset-0 opacity-25 md:opacity-35" aria-hidden />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col justify-center gap-10 lg:min-h-[calc(100svh-8.5rem)] lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <motion.p
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200/30 bg-cyan-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-100 sm:mb-5 sm:text-xs"
          >
            High Impact Websites
          </motion.p>

          <motion.h1
            id="hero-heading"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="max-w-4xl text-[clamp(2rem,6vw,4.5rem)] font-black leading-[1.02] text-white"
          >
            Build a brand site that feels cinematic and still loads fast.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-5 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base md:mt-6 md:text-lg"
          >
            We design and develop conversion-focused websites with premium motion, advanced parallax,
            and technical SEO from day one.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <a
              href="#contact"
              className="w-full rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-3 text-center text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-[0_15px_35px_rgba(56,224,191,0.25)] transition hover:-translate-y-0.5 sm:w-auto"
            >
              Book Free Call
            </a>
            <a
              href="#portfolio"
              className="w-full rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-center text-sm font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-white/10 sm:w-auto"
            >
              View Work
            </a>
          </motion.div>
        </div>

        <motion.aside
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.22 }}
          className="surface-card relative overflow-hidden p-5 sm:p-6 md:p-8 lg:ml-auto lg:max-w-[34rem]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-300/15 via-transparent to-emerald-300/10" aria-hidden />
          <div className="relative">
            <h2 className="text-xl font-semibold text-white">What you get</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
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

      <div className="pointer-events-none relative mt-8 w-full lg:absolute lg:bottom-8 lg:left-0 lg:right-0 lg:mt-0 lg:px-16" aria-hidden>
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
