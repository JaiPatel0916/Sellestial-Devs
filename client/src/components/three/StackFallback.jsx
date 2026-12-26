import { LAYERS } from "./layers";

/** Static isometric drawing used while the 3D scene loads and where WebGL is unavailable. */
export default function StackFallback({ activeIndex }) {
  return (
    <svg viewBox="0 0 400 380" className="h-full w-full" aria-hidden="true">
      {LAYERS.map((layer, index) => {
        const reversed = LAYERS.length - 1 - index;
        const y = 40 + reversed * 58;
        const active = reversed === activeIndex;
        return (
          <g key={layer.id} transform={`translate(0 ${y})`}>
            <path d="M200 0 350 62 200 124 50 62Z" className={active ? "fill-accent stroke-accent" : "fill-surface stroke-ink/30"} strokeWidth="1.2" />
            <path d="M50 62v10l150 62 150-62V62l-150 62Z" className={active ? "fill-accent/70 stroke-accent" : "fill-surface-2 stroke-ink/30"} strokeWidth="1.2" />
          </g>
        );
      })}
    </svg>
  );
}
