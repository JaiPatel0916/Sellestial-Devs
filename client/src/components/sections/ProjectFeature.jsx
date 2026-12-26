import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";

import Reveal from "@/components/motion/Reveal";

/**
 * A browser frame that lies back in 3D and stands upright as it scrolls into view,
 * while the screenshot inside drifts at its own rate.
 */
function BrowserFrame({ project }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress: entering } = useScroll({ target: ref, offset: ["start end", "center 0.6"] });
  const { scrollYProgress: passing } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateX = useTransform(entering, [0, 1], [24, 0]);
  const scale = useTransform(entering, [0, 1], [0.9, 1]);
  const imageY = useTransform(passing, [0, 1], ["-3%", "3%"]);
  const { image } = project;

  return (
    <div ref={ref} className="[perspective:1200px]">
      <motion.a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${project.title} (opens in a new tab)`}
        style={reduceMotion ? undefined : { rotateX, scale }}
        className="card block origin-bottom overflow-hidden shadow-[0_30px_60px_-30px_rgb(var(--shadow)/0.45)]"
      >
        <span className="flex items-center gap-1.5 border-b bg-surface-2 px-4 py-2.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <span className="ml-3 truncate font-mono text-[11px] text-muted">{new URL(project.url).hostname}</span>
        </span>
        <span className="block overflow-hidden" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
          <motion.img
            src={image.large}
            srcSet={`${image.small} 800w, ${image.large} 1600w`}
            sizes="(min-width: 1024px) 760px, 92vw"
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            alt={`Home page of ${project.title}`}
            className="h-full w-full object-cover"
            style={reduceMotion ? undefined : { y: imageY, scale: 1.07 }}
          />
        </span>
      </motion.a>
    </div>
  );
}

export default function ProjectFeature({ project, index }) {
  const flipped = index % 2 === 1;

  return (
    <article id={project.id} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <div className={`lg:col-span-8 ${flipped ? "lg:order-2" : ""}`}>
        <BrowserFrame project={project} />
      </div>
      <Reveal className="lg:col-span-4">
        <p className="eyebrow">{project.category}</p>
        <h3 className="mt-4 text-3xl font-bold tracking-tight">{project.title}</h3>
        <p className="mt-4 leading-7 text-muted">{project.description}</p>
        <ul className="mt-6 space-y-2.5 border-t pt-6 text-sm">
          {project.scope.map((item) => (
            <li key={item} className="flex gap-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        <a href={project.url} target="_blank" rel="noopener noreferrer" className="link mt-7 inline-flex items-center gap-1.5 text-sm">
          Visit website
          <ArrowUpRight className="h-4 w-4" aria-hidden />
          <span className="sr-only">for {project.title} (opens in a new tab)</span>
        </a>
      </Reveal>
    </article>
  );
}
