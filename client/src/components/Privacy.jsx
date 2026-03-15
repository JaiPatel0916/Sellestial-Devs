import { Link } from "react-router-dom";

const LAST_UPDATED = "March 6, 2026";

const sections = [
  {
    id: "data-collection",
    title: "What we collect",
    body: "We collect information you submit directly, such as name, email, phone, and project details. We may also collect anonymous usage analytics for site improvement.",
  },
  {
    id: "usage",
    title: "How data is used",
    body: "Data is used to respond to inquiries, deliver services, send essential project communication, and improve website performance and content quality.",
  },
  {
    id: "sharing",
    title: "Third-party services",
    body: "We use selected third-party services for form handling, hosting, and analytics. We share only the minimum required data for these services to operate.",
  },
  {
    id: "retention",
    title: "Retention and security",
    body: "Data is retained only as long as needed for service delivery, legal obligations, and dispute resolution. We use reasonable security controls to protect your data.",
  },
  {
    id: "rights",
    title: "Your rights",
    body: "You may request access, correction, or deletion of your personal information by contacting us at sellestialdevs@gmail.com.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "PrivacyPolicy",
  name: "Sellestial Devs Privacy Policy",
  dateModified: "2026-03-06",
  url: "https://www.sellestials.com/privacy",
  publisher: {
    "@type": "Organization",
    name: "Sellestial Devs",
    url: "https://www.sellestials.com/",
  },
};
const SCHEMA_JSON = JSON.stringify(SCHEMA);

export default function Privacy() {
  return (
    <main className="relative min-h-screen px-6 pb-20 pt-36 md:px-12 lg:px-24" aria-labelledby="privacy-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SCHEMA_JSON }} />

      <div className="mx-auto max-w-5xl">
        <h1 id="privacy-heading" className="section-title text-white">
          Privacy Policy
        </h1>
        <p className="section-copy mt-4">Last updated: {LAST_UPDATED}</p>

        <div className="surface-card mt-8 p-5 sm:p-6">
          <p className="text-sm leading-7 text-slate-200">
            This policy explains how Sellestial Devs collects and handles personal data when you use this
            website or contact us for services.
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
            Contact privacy support
          </a>
        </div>
      </div>
    </main>
  );
}
