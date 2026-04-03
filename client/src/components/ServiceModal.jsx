import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function ServiceModal({ open, onClose, service }) {
  const dialogRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    const rafId = window.requestAnimationFrame(() => dialogRef.current?.focus());

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !service) {
    return null;
  }

  const Icon = service.Icon;
  const titleId = `service-modal-title-${service.id}`;
  const descriptionId = `service-modal-description-${service.id}`;
  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.22, ease: "easeOut" },
      };

  return createPortal(
    <div
      className="fixed inset-0 z-[2200] flex items-end justify-center p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" aria-hidden />
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        className="surface-card relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto p-5 text-white outline-none overscroll-contain sm:p-6 md:p-8"
        {...motionProps}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"
          aria-label="Close service details"
        >
          Close
        </button>

        <div className="flex items-start gap-4 pr-10">
          <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border ${service.badgeClassName}`}>
            {Icon ? <Icon className="h-7 w-7" aria-hidden /> : null}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200">Service overview</p>
            <h2 id={titleId} className="mt-2 text-2xl font-bold">
              {service.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300">{service.subtitle}</p>
          </div>
        </div>

        <p id={descriptionId} className="mt-5 text-sm leading-7 text-slate-200">
          {service.longDescription}
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Included in scope</p>
          <ul className="mt-4 grid gap-3 text-sm text-slate-200 sm:grid-cols-2">
            {service.bullets.map((item) => (
              <li key={item} className="flex gap-2 rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <span aria-hidden className="text-cyan-200">
                  +
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              onClose();
              const contact = document.querySelector("#contact");
              if (contact && window.__lenisScrollTo) {
                window.__lenisScrollTo(contact, { duration: 0.85 });
              } else {
                contact?.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="inline-flex w-full justify-center rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 sm:w-auto"
          >
            Contact Us
          </a>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Click outside or press Esc to close</p>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
