import Parallax from "@/components/motion/Parallax";
import { STACK } from "@/data/content";

function Row({ items, speed, outlined }) {
  return (
    <Parallax axis="x" speed={speed}>
      <p
        className={`flex w-max gap-10 whitespace-nowrap text-4xl font-bold tracking-tight sm:text-6xl ${
          outlined ? "text-transparent [-webkit-text-stroke:1px_rgb(var(--ink)/0.3)]" : "text-ink/90"
        }`}
      >
        {[...items, ...items].map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-10">
            {item}
            <span className="h-2 w-2 rounded-full bg-signal" />
          </span>
        ))}
      </p>
    </Parallax>
  );
}

export default function StackBand() {
  return (
    <section aria-label="Technologies we work with" className="overflow-hidden border-y bg-surface py-10">
      <p className="sr-only">{STACK.join(", ")}</p>
      <div className="flex flex-col items-center gap-4" aria-hidden>
        <Row items={STACK} speed={0.9} />
        <Row items={[...STACK].reverse()} speed={-0.9} outlined />
      </div>
    </section>
  );
}
