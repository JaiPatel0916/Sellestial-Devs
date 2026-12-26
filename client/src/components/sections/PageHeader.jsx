import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import Orbit from "@/components/three/Orbit";

export default function PageHeader({ eyebrow, title, description, children }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 600], [0, 180]);
  const orbitY = useTransform(scrollY, [0, 600], [0, 130]);

  return (
    <header className="relative overflow-hidden border-b pt-[4.5rem]">
      <motion.div className="blueprint fade-bottom absolute inset-0 -top-32" style={reduceMotion ? undefined : { y: gridY }} aria-hidden />
      <motion.div
        className="absolute -right-10 top-24 hidden md:block lg:right-[6%]"
        style={reduceMotion ? undefined : { y: orbitY }}
        aria-hidden
      >
        <Orbit className="w-64 lg:w-80" />
      </motion.div>
      <motion.div
        className="container-site relative py-20 md:py-28"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="heading-xl mt-5 max-w-3xl">{title}</h1>
        <p className="lead mt-6 max-w-2xl">{description}</p>
        {children}
      </motion.div>
    </header>
  );
}
