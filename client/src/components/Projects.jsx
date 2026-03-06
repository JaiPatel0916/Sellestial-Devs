import { motion, useReducedMotion } from "framer-motion";

const projectCards = [
  {
    image: new URL("../assets/Project1.png", import.meta.url).href,
    title: "Apna Kabadi Wala",
    description:
      "Lead generation website with clear booking flow, service proof, and action-first mobile UX.",
    link: "https://apnakabadiwala.com/",
    tech: ["React", "Performance", "SEO"],
  },
  {
    image: new URL("../assets/Project2.png", import.meta.url).href,
    title: "Dr. Shiv Clinic",
    description:
      "Healthcare site focused on appointment intent, trust signals, and local search visibility.",
    link: "https://drshivclinic.netlify.app/",
    tech: ["Responsive", "Branding", "Conversion"],
  },
  {
    image: new URL("../assets/Project3.jpg", import.meta.url).href,
    title: "Next Launch",
    description:
      "New production build in progress with richer product storytelling and dynamic content sections.",
    link: "#contact",
    tech: ["Parallax", "Storytelling", "UI Motion"],
  },
];

function isExternal(url) {
  return url.startsWith("http://") || url.startsWith("https://");
}

export default function Projects() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="portfolio" className="section-shell relative px-6 py-24 md:px-12 lg:px-24">
      <div className="parallax-layer absolute right-8 top-20 h-60 w-60 rounded-full bg-emerald-300/15 blur-3xl" data-parallax="0.1" aria-hidden />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-wrap items-end justify-between gap-5"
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
            className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-white/10"
          >
            Discuss your project
          </a>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projectCards.map((project, index) => {
            const card = (
              <motion.article
                key={project.title}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="surface-card group overflow-hidden"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={project.image}
                    alt={`${project.title} project preview`}
                    loading="lazy"
                    decoding="async"
                    width="1200"
                    height="700"
                    className="h-56 w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" aria-hidden />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-semibold text-white">{project.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{project.description}</p>

                  <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${project.title} technologies`}>
                    {project.tech.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-200"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">
                    View project
                    <span aria-hidden>-&gt;</span>
                  </span>
                </div>
              </motion.article>
            );

            if (isExternal(project.link)) {
              return (
                <a
                  key={project.title}
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title}`}
                  className="block"
                >
                  {card}
                </a>
              );
            }

            return (
              <a key={project.title} href={project.link} className="block" aria-label={`Open ${project.title}`}>
                {card}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}