// src/components/Privacy.jsx
import React from "react";

export default function Privacy() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PrivacyPolicy",
    "name": "Sellestial DEVs Privacy Policy",
    "url": typeof window !== "undefined" ? window.location.origin : "https://yourdomain.com",
    "description": "Privacy policy for Sellestial DEVs. Explains what data we collect, how we use it, and your rights.",
    "publisher": {
      "@type": "Organization",
      "name": "Sellestial DEVs",
      "url": typeof window !== "undefined" ? window.location.origin : "https://yourdomain.com"
    }
  };

  return (
    <main
      id="privacy"
      aria-labelledby="privacy-heading"
      className="relative py-12 px-6 md:px-12 lg:px-24 min-h-screen"
      style={{ background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)" }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-5xl mx-auto text-white">
        <header className="mb-8 text-center">
          <h1 id="privacy-heading" className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-gray-300 max-w-3xl mx-auto">
            This policy explains what personal data we collect from you, why we collect it, and how you can exercise your rights.
          </p>
        </header>

        <section className="space-y-4">
          <article id="introduction">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Introduction</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  Sellestial DEVs ("we", "us", "our") respects your privacy and is committed to protecting your personal data.
                  This Privacy Policy explains the types of information we may collect from you when you visit our website and how we use it.
                </p>
              </div>
            </details>
          </article>

          <article id="data-collected">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Information we collect</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <ul className="list-disc ml-5 space-y-2">
                  <li><strong>Contact information:</strong> name, email, phone (submitted via contact forms or quote requests).</li>
                  <li><strong>Usage data:</strong> pages visited, time on site, device and browser information (collected via analytics).</li>
                  <li><strong>Form data:</strong> anything you submit through forms (project details, preferences).</li>
                </ul>
              </div>
            </details>
          </article>

          <article id="cookies">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Cookies & Tracking</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  We use cookies and similar technologies for essential site functionality, analytics and to improve user experience.
                  You can control cookie preferences in your browser. We do not use cookies to collect personal data for sale or profiling outside the purposes described here.
                </p>
              </div>
            </details>
          </article>

          <article id="how-we-use">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">How we use your data</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <ul className="list-disc ml-5 space-y-2">
                  <li>To respond to inquiries and deliver services (e.g., quotes, project communication).</li>
                  <li>To operate, analyze and improve our website and offerings.</li>
                  <li>To send transactional messages (quotations, invoices) and important service communications.</li>
                </ul>
              </div>
            </details>
          </article>

          <article id="third-party">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Third-party services</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  We may use third-party services such as analytics providers, hosting, and email platforms (e.g., Formspree, Google Analytics).
                  These providers have their own privacy policies — we recommend reviewing them. We only share the minimum data required for the service to function.
                </p>
              </div>
            </details>
          </article>

          <article id="security">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Security</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  We follow industry-standard practices to protect data (HTTPS, access controls). However, no online service can be 100% secure.
                  If you suspect a data breach involving your information, contact us immediately (details below).
                </p>
              </div>
            </details>
          </article>

          <article id="retention">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Data retention</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  We retain personal data only for as long as necessary to provide our services, comply with legal obligations, and resolve disputes.
                  When data is no longer required, we securely delete or anonymize it.
                </p>
              </div>
            </details>
          </article>

          <article id="rights">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Your rights</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  Depending on your jurisdiction, you may have the right to access, correct, delete, or export your personal data.
                  You can also object to processing or request restriction. To exercise these rights, contact us using the details below.
                </p>
              </div>
            </details>
          </article>

          <article id="children">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Children</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  Our website is not intended for children under 13. We do not knowingly collect personal data from children. If you believe we have accidentally collected data from a child, contact us and we will take steps to delete it.
                </p>
              </div>
            </details>
          </article>

          <article id="contact">
            <details className="group bg-[rgba(255,255,255,0.01)] p-4 rounded-lg border border-[rgba(255,255,255,0.03)]">
              <summary className="cursor-pointer text-lg font-semibold text-white">Contact</summary>
              <div className="mt-3 text-sm text-gray-300 leading-relaxed">
                <p>
                  For questions about this policy or to exercise your rights, email us at{" "}
                  <a href="mailto:sellestialdevs@gmail.com" className="text-sky-300 hover:underline">sellestialdevs@gmail.com</a>{" "}
                  or use our <a href="/#contact" className="text-sky-300 hover:underline">contact form</a>.
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Last updated: {new Date().toLocaleDateString()}
                </p>
              </div>
            </details>
          </article>
        </section>

        <div className="mt-8 text-center">
          <a href="/" className="inline-block text-sm text-gray-300 hover:text-white underline">Back to home</a>
        </div>
      </div>
    </main>
  );
}
