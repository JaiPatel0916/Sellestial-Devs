import { Link } from "react-router-dom";

import Reveal from "@/components/motion/Reveal";
import CtaBand from "@/components/sections/CtaBand";
import PageHeader from "@/components/sections/PageHeader";
import PricingPlans from "@/components/sections/PricingPlans";

const NOTES = [
  { title: "Always included", body: "Responsive layouts, performance checks and search-friendly implementation." },
  { title: "Quoted separately", body: "Domains, hosting, paid licences and third-party service fees, unless your proposal says otherwise." },
  { title: "Before work starts", body: "Scope, timeline, price and payment milestones are confirmed in writing." },
];

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Plans with a defined scope and an upgrade path."
        description="Choose a starting point. If your project does not fit one, we will scope it with you."
      />
      <div className="section">
        <div className="container-site">
          <h2 className="sr-only">Plans</h2>
          <PricingPlans />
          <ul className="mt-16 grid gap-8 border-t pt-10 md:grid-cols-3">
            {NOTES.map((note, index) => (
              <Reveal as="li" key={note.title} delay={index * 0.07}>
                <h3 className="font-semibold">{note.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{note.body}</p>
              </Reveal>
            ))}
          </ul>
          <p className="mt-10 text-sm text-muted">
            See our{" "}
            <Link to="/terms" className="link">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/refunds" className="link">
              Refunds &amp; Cancellation Policy
            </Link>
            .
          </p>
        </div>
      </div>
      <CtaBand />
    </>
  );
}
