import { Link } from "react-router-dom";

import { SITE } from "@/config/site";
import LegalLayout from "./LegalLayout";

const SECTIONS = [
  {
    id: "scope",
    title: "What this covers",
    body: (
      <p>
        This policy applies to project and support services provided by {SITE.name}. It should be read with our{" "}
        <Link to="/terms">Terms of Service</Link>. A signed proposal or contract takes precedence where it differs.
      </p>
    ),
  },
  {
    id: "cancel-you",
    title: "Cancelling a project",
    body: (
      <p>
        You may cancel by writing to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Work completed and costs already
        committed up to the date we receive your notice remain payable.
      </p>
    ),
  },
  {
    id: "advances",
    title: "Advance payments and refunds",
    body: (
      <p>
        Refunds of any advance follow your proposal or contract. Where it says nothing, we apply the advance to work
        completed and committed costs and refund any remaining balance.
      </p>
    ),
  },
  {
    id: "non-refundable",
    title: "What is not refundable",
    body: (
      <ul>
        <li>Delivered and approved milestones.</li>
        <li>Domains, hosting, licences and other third-party purchases made for you.</li>
        <li>Advertising spend already paid to a platform.</li>
        <li>Support periods that have already started, unless your plan says otherwise.</li>
      </ul>
    ),
  },
  {
    id: "cancel-us",
    title: "If we cancel",
    body: (
      <p>
        If we cannot continue a project for reasons that are not caused by you, we will hand over the work completed and
        refund any amount paid for work we have not done.
      </p>
    ),
  },
  {
    id: "request",
    title: "How to request a refund",
    body: (
      <p>
        Email your name, project and reason to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We will review it and
        confirm the outcome, amount and timing in writing. Approved refunds are returned by the original payment method
        where possible.
      </p>
    ),
  },
];

export default function Refunds() {
  return (
    <LegalLayout
      title="Refunds & Cancellation"
      intro="How cancellations and refunds work for our services."
      sections={SECTIONS}
    />
  );
}
