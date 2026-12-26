import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Parallax from "@/components/motion/Parallax";
import Reveal from "@/components/motion/Reveal";
import { SITE } from "@/config/site";

export default function CtaBand() {
  return (
    <section className="section" aria-labelledby="cta-heading">
      <div className="container-site">
        <div className="relative overflow-hidden rounded-2xl border border-transparent bg-ink px-6 py-16 text-bg dark:border-line dark:bg-surface dark:text-ink sm:px-12 md:py-24">
          <Parallax speed={0.6} className="pointer-events-none absolute -inset-24 opacity-15">
            <div
              className="h-[44rem] w-full [background-image:linear-gradient(rgb(var(--bg))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--bg))_1px,transparent_1px)] [background-size:56px_56px] dark:[background-image:linear-gradient(rgb(var(--line))_1px,transparent_1px),linear-gradient(90deg,rgb(var(--line))_1px,transparent_1px)]"
              aria-hidden
            />
          </Parallax>
          <Reveal className="relative max-w-2xl">
            <h2 id="cta-heading" className="heading-lg !text-bg dark:!text-ink">
              Tell us what you are building.
            </h2>
            <p className="mt-5 text-lg leading-8 text-bg/75 dark:text-muted">
              Share your goals, timeline and budget range. We will reply with practical questions and a next step.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn bg-bg text-ink hover:bg-bg/90 dark:bg-accent dark:text-accent-ink dark:hover:bg-accent/90">
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href={SITE.phoneHref} className="btn border-bg/30 text-bg hover:border-bg dark:border-line dark:text-ink dark:hover:border-ink">
                Call {SITE.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
