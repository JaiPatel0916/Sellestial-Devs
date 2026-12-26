import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Moves its children at a different rate from the page. Positive speed lags behind the scroll,
 * negative runs ahead. The measured wrapper is never transformed, which avoids feedback.
 */
export default function Parallax({ children, speed = 0.3, axis = "y", className }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const offset = useTransform(scrollYProgress, [0, 1], [-speed * 160, speed * 160]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduceMotion ? undefined : { [axis]: offset }}>{children}</motion.div>
    </div>
  );
}
