import { Link } from "react-router-dom";

import { SITE } from "@/config/site";
import LegalLayout from "./LegalLayout";

const SECTIONS = [
  {
    id: "acceptance",
    title: "Acceptance and precedence",
    body: (
      <p>
        These terms apply when you use this website or engage {SITE.name} for services. Where a signed proposal, statement
        of work or contract differs from these terms, that document takes precedence.
      </p>
    ),
  },
  {
    id: "website-use",
    title: "Use of this website",
    body: (
      <>
        <p>You may use this website for lawful purposes. You agree not to:</p>
        <ul>
          <li>attempt to gain unauthorised access to the website, its data or its systems;</li>
          <li>disrupt it, overload it or send automated or unsolicited submissions;</li>
          <li>copy its content or design for commercial use without written permission.</li>
        </ul>
        <p>Website content is general information and is not a binding offer.</p>
      </>
    ),
  },
  {
    id: "scope",
    title: "Proposals and scope",
    body: (
      <p>
        Project scope, deliverables, timeline and fees are confirmed in writing before work begins. Changes requested after
        approval may change the timeline and cost, and will be agreed with you before we carry them out.
      </p>
    ),
  },
  {
    id: "payments",
    title: "Fees and payments",
    body: (
      <p>
        Work starts after the agreed advance payment. Remaining payments follow the milestones in your proposal or
        contract. Applicable taxes are charged as required by law. We may pause work while an invoice is overdue.
      </p>
    ),
  },
  {
    id: "responsibilities",
    title: "Your responsibilities",
    body: (
      <p>
        Please provide content, access, feedback and approvals on time. You confirm that you have the right to use any
        material you give us. Delays in receiving these may move delivery dates.
      </p>
    ),
  },
  {
    id: "ownership",
    title: "Ownership and intellectual property",
    body: (
      <>
        <p>
          Ownership of the final deliverables transfers to you once full payment is received. Our pre-existing tools and
          know-how remain ours, licensed to you as part of the deliverables. Third-party and open-source components remain
          under their own licences.
        </p>
        <p>We may show completed work in our portfolio unless a separate non-disclosure agreement says otherwise.</p>
      </>
    ),
  },
  {
    id: "confidentiality",
    title: "Confidentiality",
    body: (
      <p>
        Each party will keep the other’s non-public business and technical information confidential and use it only for the
        project, unless disclosure is required by law.
      </p>
    ),
  },
  {
    id: "seo",
    title: "Search and marketing results",
    body: (
      <p>
        Search engine optimisation and marketing services follow recognised practice. Specific rankings, traffic, leads or
        revenue cannot be guaranteed, because they depend on algorithms, competition and market conditions.
      </p>
    ),
  },
  {
    id: "support",
    title: "Support and third-party services",
    body: (
      <p>
        Support after launch depends on the plan you select. Hosting, domains, payment gateways and other third-party
        services are governed by their providers’ terms, and we are not responsible for their outages or changes.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    body: (
      <p>
        To the extent permitted by law, we are not liable for indirect or consequential losses, including loss of profit or
        data. Our total liability arising from a project is limited to the fees you paid for that project. Nothing in these
        terms limits liability that cannot be limited by law.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Termination",
    body: (
      <p>
        Either party may end an engagement as set out in the agreed contract terms. Work completed and costs incurred up to
        the termination date remain payable. See our <Link to="/refunds">Refunds &amp; Cancellation Policy</Link>.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and disputes",
    body: (
      <p>
        These terms are governed by the laws of India. Both parties will first try to resolve a dispute in good faith. If
        that fails, the courts with jurisdiction over our registered place of business will have jurisdiction.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. The version published when a proposal is accepted applies to that project. How we handle
        personal data is described in our <Link to="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalLayout
      title="Terms of Service"
      intro="These terms set out how we work together and what each of us can expect."
      sections={SECTIONS}
    />
  );
}
