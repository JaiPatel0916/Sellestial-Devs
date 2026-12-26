import { Mail, Phone } from "lucide-react";

import Reveal from "@/components/motion/Reveal";
import ContactForm from "@/components/sections/ContactForm";
import PageHeader from "@/components/sections/PageHeader";
import { SITE } from "@/config/site";

const NEXT_STEPS = [
  "We review your request and reply with relevant questions, normally within one business day.",
  "We share a proposal with scope, timeline and cost.",
  "Once you approve it, we begin design and development.",
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you are building."
        description="Share your goals, timeline and budget range. We will reply with a practical next step."
      />
      <div className="section">
        <div className="container-site grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <Reveal className="card relative p-6 sm:p-9">
            <h2 className="heading-md mb-6">Project enquiry</h2>
            <ContactForm />
          </Reveal>

          <aside className="space-y-6">
            <Reveal className="card p-6 sm:p-8" delay={0.08}>
              <h2 className="heading-md">Direct contact</h2>
              <ul className="mt-5 space-y-4">
                <li>
                  <a href={SITE.phoneHref} className="flex items-center gap-3 hover:text-accent">
                    <Phone className="h-5 w-5 text-accent" aria-hidden />
                    {SITE.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 break-all hover:text-accent">
                    <Mail className="h-5 w-5 shrink-0 text-accent" aria-hidden />
                    {SITE.email}
                  </a>
                </li>
              </ul>
              <p className="mt-6 border-t pt-5 font-mono text-xs uppercase tracking-wider text-muted">{SITE.registration}</p>
            </Reveal>

            <Reveal className="card p-6 sm:p-8" delay={0.14}>
              <h2 className="heading-md">What happens next</h2>
              <ol className="mt-5 space-y-5">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step} className="flex gap-4 text-sm leading-6 text-muted">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-xs text-ink">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Reveal>
          </aside>
        </div>
      </div>
    </>
  );
}
