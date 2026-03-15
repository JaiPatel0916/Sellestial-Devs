import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function ServiceModal({ open, onClose, service }) {
  const dialogRef = useRef(null);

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

  return createPortal(
    <div
      className="fixed inset-0 z-[2200] flex items-end justify-center p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" aria-hidden />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="surface-card relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto p-5 text-white outline-none overscroll-contain sm:p-6 md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"
          aria-label="Close service details"
        >
          Close
        </button>

        <h2 id="service-modal-title" className="text-2xl font-bold">
          {service.title}
        </h2>
        <p className="mt-2 text-sm text-slate-300">{service.subtitle}</p>

        <p className="mt-5 text-sm leading-7 text-slate-200">{service.longDescription}</p>

        <ul className="mt-5 space-y-2 text-sm text-slate-200">
          {service.bullets.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden>+</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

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
          className="mt-6 inline-flex w-full justify-center rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 sm:w-auto"
        >
          Contact Us
        </a>
      </div>
    </div>,
    document.body
  );
}
