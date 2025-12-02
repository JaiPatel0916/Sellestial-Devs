// src/components/ContactModal.jsx
import React, { useEffect, useRef, useState } from "react";
import { useContactModal } from "../context/ContactModalContext";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrbnkgkz";

export default function ContactModal() {
  const { open, payload, closeContactModal } = useContactModal();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // null | "success" | "error"
  const dialogRef = useRef(null);

  // When modal opens populate fields (prefill email & plan in message)
  useEffect(() => {
    if (!open) return;
    const savedEmail = localStorage.getItem("sellestials_email") || "";
    setName("");
    setEmail(payload?.prefillEmail || savedEmail || "");
    // prefill message with plan & price
    const planPart = payload?.planTitle ? `I am interested in: ${payload.planTitle}` : "";
    const pricePart = payload?.price ? ` (Price: ${payload.price})` : "";
    setMessage(`${planPart}${pricePart}\n\nTell me more / please contact me.`);
    setStatus(null);

    // trap focus inside modal for accessibility (simple)
    setTimeout(() => {
      dialogRef.current?.querySelector("input, textarea, button")?.focus();
    }, 50);
  }, [open, payload]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeContactModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeContactModal]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    // basic validation
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setStatus({ type: "error", message: "Please enter a valid email." });
      return;
    }
    if (!message || message.trim().length < 6) {
      setStatus({ type: "error", message: "Please enter a short message." });
      return;
    }

    setSubmitting(true);

    try {
      // Formspree accepts JSON - send minimal payload
      const payloadBody = {
        name: name || "",
        email,
        message,
        plan: payload?.planTitle || "",
        price: payload?.price || "",
        source: window.location.href,
      };

      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payloadBody),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ type: "success", message: "Thanks! We'll contact you shortly." });
        localStorage.setItem("sellestials_email", email);
        setName("");
        // keep email so user sees it, clear message maybe
        // setMessage("");
      } else {
        // Formspree returns errors in json.error or json.errors
        const msg = json?.error || (json?.errors && json.errors.map((r) => r.message).join(", ")) || "Submission failed";
        setStatus({ type: "error", message: String(msg) });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Network error. Please try again later." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact Sellestial DEVs"
      className="fixed inset-0 z-[2000] flex items-center justify-center px-6"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={closeContactModal}
        aria-hidden
      />

      <div
        ref={dialogRef}
        className="relative z-10 max-w-2xl w-full rounded-2xl p-6 md:p-8 bg-[linear-gradient(180deg,#06060a,rgba(12,13,25,0.9))] border border-[rgba(255,255,255,0.03)] shadow-xl transform-gpu transition-all duration-300"
        style={{ boxShadow: "0 20px 80px rgba(2,8,23,0.7)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg md:text-xl font-extrabold text-white">Get in touch</h3>
            <p className="text-sm text-gray-300 mt-1">Quick consultation — we'll reply within one business day.</p>
          </div>
          <button
            onClick={closeContactModal}
            aria-label="Close contact form"
            className="text-gray-300 hover:text-white md:text-4xl text-2xl transition cursor-target"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3">
          <input
            name="name"
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg px-4 py-3 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)] text-white focus:ring-2 focus:ring-[#7C3BFF]/30 outline-none cursor-target"
            autoComplete="name"
          />

          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg px-4 py-3 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)] text-white focus:ring-2 focus:ring-[#7C3BFF]/30 outline-none cursor-target"
            autoComplete="email"
            required
          />

          <textarea
            name="message"
            rows={5}
            placeholder="Tell us about your project..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg px-4 py-3 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)] text-white focus:ring-2 focus:ring-[#7C3BFF]/30 outline-none resize-none cursor-target"
            required
          />

          <div className="flex items-center justify-between gap-4 mt-1">
            <div className="text-sm text-gray-300">
              {payload?.planTitle ? (
                <>
                  Plan: <span className="font-semibold text-white">{payload.planTitle}</span>
                  {payload.price ? <span className="text-gray-400 ml-2">· {payload.price}</span> : null}
                </>
              ) : (
                <span>We will get back to discuss your needs.</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-target items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#7C3BFF] to-[#ff6bcb] text-white font-semibold shadow hover:translate-y-0.5 transition-transform disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Send Message"}
              </button>
            </div>
          </div>

          {status && status.type === "error" && (
            <div role="status" className="mt-2 text-sm text-red-400">{status.message}</div>
          )}
          {status && status.type === "success" && (
            <div role="status" className="mt-2 text-sm text-green-300">{status.message}</div>
          )}
        </form>
      </div>
    </div>
  );
}
