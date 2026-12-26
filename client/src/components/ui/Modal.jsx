import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { X } from "lucide-react";

import { lockScroll } from "@/utils/scroll";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])';

export default function Modal({ title, description, onClose, children, size = "max-w-2xl" }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const unlock = lockScroll();
    const root = document.getElementById("root");
    root?.setAttribute("inert", "");
    panelRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      unlock();
      root?.removeAttribute("inert");
      previousFocus?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="pointer-events-none absolute inset-0 bg-black/55 backdrop-blur-sm" aria-hidden />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        data-lenis-prevent
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className={`card relative max-h-[90dvh] w-full ${size} overflow-y-auto overscroll-contain p-5 shadow-2xl outline-none sm:p-8`}
      >
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm absolute right-3 top-3 h-9 w-9 !px-0" aria-label="Close dialog">
          <X className="h-4 w-4" aria-hidden />
        </button>
        <h2 id={titleId} className="heading-md pr-10">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="mt-2 text-sm leading-6 text-muted">
            {description}
          </p>
        ) : null}
        {children}
      </motion.div>
    </div>,
    document.body
  );
}
