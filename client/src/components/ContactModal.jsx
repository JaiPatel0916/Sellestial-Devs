import { useEffect, useRef, useState } from "react";
import { useContactModal } from "../context/ContactModalContext";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrbnkgkz";

export default function ContactModal() {
  const { open, payload, closeContactModal } = useContactModal();
  const dialogRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const savedEmail = localStorage.getItem("sellestials_email") || "";
    const plan = payload?.planTitle ? `Interested in: ${payload.planTitle}.` : "";
    const planPrice = payload?.price ? ` Budget reference: ${payload.price}.` : "";

    setName("");
    setEmail(payload?.prefillEmail || savedEmail);
    setMessage(`${plan}${planPrice} Please share next steps.`.trim());
    setStatus(null);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closeContactModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    setTimeout(() => dialogRef.current?.querySelector("input, textarea, button")?.focus(), 20);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, payload, closeContactModal]);

  if (!open) {
    return null;
  }

  const submit = async (event) => {
    event.preventDefault();
    setStatus(null);

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setStatus({ type: "error", message: "Please add a valid email address." });
      return;
    }

    if (message.trim().length < 8) {
      setStatus({ type: "error", message: "Please provide a short project message." });
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
          plan: payload?.planTitle || "",
          price: payload?.price || "",
          source: window.location.href,
        }),
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = json?.error || "Submission failed. Please try again.";
        setStatus({ type: "error", message: String(msg) });
        return;
      }

      localStorage.setItem("sellestials_email", email);
      setStatus({ type: "success", message: "Message sent. We will contact you shortly." });
      setName("");
    } catch {
      setStatus({ type: "error", message: "Network error. Please retry in a moment." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[2300] flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Sellestial Devs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeContactModal();
        }
      }}
    >
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" aria-hidden />

      <div ref={dialogRef} className="surface-card relative z-10 w-full max-w-2xl p-6 text-white md:p-8">
        <button
          type="button"
          onClick={closeContactModal}
          className="absolute right-4 top-4 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"
          aria-label="Close contact form"
        >
          Close
        </button>

        <h3 className="text-2xl font-bold">Get in touch</h3>
        <p className="mt-2 text-sm text-slate-300">Share a few details and we will reply with a focused next-step plan.</p>

        <form className="mt-6 grid gap-3" onSubmit={submit}>
          <input
            type="text"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Full name"
            autoComplete="name"
            className="w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
          />

          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
          />

          <textarea
            name="message"
            rows="5"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tell us about your project"
            required
            className="w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-300">
              {payload?.planTitle
                ? `Plan: ${payload.planTitle}${payload?.price ? ` | ${payload.price}` : ""}`
                : "We will tailor recommendations based on your brief."}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 disabled:opacity-70"
            >
              {submitting ? "Sending" : "Send"}
            </button>
          </div>

          {status ? (
            <p className={`text-sm ${status.type === "error" ? "text-rose-300" : "text-emerald-300"}`}>
              {status.message}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}