import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

import { useTheme } from "@/context/ThemeContext";
import { LAYERS } from "./layers";
import StackFallback from "./StackFallback";

const LayerScene = lazy(() => import("./LayerScene"));
const CYCLE_MS = 2600;

export default function LayerStack() {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [load3d, setLoad3d] = useState(false);
  const onUnavailable = useCallback(() => setLoad3d(false), []);

  // The 3D library waits until the page is idle, and is skipped on data-saver connections.
  useEffect(() => {
    if (navigator.connection?.saveData) {
      return undefined;
    }
    const timer = window.setTimeout(() => setLoad3d(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) {
      return undefined;
    }
    const timer = window.setTimeout(() => setActiveIndex((index) => (index + 1) % LAYERS.length), CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, paused, reduceMotion]);

  const select = (index) => {
    setPaused(true);
    setActiveIndex(index);
  };

  return (
    <figure className="card overflow-hidden" onPointerLeave={() => setPaused(false)}>
      <div className="blueprint relative h-[320px] sm:h-[420px]">
        {load3d ? (
          <Suspense fallback={<StackFallback activeIndex={activeIndex} />}>
            <LayerScene activeIndex={activeIndex} theme={theme} onUnavailable={onUnavailable} />
          </Suspense>
        ) : (
          <StackFallback activeIndex={activeIndex} />
        )}
      </div>

      <ol className="grid grid-cols-5 border-t">
        {LAYERS.map((layer, index) => (
          <li key={layer.id} className="border-l first:border-l-0">
            <button
              type="button"
              aria-pressed={index === activeIndex}
              onClick={() => select(index)}
              onPointerEnter={(event) => event.pointerType === "mouse" && select(index)}
              onFocus={() => select(index)}
              onBlur={() => setPaused(false)}
              className={`h-full w-full border-t-2 px-1 py-3 text-center transition-colors ${
                index === activeIndex ? "border-t-accent bg-surface-2 text-ink" : "border-t-transparent text-muted hover:text-ink"
              }`}
            >
              <span className="block font-mono text-[10px]">0{index + 1}</span>
              <span className="mt-1 block truncate text-[11px] font-semibold sm:text-xs">
                {layer.id === "infrastructure" ? <abbr title="Infrastructure" className="no-underline sm:hidden">Infra</abbr> : null}
                <span className={layer.id === "infrastructure" ? "hidden sm:inline" : ""}>{layer.name}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <figcaption className="flex items-baseline justify-between gap-3 border-t px-4 py-3 text-xs text-muted">
        <span className="font-mono">Fig. 1: the layers we build</span>
        <span className="text-right" aria-live={paused ? "polite" : "off"}>{LAYERS[activeIndex].detail}</span>
      </figcaption>
    </figure>
  );
}
