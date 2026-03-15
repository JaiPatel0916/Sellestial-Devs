import { Link } from "react-router-dom";

const LAST_UPDATED = "March 6, 2026";

const sections = [
  {
    id: "scope",
    title: "Scope and engagement",
    body: "Project scope, timelines, and deliverables are confirmed before execution. New requirements after approval may change timeline and cost.",
  },
  {
    id: "payments",
    title: "Payments",
    body: "Work starts after the agreed advance payment. Remaining payments follow milestone terms in the proposal or contract.",
  },
  {
    id: "ip",
    title: "Ownership and intellectual property",
    body: "Ownership of final deliverables transfers after full payment. Sellestial Devs may showcase completed work in portfolio unless a separate NDA states otherwise.",
  },
  {
    id: "seo",
    title: "SEO disclaimer",
    body: "SEO services follow industry best practices. Specific rankings or traffic numbers cannot be guaranteed due to search algorithm and market competition factors.",
  },
  {
    id: "liability",
    title: "Liability",
    body: "Sellestial Devs is not liable for indirect losses or third-party platform outages. Support responsibilities depend on the selected support plan.",
  },
  {
    id: "termination",
    title: "Termination",
    body: "Either party may terminate based on agreed contract terms. Completed work and incurred costs up to termination date remain payable.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "TermsOfService",
  name: "Sellestial Devs Terms and Conditions",
  dateModified: "2026-03-06",
  url: "https://www.sellestials.com/terms",
  provider: {
    "@type": "Organization",
    name: "Sellestial Devs",
    url: "https://www.sellestials.com/",
  },
};
const SCHEMA_JSON = JSON.stringify(SCHEMA);

export default function Terms() {
  return (
    <main className="relative min-h-screen px-6 pb-20 pt-36 md:px-12 lg:px-24" aria-labelledby="terms-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SCHEMA_JSON }} />

      <div className="mx-auto max-w-5xl">
        <h1 id="terms-heading" className="section-title text-white">
          Terms and Conditions
        </h1>
        <p className="section-copy mt-4">Last updated: {LAST_UPDATED}</p>

        <div className="surface-card mt-8 p-5 sm:p-6">
          <p className="text-sm leading-7 text-slate-200">
            These terms govern the use of Sellestial Devs services. By starting a project with us, you
            agree to these terms unless a separate signed agreement overrides specific sections.
          </p>
        </div>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          {sections.map((section) => (
            <article key={section.id} id={section.id} className="surface-card h-full p-5 sm:p-6">
              <h2 className="text-base font-semibold text-white sm:text-lg">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">{section.body}</p>
            </article>
          ))}
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <Link to="/" className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-center hover:bg-white/10 sm:w-auto">
            Back to Home
          </Link>
          <a href="mailto:sellestialdevs@gmail.com" className="underline-offset-2 hover:underline">
            Contact for custom legal terms
          </a>
        </div>
      </div>
    </main>
  );
}
