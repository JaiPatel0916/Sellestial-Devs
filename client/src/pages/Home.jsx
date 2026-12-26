import { Link, Navigate, useLocation } from "react-router-dom";

import CtaBand from "@/components/sections/CtaBand";
import Faq from "@/components/sections/Faq";
import Hero from "@/components/sections/Hero";
import PricingPlans from "@/components/sections/PricingPlans";
import ProcessStack from "@/components/sections/ProcessStack";
import ProjectFeature from "@/components/sections/ProjectFeature";
import ServicesOverview from "@/components/sections/ServicesOverview";
import StackBand from "@/components/sections/StackBand";
import SectionHeading from "@/components/ui/SectionHeading";
import { PROJECTS } from "@/data/content";

// The site used to be a single page; old anchor links now open the matching page.
const LEGACY_ANCHORS = {
  "#about": "/about",
  "#portfolio": "/work",
  "#services": "/services",
  "#pricing": "/pricing",
  "#contact": "/contact",
};

export default function Home() {
  const { hash } = useLocation();

  if (LEGACY_ANCHORS[hash]) {
    return <Navigate to={LEGACY_ANCHORS[hash]} replace />;
  }

  return (
    <>
      <Hero />
      <StackBand />
      <ServicesOverview />

      <section className="section border-t" aria-label="Selected work">
        <div className="container-site">
          <SectionHeading
            eyebrow="Selected work"
            title="Live products, built around what each business needs."
            description="A lead-generation site, a clinic website and a management platform for schools and colleges."
            action={
              <Link to="/work" className="btn btn-secondary">
                View all work
              </Link>
            }
          />
          <div className="space-y-24">
            {PROJECTS.map((project, index) => (
              <ProjectFeature key={project.id} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>

      <ProcessStack />

      <section className="section border-t" aria-label="Pricing">
        <div className="container-site">
          <SectionHeading
            eyebrow="Pricing"
            title="Clear starting points, with room to grow."
            description="Scope is agreed in writing before work starts. Every plan includes performance checks and search-friendly implementation."
          />
          <PricingPlans />
        </div>
      </section>

      <Faq />
      <CtaBand />
    </>
  );
}
