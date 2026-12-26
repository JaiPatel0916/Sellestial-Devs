import { Link } from "react-router-dom";

import { LEGAL_LINKS, SITE } from "@/config/site";

export const LAST_UPDATED = "26 December 2026";

/** `sections` is a list of { id, title, body } with body as ready-made JSX. */
export default function LegalLayout({ title, intro, sections }) {
  return (
    <>
      <header className="border-b pt-[4.5rem]">
        <div className="container-site py-14 md:py-20">
          <p className="eyebrow">Legal</p>
          <h1 className="heading-xl mt-5">{title}</h1>
          <p className="mt-5 font-mono text-xs uppercase tracking-wider text-muted">Last updated: {LAST_UPDATED}</p>
          <p className="lead mt-6 max-w-3xl">{intro}</p>
          <nav aria-label="Legal documents" className="no-print mt-8 flex flex-wrap gap-2">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={`btn btn-sm ${link.label === title ? "btn-primary" : "btn-secondary"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="container-site grid grid-cols-1 gap-12 py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <nav aria-label="On this page" className="no-print lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted">On this page</h2>
          <ol className="mt-4 space-y-2.5 border-l pl-4 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-muted hover:text-accent">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 max-w-3xl">
          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-28 border-b py-8 first:pt-0 last:border-b-0">
              <h2 className="heading-md">
                <span className="mr-3 font-mono text-sm text-signal">{index + 1}.</span>
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 leading-7 text-muted [&_a]:font-medium [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:space-y-2">
                {section.body}
              </div>
            </section>
          ))}
          <p className="mt-10 rounded-xl border bg-surface p-5 text-sm leading-6 text-muted">
            Questions about this document? Email{" "}
            <a className="link" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>{" "}
            or call{" "}
            <a className="link" href={SITE.phoneHref}>
              {SITE.phone}
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
