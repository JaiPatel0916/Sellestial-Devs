import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { PROCESS } from "@/data/content";

/** Each step sticks, then recedes slightly as the next one slides over it. */
function Step({ step, index, total, progress }) {
  const reduceMotion = useReducedMotion();
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.035]);

  return (
    <li className="sticky pb-6" style={{ top: `calc(6.5rem + ${index * 1.1}rem)` }}>
      <motion.div style={reduceMotion ? undefined : { scale }} className="card origin-top p-6 shadow-[0_-12px_30px_-20px_rgb(var(--shadow)/0.35)] sm:p-9">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="heading-md">{step.title}</h3>
          <span className="font-mono text-4xl font-medium text-accent/80" aria-hidden>
            0{index + 1}
          </span>
        </div>
        <p className="mt-4 max-w-md leading-7 text-muted">{step.body}</p>
        <p className="mt-6 border-t pt-4 text-sm">
          <span className="font-mono text-xs uppercase tracking-wider text-signal">You receive</span>
          <span className="mt-1 block font-semibold">{step.output}</span>
        </p>
      </motion.div>
    </li>
  );
}

export default function ProcessStack() {
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.2", "end 0.8"] });

  return (
    <section className="section border-t" aria-labelledby="process-heading">
      <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow mb-4">How we work</p>
          <h2 id="process-heading" className="heading-lg">
            A clear process, with nothing started until you approve it.
          </h2>
          <p className="lead mt-6 max-w-sm">
            Four stages, each ending in something you can review. We normally reply to a new enquiry within one business day.
          </p>
        </div>
        <ol ref={listRef}>
          {PROCESS.map((step, index) => (
            <Step key={step.title} step={step} index={index} total={PROCESS.length} progress={scrollYProgress} />
          ))}
        </ol>
      </div>
    </section>
  );
}
