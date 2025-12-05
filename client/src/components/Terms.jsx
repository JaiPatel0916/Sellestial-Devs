// src/pages/Terms.jsx
import React from "react";

export default function Terms() {
  return (
    <section
      className="min-h-screen py-20 px-6 md:px-12 lg:px-24 text-white"
      style={{
        background:
          "linear-gradient(180deg,#05060A 0%, #0B1220 100%)",
      }}
    >
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-6 text-white">
          Terms & Conditions — Sellestial Devs
        </h1>

        <p className="text-gray-300 mb-8">
          These Terms & Conditions govern your use of the Sellestial Devs
          website and all services provided by us. By accessing or using our
          website, you agree to these terms. If you do not agree, please do not
          use our website or services.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          1. About Sellestial Devs
        </h2>
        <p className="text-gray-300 mb-4">
          Sellestial Devs is a digital agency offering website development,
          design, UI/UX, SEO setup, hosting guidance, maintenance, and related
          digital services. All work is carried out on a project-based or
          service-based agreement between Sellestial Devs and the client.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          2. Use of Website
        </h2>
        <p className="text-gray-300 mb-4">
          You agree not to misuse, copy, reproduce, or redistribute any content,
          code, design, visuals, or assets from the Sellestial Devs website
          without written permission.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          3. Project Process & Delivery
        </h2>
        <p className="text-gray-300 mb-4">
          All project timelines, deliverables, and milestones will be mutually
          discussed and confirmed. Delivery times may vary depending on project
          complexity, revisions, and client response time.
        </p>
        <ul className="list-disc ml-6 text-gray-300 mb-4">
          <li>Revisions are limited to the agreed number.</li>
          <li>Additional requirements may lead to additional charges.</li>
          <li>Final files are delivered after the full payment is completed.</li>
        </ul>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          4. Pricing & Payments
        </h2>
        <p className="text-gray-300 mb-4">
          Prices shown on the website are base estimates. Final project pricing
          depends on detailed requirements, features, and scope.
        </p>
        <ul className="list-disc ml-6 text-gray-300 mb-4">
          <li>Payments must be completed according to agreed milestones.</li>
          <li>No project work starts until minimum advance is paid.</li>
          <li>Delayed payments may pause or postpone project delivery.</li>
        </ul>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          5. SEO Disclaimer
        </h2>
        <p className="text-gray-300 mb-4">
          Sellestial Devs provides SEO setup and optimization services based on
          industry best practices. However:
        </p>
        <ul className="list-disc ml-6 text-gray-300 mb-4">
          <li>We do not guarantee #1 ranking on Google.</li>
          <li>SEO results vary based on competition, content, and algorithms.</li>
          <li>SEO requires ongoing effort beyond initial optimization.</li>
        </ul>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          6. Intellectual Property Rights
        </h2>
        <p className="text-gray-300 mb-4">
          All custom code, design, assets, graphics, and website content created
          by Sellestial Devs remain our intellectual property until the project
          is fully paid for. After final payment:
        </p>
        <ul className="list-disc ml-6 text-gray-300 mb-4">
          <li>Ownership transfers to the client.</li>
          <li>Sellestial Devs may still showcase the project in its portfolio.</li>
        </ul>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          7. Cancellation & Refund Policy
        </h2>
        <p className="text-gray-300 mb-4">
          Refunds are only applicable if the project has not begun. Once work
          starts, planning, design, or development time cannot be refunded.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          8. Limitation of Liability
        </h2>
        <p className="text-gray-300 mb-4">
          Sellestial Devs is not responsible for any direct, indirect,
          incidental, or consequential damages arising from the use of our
          services or website. We do not guarantee uninterrupted or error-free
          website performance after delivery unless a maintenance agreement is
          ongoing.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          9. Third-Party Integrations
        </h2>
        <p className="text-gray-300 mb-4">
          We may integrate third-party APIs, services, hosting tools, or
          platforms. We are not responsible for outages, data loss, changes,
          pricing, or performance of any third-party services.
        </p>

        {/* SECTION */}
        <h2 className="text-xl md:text-2xl font-semibold text-white mt-8 mb-3">
          10. Contact Information
        </h2>
        <p className="text-gray-300 mb-4">
          For any questions related to these Terms, please contact us at:
        </p>
        <p className="text-gray-200 font-semibold mb-12">
          📧 Email: sellestialdevs@gmail.com
        </p>

        <p className="text-sm text-gray-400 mt-8">
          Last updated on: {new Date().toLocaleDateString()}
        </p>
      </div>
    </section>
  );
}
