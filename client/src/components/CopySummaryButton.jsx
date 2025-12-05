// src/components/CopySummaryButton.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { ClipboardDocumentIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/solid"; // optional icons, replace if not installed

export default function CopySummaryButton({ summaryText, className = "" }) {
  const [isCopied, setIsCopied] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const hideTimerRef = useRef(null);
  const liveRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const fallbackCopy = (text) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  };

  const showToast = (message, duration = 4200) => {
    setToastMessage(message);
    setToastVisible(true);
    // announce to SR
    if (liveRef.current) liveRef.current.textContent = message;
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, duration);
  };

  const handleCopy = useCallback(async () => {
    if (!summaryText) {
      showToast("Nothing to copy.");
      return;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const ok = fallbackCopy(summaryText);
        if (!ok) throw new Error("clipboard copy failed");
      }

      setIsCopied(true);
      showToast("Summary copied to clipboard");
    } catch (err) {
      showToast("Copy failed — try selecting and copying manually");
      setIsCopied(false);
    }
  }, [summaryText]);

  // best-effort undo: try to clear clipboard (may be blocked by browser). Inform user.
  const handleUndo = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText("");
        showToast("Clipboard cleared (best-effort).");
      } else {
        // fallback: nothing safe to do
        showToast("Unable to clear clipboard in this browser.");
      }
      setIsCopied(false);
    } catch (e) {
      showToast("Unable to clear clipboard — permission denied.");
    }
  }, []);

  const handleCloseToast = () => {
    setToastVisible(false);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  };

  return (
    <>
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-gradient-to-r from-[#0B3D91] to-[#1E90FF] text-white font-semibold shadow-md hover:-translate-y-0.5 transition-transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[rgba(11,61,145,0.14)]"
          aria-pressed={isCopied}
        >
          {/* optional icons: swap if heroicons not available */}
          <span className="inline-block w-4 h-4">
            <ClipboardDocumentIcon className="w-4 h-4" />
          </span>
          <span className="text-sm">{isCopied ? "Copied" : "Copy summary"}</span>
        </button>
      </div>

      {/* accessible live region for screen readers */}
      <div ref={liveRef} className="sr-only" aria-live="polite" aria-atomic="true" />

      {/* Toast / Snackbar */}
      <div
        aria-live="polite"
        className={`fixed right-4 bottom-6 z-[99999] transform-gpu transition-all duration-300 ${
          toastVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 pointer-events-none"
        }`}
      >
        <div className="max-w-sm w-full rounded-lg bg-black/80 border border-white/5 backdrop-blur-sm shadow-lg">
          <div className="px-4 py-3 flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {isCopied ? (
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-green-600/20 text-green-300">
                  <CheckIcon className="w-5 h-5" />
                </span>
              ) : (
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/5 text-white/90">
                  <ClipboardDocumentIcon className="w-5 h-5" />
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{toastMessage}</p>
              <p className="text-xs text-gray-300 mt-1">
                You can paste this into emails, proposals, or open the contact modal.
              </p>
            </div>

            <div className="flex items-center gap-2 ml-3">
              <button
                onClick={handleUndo}
                className="text-xs px-3 py-1 rounded-md bg-white/5 hover:bg-white/6 text-white transition"
                aria-label="Undo copy (clear clipboard - best effort)"
              >
                Undo
              </button>

              <button
                onClick={handleCloseToast}
                className="p-1 rounded-md bg-white/4 hover:bg-white/6 text-white"
                aria-label="Close notification"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
