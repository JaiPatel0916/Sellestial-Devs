import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FocusRail } from "@/components/ui/focus-rail";
import { cn } from "@/lib/utils";
import project1Image from "../assets/Project1.png";
import project2Image from "../assets/Project2.png";
import project3Image from "../assets/Project3.png";

const projectCards = [
  {
    id: "apna-kabadi-wala",
    image: project1Image,
    title: "Apna Kabadi Wala",
    description:
      "Lead generation website with clear booking flow, service proof, and action-first mobile UX.",
    link: "https://apnakabadiwala.com/",
    external: true,
  },
  {
    id: "dr-shiv-clinic",
    image: project2Image,
    title: "Dr. Shiv Clinic",
    description:
      "Healthcare site focused on appointment intent, trust signals, and local search visibility.",
    link: "https://drshivclinic.netlify.app/",
    external: true,
  },
  {
    id: "smarttable",
    image: project3Image,
    title: "SmartTable",
    description:
      "SaaS platform for schools and colleges with erp features and conflict free Timetable management.",
    link: "https://smarttable-management.netlify.app/",
    external: false,
  },
];

export default function Projects() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="portfolio" className="section-shell relative px-6 py-8 md:px-12 lg:px-24">
      <div
        className="parallax-layer absolute right-2 top-20 h-40 w-40 rounded-full bg-emerald-300/15 blur-3xl sm:right-8 sm:h-56 sm:w-56 lg:h-60 lg:w-60"
        data-parallax="0.1"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between"
        >
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200">Portfolio</p>
            <h2 className="section-title">Selected builds with measurable business outcomes.</h2>
            <p className="section-copy mt-4">
              Each project balances motion, information architecture, and speed so users feel confidence and act fast.
            </p>
          </div>
          <a
            href="#contact"
            className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/10 sm:w-auto"
          >
            Discuss your project
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <FocusRail
            items={projectCards}
            renderCard={(project, { isCenter }) => (
              <a
                href={project.link}
                target={project.external ? "_blank" : undefined}
                rel={project.external ? "noopener noreferrer" : undefined}
                aria-label={`Open ${project.title}`}
                tabIndex={isCenter ? 0 : -1}
                className={cn(
                  "surface-card group block h-full overflow-hidden transition-transform duration-300",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70",
                  isCenter ? "pointer-events-auto" : "pointer-events-none"
                )}
              >
                <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/9]">
                  <img
                    src={project.image}
                    alt={`${project.title} project preview`}
                    loading="lazy"
                    decoding="async"
                    width="1200"
                    height="700"
                    sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 92vw"
                    className={cn(
                      "h-full w-full object-cover transition duration-700",
                      isCenter && !reduceMotion ? "group-hover:scale-105" : ""
                    )}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent"
                    aria-hidden
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="text-lg font-semibold text-white sm:text-xl">{project.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{project.description}</p>

                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">
                    View project
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </div>
              </a>
            )}
          />
        </motion.div>
      </div>
    </section>
  );
}
