import CtaBand from "@/components/sections/CtaBand";
import PageHeader from "@/components/sections/PageHeader";
import ProjectFeature from "@/components/sections/ProjectFeature";
import { PROJECTS } from "@/data/content";

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Products that are live and in use."
        description="Each project starts from a specific job: winning enquiries, booking appointments or running an institution's schedule."
      />
      <div className="section">
        <h2 className="sr-only">Projects</h2>
        <div className="container-site space-y-28">
          {PROJECTS.map((project, index) => (
            <ProjectFeature key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
