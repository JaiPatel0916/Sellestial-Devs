import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const BASE_SPRING = {
  type: "spring",
  stiffness: 190,
  damping: 26,
  mass: 1.05,
};

const TAP_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 22,
  mass: 1,
};

const SWIPE_CONFIDENCE_THRESHOLD = 10000;
const WHEEL_LOCK_MS = 360;
const COMPACT_QUERY = "(max-width: 640px)";

function wrapIndex(length, value) {
  if (length <= 0) {
    return 0;
  }
  return ((((value % length) + length) % length) + 0) % length;
}

function clampIndex(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getSwipePower(offset, velocity) {
  return Math.abs(offset) * velocity;
}

function getVisibleSlots({ active, count, isCompact, loop }) {
  if (count <= 0) {
    return [];
  }

  const sideCount = isCompact ? 1 : 2;
  const candidates = [0];
  for (let distance = 1; distance <= sideCount; distance += 1) {
    candidates.push(-distance, distance);
  }

  const seen = new Set();
  const slots = [];

  for (const offset of candidates) {
    const absolute = active + offset;
    if (!loop && (absolute < 0 || absolute >= count)) {
      continue;
    }

    const index = loop ? wrapIndex(count, absolute) : absolute;
    if (seen.has(index)) {
      continue;
    }

    seen.add(index);
    slots.push({ offset, index });
  }

  return slots.sort((a, b) => a.offset - b.offset);
}

function DefaultCard({ item }) {
  return (
    <div className="surface-card h-full overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/9]">
        <img
          src={item.image}
          alt={`${item.title} preview`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-white sm:text-xl">{item.title}</h3>
        {item.description ? <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p> : null}
      </div>
    </div>
  );
}

export function FocusRail({
  items,
  initialIndex = 0,
  loop = true,
  autoPlay = false,
  interval = 4200,
  className,
  renderCard,
}) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(initialIndex);
  const [isHovering, setIsHovering] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const lastWheelTime = useRef(0);

  const count = items.length;
  const activeIndex = count > 0 ? wrapIndex(count, active) : 0;

  const canGoPrev = loop || activeIndex > 0;
  const canGoNext = loop || activeIndex < count - 1;

  useEffect(() => {
    if (count <= 0) {
      return;
    }
    setActive((current) => wrapIndex(count, current));
  }, [count]);

  useEffect(() => {
    setActive(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia(COMPACT_QUERY);
    const handleQueryChange = (event) => {
      setIsCompact(event.matches);
    };

    setIsCompact(mediaQuery.matches);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleQueryChange);
    } else {
      mediaQuery.addListener(handleQueryChange);
    }

    return () => {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleQueryChange);
      } else {
        mediaQuery.removeListener(handleQueryChange);
      }
    };
  }, []);

  const moveTo = useCallback(
    (nextValue) => {
      if (count <= 0) {
        return;
      }

      setActive(() => {
        if (loop) {
          return wrapIndex(count, nextValue);
        }
        return clampIndex(nextValue, 0, count - 1);
      });
    },
    [count, loop]
  );

  const shiftBy = useCallback(
    (delta) => {
      if (count < 2) {
        return;
      }

      setActive((current) => {
        const nextValue = current + delta;
        if (loop) {
          return wrapIndex(count, nextValue);
        }
        return clampIndex(nextValue, 0, count - 1);
      });
    },
    [count, loop]
  );

  const handlePrev = useCallback(() => {
    if (!canGoPrev) {
      return;
    }
    shiftBy(-1);
  }, [canGoPrev, shiftBy]);

  const handleNext = useCallback(() => {
    if (!canGoNext) {
      return;
    }
    shiftBy(1);
  }, [canGoNext, shiftBy]);

  const onKeyDown = useCallback(
    (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      }
    },
    [handleNext, handlePrev]
  );

  const onWheel = useCallback(
    (event) => {
      if (count < 2) {
        return;
      }

      const isHorizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!isHorizontal && !event.shiftKey) {
        return;
      }

      const now = Date.now();
      if (now - lastWheelTime.current < WHEEL_LOCK_MS) {
        return;
      }

      const delta = isHorizontal ? event.deltaX : event.deltaY;
      if (Math.abs(delta) <= 18) {
        return;
      }

      if (delta > 0) {
        handleNext();
      } else {
        handlePrev();
      }

      lastWheelTime.current = now;
    },
    [count, handleNext, handlePrev]
  );

  const onDragEnd = useCallback(
    (_event, info) => {
      if (count < 2) {
        return;
      }

      const swipe = getSwipePower(info.offset.x, info.velocity.x);
      if (swipe < -SWIPE_CONFIDENCE_THRESHOLD) {
        handleNext();
      } else if (swipe > SWIPE_CONFIDENCE_THRESHOLD) {
        handlePrev();
      }
    },
    [count, handleNext, handlePrev]
  );

  useEffect(() => {
    if (!autoPlay || isHovering || count < 2) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      shiftBy(1);
    }, interval);

    return () => window.clearInterval(timer);
  }, [autoPlay, count, interval, isHovering, shiftBy]);

  const visibleSlots = useMemo(
    () =>
      getVisibleSlots({
        active,
        count,
        isCompact,
        loop,
      }),
    [active, count, isCompact, loop]
  );

  if (count === 0) {
    return null;
  }

  const xStep = isCompact ? 250 : 430;
  const zStep = isCompact ? 100 : 170;
  const rotateStep = isCompact ? -12 : -18;

  return (
    <div
      className={cn("relative mx-auto w-full max-w-6xl select-none", className)}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div
        className="relative overflow-hidden rounded-2xl py-3 outline-none"
        tabIndex={0}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        role="region"
        aria-roledescription="carousel"
        aria-label="Project showcase"
      >
        <motion.div
          className="relative mx-auto flex h-[520px] w-full items-center justify-center overflow-visible [perspective:1400px] sm:h-[580px]"
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={onDragEnd}
        >
          {visibleSlots.map(({ offset, index }) => {
            const item = items[index];
            const isCenter = offset === 0;
            const distance = Math.abs(offset);
            const blur = reduceMotion ? 0 : distance * 2.4;
            const sideScale = isCompact ? 0.9 : 0.86;
            const brightness = isCenter ? 1 : 0.76;

            return (
              <motion.div
                key={item.id ?? index}
                className={cn(
                  "absolute w-[min(92vw,420px)] sm:w-[420px] lg:w-[460px] transition-[filter,box-shadow] duration-500 will-change-transform",
                  isCenter ? "z-20 shadow-[0_20px_44px_rgba(34,211,238,0.2)]" : "z-10"
                )}
                initial={false}
                animate={{
                  x: offset * xStep,
                  z: -distance * zStep,
                  rotateY: reduceMotion ? 0 : offset * rotateStep,
                  scale: isCenter ? 1 : sideScale,
                  opacity: isCenter ? 1 : Math.max(0.24, 1 - distance * 0.46),
                }}
                transition={(value) => (value === "scale" ? TAP_SPRING : BASE_SPRING)}
                style={{
                  transformStyle: "preserve-3d",
                  filter: `blur(${blur}px) brightness(${brightness})`,
                }}
                onClick={() => {
                  if (offset !== 0) {
                    moveTo(active + offset);
                  }
                }}
                aria-hidden={!isCenter}
              >
                {typeof renderCard === "function" ? (
                  renderCard(item, {
                    isCenter,
                    activeIndex,
                    index,
                    reduceMotion,
                  })
                ) : (
                  <DefaultCard item={item} />
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {count > 1 ? (
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-30 flex items-center justify-between px-1 sm:px-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!canGoPrev}
              aria-label="Previous project"
              className={cn(
                "pointer-events-auto rounded-full border border-white/20 bg-slate-900/85 p-3 text-slate-200 backdrop-blur transition",
                "hover:border-white/35 hover:bg-slate-800/90 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70",
                !canGoPrev && "cursor-not-allowed opacity-45 hover:border-white/20 hover:bg-slate-900/85"
              )}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!canGoNext}
              aria-label="Next project"
              className={cn(
                "pointer-events-auto rounded-full border border-white/20 bg-slate-900/85 p-3 text-slate-200 backdrop-blur transition",
                "hover:border-white/35 hover:bg-slate-800/90 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70",
                !canGoNext && "cursor-not-allowed opacity-45 hover:border-white/20 hover:bg-slate-900/85"
              )}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : null}
      </div>

      {count > 1 ? (
        <p className="mt-4 text-center text-xs font-mono tracking-[0.1em] text-slate-400">
          {activeIndex + 1} / {count}
        </p>
      ) : null}
    </div>
  );
}
