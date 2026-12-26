import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import Reveal from "@/components/motion/Reveal";
import Tilt from "@/components/motion/Tilt";
import SectionHeading from "@/components/ui/SectionHeading";
import { SERVICES } from "@/data/content";

export default function ServicesOverview() {
  return (
    <section className="section" aria-label="Services">
      <div className="container-site">
        <SectionHeading
          eyebrow="Services"
          title="One team from first sketch to ongoing support."
          description="Engineering, design and growth work handled together, so nothing is lost between suppliers."
          action={
            <Link to="/services" className="btn btn-secondary">
              All services
            </Link>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {SERVICES.map(({ id, title, summary, Icon }, index) => (
            <Reveal as="li" key={id} delay={(index % 5) * 0.06}>
              <Tilt className="h-full">
                <Link to={`/services#${id}`} className="card group flex h-full flex-col p-5 transition-colors hover:border-accent">
                  <span className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-accent" strokeWidth={1.6} aria-hidden />
                    <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
                  </span>
                  <h3 className="mt-8 font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{summary}</p>
                </Link>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
