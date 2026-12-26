import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

import Reveal from "@/components/motion/Reveal";
import Tilt from "@/components/motion/Tilt";
import CtaBand from "@/components/sections/CtaBand";
import PageHeader from "@/components/sections/PageHeader";
import { SERVICE_GROUPS, SERVICES } from "@/data/content";

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Engineering, design and growth under one roof."
        description="Engage us for a single piece of work or for a product from discovery through to support."
      >
        <nav aria-label="Service groups" className="mt-9 flex flex-wrap gap-2">
          {SERVICE_GROUPS.map((group) => (
            <Link key={group.id} to={`/services#${group.id}`} className="btn btn-secondary btn-sm">
              {group.title}
            </Link>
          ))}
        </nav>
      </PageHeader>

      {SERVICE_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="section border-b" aria-labelledby={`${group.id}-heading`}>
          <div className="container-site grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <h2 id={`${group.id}-heading`} className="heading-lg">
                {group.title}
              </h2>
              <p className="lead mt-4">{group.summary}</p>
            </div>
            <ul className="space-y-5">
              {SERVICES.filter((service) => service.group === group.id).map(({ id, title, description, deliverables, Icon }) => (
                <Reveal as="li" key={id} id={id}>
                  <Tilt max={2.5}>
                    <article className="card grid gap-6 p-6 sm:p-8 md:grid-cols-[1.1fr_0.9fr]">
                      <div>
                        <Icon className="h-7 w-7 text-accent" strokeWidth={1.6} aria-hidden />
                        <h3 className="heading-md mt-5">{title}</h3>
                        <p className="mt-3 leading-7 text-muted">{description}</p>
                        <Link to="/contact" className="link mt-5 inline-flex items-center gap-1.5 text-sm">
                          Enquire
                          <span className="sr-only">about {title}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </Link>
                      </div>
                      <ul className="space-y-3 border-t pt-5 text-sm md:border-l md:border-t-0 md:pl-6 md:pt-0">
                        {deliverables.map((item) => (
                          <li key={item} className="flex gap-3">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Tilt>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <CtaBand />
    </>
  );
}
