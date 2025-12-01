// src/components/Footer.jsx
import React, { useEffect, useRef, useState } from "react";

/**
 * Footer.jsx
 * - Tailwind-only styling (consistent with: linear-gradient(180deg,#05060A 0%, #0B1220 100%))
 * - IntersectionObserver reveal (lightweight, respects prefers-reduced-motion)
 * - Newsletter form with honeypot and client-side validation
 * - JSON-LD Organization + ContactPoint for SEO
 * - Back-to-top button (uses Lenis if present)
 */

const SOCIALS = [
  { name: "facebook", href: "https://facebook.com", svg: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden><path d="M18 2h-3a4 4 0 00-4 4v3H8v3h3v7h3v-7h2.5l.5-3H14V6a1 1 0 011-1h3V2z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ) },
  { name: "twitter", href: "https://twitter.com", svg: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden><path d="M23 3s-1 2-3 3c-2 .9-4 .5-5 0-1 .8-2 1-3 1 0 0-1 4-6 4v1c0 4 3 7 8 7 5 0 9-4 9-9v-1c1-0.5 3-1.5 4-3 0 0-1 1-2 1z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ) },
  { name: "instagram", href: "https://instagram.com", svg: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.2"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zM17.5 6.5h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ) },
  { name: "linkedin", href: "https://linkedin.com", svg: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" aria-hidden><path d="M16 8a6 6 0 016 6v6h-4v-6a2 2 0 00-4 0v6h-4v-12h4v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ) },
];

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

const SERVICES = [
  "Website Development",
  "Web Applications",
  "UI/UX Design",
  "SEO Optimization",
  "Hosting & Maintenance",
];

export default function Footer() {
  const rootRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentOK, setSentOK] = useState(false);
  const honeypotRef = useRef(null);

  useEffect(() => {
    // Reveal when footer enters viewport
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) { setRevealed(true); return; }

    const el = rootRef.current;
    if (!el) { setRevealed(true); return; }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      });
    }, { threshold: 0.06 });

    io.observe(el);
    return () => io.disconnect();
  }, []);

  // simple email validator
  const validEmail = (v) => /\S+@\S+\.\S+/.test(v);

  const onSubmit = async (e) => {
    e.preventDefault();
    // honeypot spam check
    if (honeypotRef.current && honeypotRef.current.value) {
      // silently ignore
      return;
    }
    if (!validEmail(email)) {
      alert("Please enter a valid email address.");
      return;
    }
    setSending(true);
    try {
      // TODO: replace with your API endpoint -> fetch('/api/newsletter', {...})
      await new Promise((r) => setTimeout(r, 800)); // simulate
      setSentOK(true);
      setEmail("");
    } catch (err) {
      console.error(err);
      alert("Something went wrong, try again later.");
    } finally {
      setSending(false);
      setTimeout(() => setSentOK(false), 4000);
    }
  };

  const scrollToTop = () => {
    const topEl = document.scrollingElement || document.documentElement;
    if (typeof window !== "undefined" && window.__lenisScrollTo) {
      window.__lenisScrollTo(0, { duration: 0.6 });
    } else {
      topEl.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // JSON-LD Organization + contact points
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Sellestial DEVs",
    url: typeof window !== "undefined" ? window.location.origin : "https://yourdomain.com",
    logo: `${typeof window !== "undefined" ? window.location.origin : ""}/logo192.png`,
    contactPoint: [
      { "@type": "ContactPoint", telephone: "+91-86057-74802", contactType: "customer service", areaServed: "IN" },
    ],
  };

  return (
    <footer
      ref={rootRef}
      aria-labelledby="footer-heading"
      className="relative mt-16 pt-12 pb-8"
      style={{ background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)" }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className={`max-w-7xl mx-auto px-6 md:px-8 transition-all duration-700 ${revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[rgba(255,255,255,0.04)]">
          {/* Brand + social + short */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-extrabold text-[#a9a3ff]">Sellestial DEVs</div>
            </div>
            <p className="text-sm text-slate-300 max-w-sm">
              Creating exceptional digital experiences with modern web technologies. Your trusted partner for scalable web solutions.
            </p>

            <div className="flex items-center gap-3 mt-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="group inline-flex items-center justify-center w-9 h-9 rounded-full bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)] text-slate-200 hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[rgba(11,61,145,0.12)]"
                >
                  {s.svg({ className: "w-4 h-4", fill: "none", stroke: "currentColor" })}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-slate-300 hover:text-white transition-colors duration-150">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Services</h3>
            <ul className="space-y-2">
              {SERVICES.map((s) => (
                <li key={s}>
                  <a href="#services" className="text-sm text-slate-300 hover:text-white transition-colors duration-150">{s}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Contact Info</h3>
            <address className="not-italic text-sm text-slate-300 space-y-3">
              <div>Seminary Hills, Nagpur</div>
              <div> <p  className="hover:text-white">📞 +91 86057 74802</p></div>
              <div>✉️ <a href="mailto:sellestialdevs@gmail.com" className="hover:text-white">sellestialdevs@gmail.com</a></div>
            </address>

            <form className="mt-4" onSubmit={onSubmit}>
              <label htmlFor="newsletter" className="sr-only">Subscribe to our newsletter</label>
              <div className="flex gap-2">
                <input
                  id="newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full rounded-md bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-600 cursor-target"
                  required
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center px-4 py-2 rounded-md bg-gradient-to-r from-indigo-600 to-fuchsia-500 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                >
                  {sending ? "Sending…" : sentOK ? "Subscribed" : "Subscribe"}
                </button>
              </div>

              {/* honeypot (hidden) */}
              <input ref={honeypotRef} name="hp_name" type="text" autoComplete="off" tabIndex="-1" aria-hidden style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }} />
            </form>
          </div>
        </div>

        {/* bottom row */}
        <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-slate-400">
            © {new Date().getFullYear()} Sellestial DEVs. All rights reserved.
          </div>

          <div className="flex items-center gap-4">
            <a href="/privacy" className="text-sm text-slate-300 hover:text-white">Privacy</a>
            <a href="/terms" className="text-sm text-slate-300 hover:text-white">Terms</a>
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-2 inline-flex items-center gap-2 px-3 py-2 text-sm rounded-md bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)] text-slate-200 hover:scale-105 transition-transform duration-150 focus:ring-2 focus:ring-indigo-600"
            >
              ↑ Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
