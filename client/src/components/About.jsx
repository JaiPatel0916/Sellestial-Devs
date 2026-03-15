import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const highlights = [
  {
    title: "Strategic UX",
    body: "Every section is designed around conversion intent, not generic layout patterns.",
  },
  {
    title: "Engineering Quality",
    body: "Reusable components, clean code boundaries, and performance-first implementation.",
  },
  {
    title: "SEO from Start",
    body: "Metadata, structured data, link structure, and crawlability are built in early.",
  },
];

const stats = [
  { label: "Projects Delivered", value: 40, suffix: "+" },
  { label: "Client Satisfaction", value: 98, suffix: "%" },
  { label: "Average Performance", value: 95, suffix: "+" },
  { label: "Support Coverage", value: 24, suffix: "/7" },
];

function Counter({ value, suffix, label, reduceMotion }) {
  const [display, setDisplay] = useState(0);
  const rootRef = useRef(null);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      setDisplay(value);
      return;
    }

    if (reduceMotion) {
      setDisplay(value);
      return;
    }

    const node = rootRef.current;
    if (!node) {
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first?.isIntersecting || hasStartedRef.current) {
          return;
        }
        hasStartedRef.current = true;

        const start = performance.now();
        const duration = Math.max(700, value * 18);

        const tick = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(value * eased));

          if (progress < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };

        rafId = requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.25, rootMargin: "0px 0px -12% 0px" }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [reduceMotion, value]);

  return (
    <div ref={rootRef} className="surface-card px-4 py-5 text-center sm:px-5 sm:py-6">
      <p className="text-2xl font-black text-white sm:text-3xl">
        {display}
        {suffix}
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.14em] text-slate-300">{label}</p>
    </div>
  );
}

export default function About() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="about" className="section-shell relative px-6 py-6 md:px-12 lg:px-24">
      <div className="parallax-layer absolute inset-x-0 top-10 mx-auto h-44 max-w-5xl rounded-full bg-cyan-300/10 blur-3xl" data-parallax="0.12" aria-hidden />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-3xl"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">About Us</p>
          <h2 className="section-title">A focused partner for growth-stage brands and new launches.</h2>
          <p className="section-copy mt-4">
            Sellestial Devs combines product design thinking with full-stack execution. The goal is simple:
            launch websites that look premium, perform fast, and convert visitors into qualified leads.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {highlights.map((item, index) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="surface-card h-full p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-white sm:text-lg">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{item.body}</p>
            </motion.article>
          ))}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <Counter
              key={item.label}
              value={item.value}
              suffix={item.suffix}
              label={item.label}
              reduceMotion={Boolean(reduceMotion)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
