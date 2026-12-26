import Reveal from "@/components/motion/Reveal";
import Tilt from "@/components/motion/Tilt";
import CtaBand from "@/components/sections/CtaBand";
import PageHeader from "@/components/sections/PageHeader";
import ProcessStack from "@/components/sections/ProcessStack";
import Stats from "@/components/sections/Stats";
import SectionHeading from "@/components/ui/SectionHeading";
import { SITE } from "@/config/site";
import { PRINCIPLES } from "@/data/content";

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A development partner for growing businesses and new launches."
        description={`${SITE.name} combines product design with full-stack engineering. We build websites and software that look right, perform well and turn visitors into enquiries.`}
      >
        <p className="mt-8 inline-flex rounded-full border bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted">
          {SITE.registration} · {SITE.country}
        </p>
      </PageHeader>

      <section className="section" aria-label="How we think">
        <div className="container-site">
          <SectionHeading eyebrow="Principles" title="How we make decisions." />
          <ul className="grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map((principle, index) => (
              <Reveal as="li" key={principle.title} delay={index * 0.08}>
                <Tilt className="h-full">
                  <article className="card h-full p-7">
                    <span className="font-mono text-sm text-signal">0{index + 1}</span>
                    <h3 className="heading-md mt-10">{principle.title}</h3>
                    <p className="mt-3 leading-7 text-muted">{principle.body}</p>
                  </article>
                </Tilt>
              </Reveal>
            ))}
          </ul>
          <div className="mt-16">
            <Stats />
          </div>
        </div>
      </section>

      <ProcessStack />
      <CtaBand />
    </>
  );
}
