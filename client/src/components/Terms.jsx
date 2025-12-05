// src/components/Terms.jsx
import React, { useEffect, useRef, useState } from "react";
import CopyButton from "./CopySummaryButton";

const SUMMARY_TEXT = `Sellestial DEVs - Terms & Conditions.
We provide website design, development, and support services. By using our services you agree to our terms regarding payments, deliverables, intellectual property, privacy, disclaimers, limitation of liability, and dispute resolution. Contact us for custom terms or enterprise SLAs.`;

export default function Terms() {
  const containerRef = useRef(null);
  const progressRef = useRef(null);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    // SEO: title + meta description (safe DOM update without external libs)
    document.title = "Terms & Conditions — Sellestial DEVs";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      "content",
      "Read the Terms & Conditions for Sellestial DEVs — website design, development and support services. Transparent pricing, delivery, privacy and dispute policies."
    );

    // JSON-LD schema for TermsOfService + Organization
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "TermsOfService",
      "name": "Sellestial DEVs Terms & Conditions",
      "url": typeof window !== "undefined" ? window.location.href : "https://yourdomain.com/terms",
      "provider": {
        "@type": "Organization",
        "name": "Sellestial DEVs",
        "url": typeof window !== "undefined" ? window.location.origin : "https://yourdomain.com"
      }
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "terms-jsonld";
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      // cleanup meta/script on unmount (keeps head tidy during HMR/navigation)
      if (script && script.parentNode) script.parentNode.removeChild(script);
      // restore title if you want (optional) — we leave current title for clarity
    };
  }, []);

  useEffect(() => {
    // reading progress logic
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const viewHeight = window.innerHeight || document.documentElement.clientHeight;
      const total = Math.max(1, el.scrollHeight - viewHeight);
      const scrolled = Math.min(total, window.scrollY - el.offsetTop + 0);
      const pct = Math.max(0, Math.min(100, (scrolled / total) * 100));
      setScrollPercent(Number.isFinite(pct) ? pct : 0);
      if (progressRef.current) progressRef.current.style.width = `${Math.max(0, pct)}%`;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // initial
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  return (
    <main
      ref={containerRef}
      className="relative min-h-screen py-20 px-6 md:px-12 lg:px-24"
      style={{ background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)" }}
      aria-labelledby="terms-heading"
    >
      {/* Progress bar */}
      <div className="fixed left-0 right-0 top-0 h-1 z-50 bg-transparent pointer-events-none">
        <div
          ref={progressRef}
          className="h-1 bg-gradient-to-r from-[#7C3BFF] via-[#0B3D91] to-[#ff6bcb] shadow-sm"
          style={{ width: `${scrollPercent}%`, transition: "width 120ms linear" }}
          aria-hidden
        />
      </div>

      <div className="max-w-5xl mx-auto text-slate-100">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 id="terms-heading" className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white mb-2">
              Terms & Conditions
            </h1>
            <p className="text-sm text-gray-300 max-w-2xl">
              Effective date: <time dateTime={new Date().toISOString().slice(0, 10)}>{new Date().toLocaleDateString()}</time>
            </p>
          </div>

          <div>
            <p>Proposal content ...</p>
            <CopyButton summaryText={SUMMARY_TEXT} />
          </div>

        </div>

        {/* TOC */}
        <nav aria-label="Table of contents" className="mb-8">
          <ul className="flex flex-wrap gap-3">
            {[
              { id: "scope", label: "Scope" },
              { id: "payments", label: "Payments" },
              { id: "seo-disclaimer", label: "SEO Disclaimer" },
              { id: "deliverables", label: "Deliverables" },
              { id: "intellectual-property", label: "IP & Ownership" },
              { id: "privacy", label: "Privacy" },
              { id: "warranties", label: "Warranties & Liability" },
              { id: "termination", label: "Termination" },
              { id: "disputes", label: "Governing Law & Disputes" },
            ].map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById(t.id);
                    if (!el) return;
                    if (window.__lenisScrollTo) window.__lenisScrollTo(el, { duration: 0.7 });
                    else el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-sm text-gray-300 hover:text-white underline-offset-2"
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Short intro card */}
        <div
          className="rounded-xl p-6 mb-8"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
            border: "1px solid rgba(255,255,255,0.04)",
            boxShadow: "0 8px 30px rgba(2,8,23,0.6)",
          }}
        >
          <p className="text-sm md:text-base text-gray-300 leading-relaxed">
            Sellestial DEVs is committed to delivering professional web development services with clear deliverables,
            timelines and pricing. The following terms establish the relationship between Sellestial DEVs and the client.
            Please read carefully. If you need custom contract terms or an enterprise SLA, contact us.
          </p>
        </div>

        {/* Sections — collapsible for readability */}
        <section className="space-y-6">
          <article id="scope">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">
                About Sellestial Devs & Website Use
              </summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  Sellestial Devs is a digital agency offering website development, design,
                  UI/UX, SEO setup, hosting guidance, maintenance, and related digital services.
                  All projects are handled through a formal agreement between Sellestial Devs and the client.
                </p>
                <p>
                  You agree not to misuse, copy, reproduce, or redistribute any content, designs,
                  code, or assets from this website without written permission.
                </p>
              </div>
            </details>
          </article>

          <article id="payments">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Payments & Fees</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  Prices displayed on the website are estimates. Final pricing depends on specific
                  project requirements, features, and scope.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>No work begins until the agreed advance payment is received.</li>
                  <li>Payments must follow the milestone schedule.</li>
                  <li>Delayed payments may pause or postpone project progress.</li>
                </ul>
              </div>
            </details>
          </article>

          {/* SEO Disclaimer */}
          <article id="seo-disclaimer">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">
                SEO Disclaimer
              </summary>

              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-2">
                <p>
                  Sellestial Devs provides SEO setup and optimization based on industry best
                  practices. This includes essential on-page improvements, metadata setup,
                  technical checks, indexing, and performance recommendations.
                </p>

                <ul className="list-disc list-inside space-y-1 text-gray-300">
                  <li>We do <strong>not guarantee #1 ranking</strong> on Google or any search engine.</li>
                  <li>SEO results vary based on competition, niche, content quality, and search algorithms.</li>
                  <li>SEO is an <strong>ongoing process</strong>; long-term improvements require continuous updates and content efforts.</li>
                </ul>

                <p className="text-xs text-gray-400">
                  Note: Free SEO is only included in plans priced at ₹15,000 or above. Additional SEO requests may incur extra charges.
                </p>
              </div>
            </details>
          </article>


          <article id="deliverables">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Deliverables & Acceptance</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  All project timelines, deliverables, and milestones will be mutually discussed and confirmed.
                  Delivery timelines may vary depending on project complexity and client response times.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Revisions are limited to the agreed number.</li>
                  <li>Additional requirements may incur additional charges.</li>
                  <li>Final deliverables are provided only after full payment is completed.</li>
                </ul>
              </div>

            </details>
          </article>

          <article id="intellectual-property">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Intellectual Property</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  All custom code, designs, assets, and website content created by Sellestial Devs remain
                  our intellectual property until the project is fully paid for.
                </p>
                <p>
                  After final payment, ownership transfers to the client, but Sellestial Devs may still
                  showcase the work in its portfolio.
                </p>
              </div>

            </details>
          </article>

          <article id="privacy">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Privacy & Data</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  Sellestial Devs provides SEO setup and optimization based on industry best practices.
                  However, we do not guarantee #1 Google ranking or specific traffic outcomes.
                  SEO performance depends on algorithms, competition, and ongoing content updates.
                </p>
                <p>
                  Client data is handled securely and used only for project-related purposes.
                </p>
              </div>

            </details>
          </article>

          <article id="warranties">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Warranties & Limitation of Liability</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  Sellestial Devs is not responsible for any direct, indirect, incidental,
                  or consequential damages arising from the use of our services or website.
                  We do not guarantee uninterrupted or error-free website performance unless under a maintenance agreement.
                </p>
              </div>

            </details>
          </article>

          <article id="termination">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Termination</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  Refunds are only applicable if the project has not started. Once planning,
                  design, or development work begins, no refunds can be issued due to time already invested.
                </p>
              </div>

            </details>
          </article>

          <article id="disputes">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Governing Law & Disputes</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed space-y-3">
                <p>
                  Third-party tools (APIs, hosting, plugins, integrations) are subject to their own terms.
                  Sellestial Devs is not responsible for changes, outages, or pricing updates in any third-party services.
                </p>
                <p>
                  These terms are governed by applicable laws. Both parties agree to attempt resolution
                  amicably before pursuing formal dispute methods.
                </p>
              </div>

            </details>
          </article>
        </section>

        {/* Short FAQ / contact CTA */}
        <div className="mt-8 rounded-lg p-6 flex flex-col md:flex-row items-start justify-between gap-4"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.01), rgba(255,255,255,0.005))", border: "1px solid rgba(255,255,255,0.03)" }}>
          <div>
            <h4 className="text-lg font-semibold text-white">Questions about these terms?</h4>
            <p className="text-sm text-gray-300 mt-1">Contact us and we'll clarify or provide a custom contract for larger engagements.</p>
          </div>

          <div className="ml-auto">
            <a href="/#contact" className="inline-block px-4 py-2 rounded-md bg-gradient-to-r from-[#7C3BFF] to-[#ff6bcb] text-white shadow">Contact Us</a>
          </div>
        </div>

        <div className="mt-8 text-center">
          <a href="/" className="inline-block text-sm text-gray-300 hover:text-white underline">Back to home</a>
        </div>

        <div className="mt-10 text-xs text-gray-500">
          <p>Last updated: {new Date().toLocaleDateString()} — These terms may be amended; latest version is on this page.</p>
        </div>
      </div>
    </main>
  );
}
