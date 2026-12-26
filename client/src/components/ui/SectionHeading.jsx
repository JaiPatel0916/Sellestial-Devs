import Reveal from "@/components/motion/Reveal";

export default function SectionHeading({ eyebrow, title, description, action, className = "" }) {
  return (
    <Reveal className={`mb-12 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end ${className}`}>
      <div>
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h2 className="heading-lg max-w-2xl">{title}</h2>
      </div>
      {description || action ? (
        <div className="lg:justify-self-end">
          {description ? <p className="lead max-w-md">{description}</p> : null}
          {action ? <div className="mt-5">{action}</div> : null}
        </div>
      ) : null}
    </Reveal>
  );
}
