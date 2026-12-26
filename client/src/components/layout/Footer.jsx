import { Link } from "react-router-dom";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa";

import { useConsent } from "@/context/ConsentContext";
import { LEGAL_LINKS, NAV_LINKS, SITE } from "@/config/site";
import { SERVICES } from "@/data/content";
import Logo from "./Logo";

const SOCIAL = [
  { label: "Instagram", href: SITE.social.instagram, Icon: FaInstagram },
  { label: "LinkedIn", href: SITE.social.linkedin, Icon: FaLinkedinIn },
];

const FOOTER_SERVICES = ["web-development", "mobile-apps", "ui-ux-design", "ai-ml-integration", "server-management"];

function Column({ title, children }) {
  return (
    <div>
      <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-muted">{title}</h2>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}

const linkClass = "text-ink/80 transition-colors hover:text-accent";

export default function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer className="border-t bg-surface">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-6 text-muted">
            Software, web and mobile development with design, search and support in one team.
          </p>
          <p className="mt-5 text-sm">
            <a href={`mailto:${SITE.email}`} className={`break-all ${linkClass}`}>
              {SITE.email}
            </a>
            <br />
            <a href={SITE.phoneHref} className={linkClass}>
              {SITE.phone}
            </a>
          </p>
          <div className="mt-6 flex gap-2">
            {SOCIAL.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${SITE.name} on ${label} (opens in a new tab)`}
                className="btn btn-secondary btn-sm h-10 w-10 !px-0"
              >
                <Icon className="h-4 w-4" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <Column title="Company">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={linkClass}>
                {link.label}
              </Link>
            </li>
          ))}
        </Column>

        <Column title="Services">
          {SERVICES.filter((service) => FOOTER_SERVICES.includes(service.id)).map((service) => (
            <li key={service.id}>
              <Link to={`/services#${service.id}`} className={linkClass}>
                {service.title}
              </Link>
            </li>
          ))}
        </Column>

        <Column title="Legal">
          {LEGAL_LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={linkClass}>
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={openPreferences} className={`text-left ${linkClass}`}>
              Cookie settings
            </button>
          </li>
        </Column>
      </div>

      <div className="border-t">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <p>{SITE.registration} · {SITE.country}</p>
        </div>
      </div>
    </footer>
  );
}
