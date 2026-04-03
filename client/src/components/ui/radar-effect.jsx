"use client";

import { motion } from "framer-motion";
import { twMerge } from "tailwind-merge";

export const Circle = ({ className, idx, ...rest }) => {
  return (
    <motion.div
      {...rest}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: idx * 0.1, duration: 0.2 }}
      className={twMerge(
        "absolute inset-0 left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-700/70",
        className
      )}
    />
  );
};

export const Radar = ({
  className,
  circleCount = 8,
  circleStep = 104,
  sweepWidth = 560,
}) => {
  const circles = new Array(circleCount).fill(1);

  return (
    <div
      className={twMerge(
        "pointer-events-none relative flex h-20 w-20 items-center justify-center rounded-full",
        className
      )}
    >
      <motion.div
        style={{ transformOrigin: "right center", width: `${sweepWidth}px` }}
        animate={{ rotate: [20, 380] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute right-1/2 top-1/2 z-40 flex h-[5px] -translate-y-1/2 items-end justify-center overflow-hidden bg-transparent"
        aria-hidden
      >
        <div className="relative z-40 h-px w-full bg-gradient-to-r from-transparent via-sky-500 to-transparent" />
      </motion.div>

      {circles.map((_, idx) => (
        <Circle
          key={`circle-${idx}`}
          idx={idx}
          style={{
            height: `${(idx + 1) * circleStep}px`,
            width: `${(idx + 1) * circleStep}px`,
            border: `1px solid rgba(71, 85, 105, ${0.85 - (idx + 1) * 0.08})`,
          }}
        />
      ))}

      <div className="absolute h-4 w-4 rounded-full bg-cyan-200" />
    </div>
  );
};

export const IconContainer = ({
  icon,
  text,
  delay,
  active = false,
  onClick,
  className,
  ...rest
}) => {
  const pulseAnimate = active
    ? {
        opacity: [0.32, 0.65, 0.32],
        scale: [0.9, 1.1, 0.9],
      }
    : {
        opacity: 0.14,
        scale: 1,
      };
  const pulseTransition = active
    ? { duration: 2.6, repeat: Infinity, delay: delay ?? 0 }
    : { duration: 0.2 };

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay: delay ?? 0 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      aria-haspopup="dialog"
      className={twMerge(
        "group relative z-50 flex flex-col items-center justify-center space-y-1.5 sm:space-y-3 outline-none",
        className
      )}
      {...rest}
    >
      <motion.div
        animate={pulseAnimate}
        transition={pulseTransition}
        className={twMerge(
          "pointer-events-none absolute top-6 sm:top-7 h-14 w-14 sm:h-20 sm:w-20 -translate-y-1/2 rounded-full border",
          active ? "border-cyan-200/40" : "border-cyan-200/10"
        )}
        aria-hidden
      />

      <div
        className={twMerge(
          "relative flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl border border-slate-700 bg-slate-800/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_32px_rgba(2,8,23,0.35)] transition-all duration-300",
          active
            ? "border-cyan-200/55 bg-slate-800 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_28px_rgba(34,211,238,0.18)]"
            : "text-slate-400 group-hover:border-cyan-200/35 group-hover:text-cyan-100"
        )}
      >
        <div className="absolute inset-[5px] sm:inset-[7px] rounded-[0.7rem] sm:rounded-[1rem] border border-white/5" aria-hidden />
        {icon || (
          <svg className="h-6 w-6 sm:h-8 sm:w-8 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>

      <div className="rounded-md px-2 py-1">
        <div
          className={twMerge(
            "text-center text-[10px] leading-tight sm:text-sm font-bold text-slate-400 transition-colors duration-300 whitespace-nowrap",
            active ? "text-cyan-100" : "group-hover:text-slate-200"
          )}
        >
          {text || "Web Development"}
        </div>
      </div>
    </motion.button>
  );
};
