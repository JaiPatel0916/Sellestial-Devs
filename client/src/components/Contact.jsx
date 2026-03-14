import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { apiRequest } from "../utils/api";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const reduceMotion = useReducedMotion();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setStatus(null);

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setStatus({ type: "error", message: "Please add a valid email address." });
      return;
    }

    if (form.message.trim().length < 8) {
      setStatus({ type: "error", message: "Please provide a short project message." });
      return;
    }

    setSubmitting(true);

    try {
      await apiRequest("/contacts", {
        method: "POST",
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
          source: window.location.href,
        },
      });

      localStorage.setItem("sellestials_email", form.email.trim());
      setForm({ name: "", email: "", phone: "", message: "" });
      setStatus({ type: "success", message: "Thanks, your message has been sent. We will respond within one business day." });
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Submission failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Sellestial Devs",
    url: "https://www.sellestials.com/",
    areaServed: "IN",
    email: "sellestialdevs@gmail.com",
    telephone: "+91-86057-74802",
  };

  return (
    <section id="contact" className="section-shell relative px-6 py-24 md:px-12 lg:px-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />

      <div className="parallax-layer absolute left-0 top-16 h-60 w-60 rounded-full bg-cyan-300/12 blur-3xl" data-parallax="0.09" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="surface-card p-6 md:p-8"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Contact</p>
          <h2 className="section-title">Tell us what you are building.</h2>
          <p className="section-copy mt-4">
            Share your goals, timeline, and budget range. We will reply with a practical next-step plan.
          </p>

          {status ? (
            <div
              className={`mt-5 rounded-lg border px-4 py-3 text-sm ${
                status.type === "error"
                  ? "border-rose-300/30 bg-rose-300/10 text-rose-100"
                  : "border-emerald-300/30 bg-emerald-300/10 text-emerald-100"
              }`}
            >
              {status.message}
            </div>
          ) : null}

          <form className="mt-6 grid gap-4" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm text-slate-200">
                Full name
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
                  placeholder="Your full name"
                />
              </label>

              <label className="text-sm text-slate-200">
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
                  placeholder="you@company.com"
                />
              </label>
            </div>

            <label className="text-sm text-slate-200">
              Phone (optional)
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
                placeholder="+91..."
              />
            </label>

            <label className="text-sm text-slate-200">
              Project brief
              <textarea
                name="message"
                rows="6"
                required
                value={form.message}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950/65 px-4 py-3 text-sm text-white outline-none ring-cyan-200/30 transition focus:ring"
                placeholder="What are you building, and what does success look like?"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-fit items-center justify-center rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? "Sending" : "Send Inquiry"}
            </button>
          </form>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-4"
        >
          <article className="surface-card p-6">
            <h3 className="text-lg font-semibold text-white">Direct contact</h3>
            <p className="mt-3 text-sm text-slate-300">Prefer a direct conversation? Reach us here.</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-100">
              <li>
                <a href="tel:+918605774802" className="underline-offset-2 hover:underline">
                  +91 86057 74802
                </a>
              </li>
              <li>
                <a href="mailto:sellestialdevs@gmail.com" className="underline-offset-2 hover:underline">
                  sellestialdevs@gmail.com
                </a>
              </li>
            </ul>
          </article>

          <article className="surface-card p-6">
            <h3 className="text-lg font-semibold text-white">What happens next</h3>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-300">
              <li>We review your request and reply with relevant questions.</li>
              <li>We share a practical proposal with timeline and cost.</li>
              <li>Once approved, we begin design and implementation.</li>
            </ol>
          </article>
        </motion.aside>
      </div>
    </section>
  );
}
