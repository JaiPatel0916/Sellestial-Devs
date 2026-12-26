import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

import LayerStack from "@/components/three/LayerStack";
import { SITE } from "@/config/site";
import { FACTS } from "@/data/content";

const rise = (delay) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 900], [0, 260]);
  const copyY = useTransform(scrollY, [0, 900], [0, 110]);
  const copyOpacity = useTransform(scrollY, [250, 750], [1, 0.25]);

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden pt-[4.5rem]">
      <motion.div className="blueprint fade-bottom absolute inset-0 -top-40" style={reduceMotion ? undefined : { y: gridY }} aria-hidden />

      <div className="container-site relative grid items-center gap-12 py-12 lg:min-h-[min(56rem,calc(100svh-4.5rem))] lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <motion.div style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}>
          <motion.p {...rise(0)} className="eyebrow">
            Software development company · {SITE.registration}
          </motion.p>
          <motion.h1 {...rise(0.08)} id="hero-heading" className="heading-xl mt-6">
            Software and websites built to carry your business.
          </motion.h1>
          <motion.p {...rise(0.16)} className="lead mt-6 max-w-xl">
            Sellestial Devs designs, develops and supports websites, web applications and business software, with search
            visibility and performance engineered in from the start.
          </motion.p>
          <motion.div {...rise(0.24)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/contact" className="btn btn-primary">
              Discuss your project
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/work" className="btn btn-secondary">
              View our work
            </Link>
          </motion.div>
          <motion.dl {...rise(0.32)} className="mt-12 grid grid-cols-3 gap-4 border-t pt-6">
            {FACTS.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs leading-5 text-muted">{fact.label}</dt>
                <dd className="text-lg font-bold tracking-tight sm:text-2xl">{fact.value}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div {...rise(0.2)}>
          <LayerStack />
        </motion.div>
      </div>
    </section>
  );
}
