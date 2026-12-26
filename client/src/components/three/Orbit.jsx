import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const RINGS = [
  { size: "100%", tiltX: 72, tiltY: -18, duration: 16 },
  { size: "76%", tiltX: 64, tiltY: 26, duration: 11 },
  { size: "52%", tiltX: 78, tiltY: 4, duration: 7 },
];

/** CSS 3D rings echoing the orbit in the logo. They turn with time and pitch with scroll. */
export default function Orbit({ className = "" }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 600], [0, 24]);
  const rotateZ = useTransform(scrollY, [0, 600], [-8, 14]);

  return (
    <div className={`pointer-events-none aspect-square [perspective:900px] ${className}`} aria-hidden>
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" style={reduceMotion ? undefined : { rotateX, rotateZ }}>
        {RINGS.map((ring, index) => (
          <div
            key={ring.size}
            className="absolute inset-0 m-auto [transform-style:preserve-3d]"
            style={{ width: ring.size, height: ring.size, transform: `rotateX(${ring.tiltX}deg) rotateY(${ring.tiltY}deg)` }}
          >
            <motion.div
              className={`relative h-full w-full rounded-full border ${index === 1 ? "border-accent/70" : "border-ink/25"}`}
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: ring.duration, repeat: Infinity, ease: "linear" }}
            >
              <span className={`absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full ${index === 0 ? "bg-signal" : "bg-accent"}`} />
            </motion.div>
          </div>
        ))}
        <div className="absolute inset-0 m-auto h-[14%] w-[14%] rounded-full bg-accent" />
      </motion.div>
    </div>
  );
}
