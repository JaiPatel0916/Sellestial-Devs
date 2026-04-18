import { motion, useReducedMotion } from "framer-motion";
import { Instagram, Linkedin } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import sdLogo from "../assets/sd logo.png";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "#about" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Services", href: "#services" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/sellestial_devs?igsh=MWdrZGFxcGVic3lwcw==",
    icon: Instagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sellestialdevs",
    icon: Linkedin,
  },
];

const FOOTER_VIEWPORT = { once: true, amount: 0.2, margin: "0px 0px -10% 0px" };
const CURRENT_YEAR = new Date().getFullYear();
const MSME_STATUS = "MSME Registered Company";

export default function Footer() {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();

  const handleQuickNav = (href) => (event) => {
    event.preventDefault();

    if (href === "/") {
      if (location.pathname !== "/") {
        navigate("/");
      } else if (window.__lenisScrollTo) {
        window.__lenisScrollTo(0, { duration: 0.85 });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (href.startsWith("#")) {
      if (location.pathname !== "/") {
        navigate("/", { state: { scrollTo: href } });
        return;
      }

      const target = document.querySelector(href);
      if (target && window.__lenisScrollTo) {
        window.__lenisScrollTo(target, { duration: 0.85 });
      } else {
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    navigate(href);
  };

  return (
    <footer className="relative mt-10 border-t border-white/10 px-6 pb-10 pt-8 md:px-12 lg:px-24">
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={FOOTER_VIEWPORT}
        transition={{ duration: 0.6 }}
        className="mx-auto grid max-w-7xl gap-8 sm:gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]"
      >
        <div>
          <a
            href="/"
            onClick={handleQuickNav("/")}
            className="group inline-flex items-center gap-3 rounded-lg px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
            aria-label="Sellestial Devs home"
          >
            <div className="grid h-12 w-14 place-items-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-cyan-300/20 via-sky-300/10 to-emerald-300/10 p-1">
              <img
                src={sdLogo}
                alt="Sellestial Devs logo"
                className="h-full w-full object-contain"
                loading="lazy"
                decoding="async"
                width="56"
                height="48"
              />
            </div>
            <div>
              <div className="text-base font-semibold uppercase tracking-[0.25em] text-cyan-200/85">Sellestial</div>
              <div className="text-xs text-slate-300">Digital Product Studio</div>
            </div>
          </a>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-300">
            We craft high-performing websites with intentional UX, technical depth, and SEO readiness.
          </p>
          <p className="mt-4 inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-100">
            {MSME_STATUS}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit Sellestial Devs on ${social.label}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-100 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
              >
                <social.icon className="h-4 w-4" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-200">Quick links</h3>
          <ul className="mt-4 grid gap-2 text-sm text-slate-300 sm:grid-cols-2 md:grid-cols-1">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={handleQuickNav(link.href)} className="transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-200">Legal</h3>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            <li>
              <Link to="/privacy" className="transition hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="transition hover:text-white">
                Terms and Conditions
              </Link>
            </li>
          </ul>

          <p className="mt-5 text-sm text-slate-300">
            Email:{" "}
            <a href="mailto:sellestialdevs@gmail.com" className="break-all transition hover:text-white sm:break-normal">
              sellestialdevs@gmail.com
            </a>
          </p>
          <p className="mt-1 text-sm text-slate-300">
            Phone:{" "}
            <a href="tel:+917588021308" className="transition hover:text-white">
              +91 75880 21308
            </a>
          </p>
        </div>
      </motion.div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-5 text-xs text-slate-400">
        <p>{`Copyright ${CURRENT_YEAR} Sellestial Devs. All rights reserved.`}</p>
      </div>
    </footer>
  );
}
