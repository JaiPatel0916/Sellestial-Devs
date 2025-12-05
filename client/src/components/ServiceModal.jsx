// src/components/ServiceModal.jsx
import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom";

export default function ServiceModal({ open, onClose, service }) {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const lastActiveElRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    // Save last focused element so we can restore focus on close
    lastActiveElRef.current = document.activeElement;

    // Lock body scroll (works even with Lenis)
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the dialog for screen readers/keyboard users
    setTimeout(() => {
      dialogRef.current?.focus();
    }, 0);

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      // trap focus with Tab (basic)
      if (e.key === "Tab") {
        const focusables = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      // restore focus
      try {
        lastActiveElRef.current?.focus?.();
      } catch (e) {}
    };
  }, [open, onClose]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100000] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      onMouseDown={(e) => {
        // close when clicked outside dialog (overlay)
        if (e.target === overlayRef.current) onClose();
      }}
    >
      {/* overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" aria-hidden="true" />

      {/* dialog */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-3xl bg-[#07101a] rounded-2xl p-6 shadow-2xl text-white z-10 focus:outline-none"
        role="document"
        aria-labelledby="svc-modal-title"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 md:text-3xl text-gray-300 hover:text-white"
          aria-label="Close dialog"
        >
          ✕
        </button>

        <header className="mb-4">
          <h2 id="svc-modal-title" className="text-2xl font-bold">
            {service?.title}
          </h2>
          {service?.subtitle && <p className="text-sm text-gray-300 mt-1">{service.subtitle}</p>}
        </header>

        <section className="prose prose-invert max-w-none text-gray-200">
          <p>{service?.longDescription ?? "More details about this service will appear here."}</p>

          {service?.bullets && (
            <ul className="mt-4 list-disc pl-5 space-y-2">
              {service.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-6 flex justify-end gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              // use lenis scroll if available
              const contact = document.querySelector("#contact");
              if (contact && window.__lenisScrollTo) window.__lenisScrollTo(contact, { duration: 0.9 });
              else contact?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-4 py-2 cursor-target rounded-md bg-gradient-to-r from-[#0B3D91] to-[#7C3BFF] text-white font-medium"
          >
            Contact Us
          </a>
        </footer>
      </div>
    </div>,
    document.body
  );
}
