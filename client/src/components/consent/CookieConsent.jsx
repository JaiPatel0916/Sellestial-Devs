import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie } from "lucide-react";

import Modal from "@/components/ui/Modal";
import { useConsent } from "@/context/ConsentContext";

const CATEGORIES = [
  {
    id: "necessary",
    name: "Strictly necessary",
    description: "Keeps the site working: your theme, this consent choice and secure sign-in for administrators.",
    locked: true,
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "A random visitor identifier and page views, stored by us, to see which pages are useful.",
  },
  {
    id: "preferences",
    name: "Preferences",
    description: "Remembers your email address on this device so you do not have to type it again.",
  },
];

const ACCEPT_ALL = { analytics: true, preferences: true };
const REJECT_ALL = { analytics: false, preferences: false };

function Switch({ checked, disabled, onChange, labelledBy }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? "border-accent bg-accent" : "border-ink/30 bg-surface-2"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-[1.1rem] w-[1.1rem] rounded-full transition-transform ${
          checked ? "translate-x-5 bg-accent-ink" : "bg-muted"
        }`}
        aria-hidden
      />
    </button>
  );
}

function Preferences() {
  const { consent, save, closePreferences } = useConsent();
  const [choices, setChoices] = useState(() => ({ ...(consent || REJECT_ALL) }));

  return (
    <Modal
      title="Cookie settings"
      description="Choose what may be stored on your device. You can change this at any time from the footer."
      onClose={closePreferences}
      size="max-w-xl"
    >
      <ul className="mt-6 divide-y rounded-lg border">
        {CATEGORIES.map((category) => (
          <li key={category.id} className="flex items-start justify-between gap-4 p-4">
            <div>
              <p id={`consent-${category.id}`} className="text-sm font-semibold">
                {category.name}
                {category.locked ? <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-muted">Always on</span> : null}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">{category.description}</p>
            </div>
            <Switch
              labelledBy={`consent-${category.id}`}
              checked={category.locked || choices[category.id]}
              disabled={category.locked}
              onChange={(value) => setChoices((current) => ({ ...current, [category.id]: value }))}
            />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        Details are in our{" "}
        <Link to="/cookies" className="link" onClick={closePreferences}>
          Cookie Policy
        </Link>
        .
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
        <button type="button" className="btn btn-secondary" onClick={() => save(REJECT_ALL)}>
          Reject optional
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => save(ACCEPT_ALL)}>
          Accept all
        </button>
        <button type="button" className="btn btn-primary" onClick={() => save(choices)}>
          Save choices
        </button>
      </div>
    </Modal>
  );
}

export default function CookieConsent() {
  const { consent, save, preferencesOpen, openPreferences } = useConsent();
  const showBanner = !consent && !preferencesOpen;

  return (
    <>
      <AnimatePresence>
        {showBanner ? (
          <motion.section
            aria-labelledby="cookie-banner-title"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.4 } }}
            exit={{ opacity: 0, y: 40, transition: { duration: 0.2 } }}
            className="card fixed inset-x-3 bottom-3 z-[60] p-5 shadow-2xl sm:left-5 sm:right-auto sm:max-w-md"
          >
            <h2 id="cookie-banner-title" className="flex items-center gap-2 text-base font-semibold">
              <Cookie className="h-4 w-4 text-signal" aria-hidden />
              Your privacy
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              We use necessary storage to run this site. With your permission we also measure visits and remember your
              details. Read our{" "}
              <Link to="/cookies" className="link">
                Cookie Policy
              </Link>
              .
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => save(ACCEPT_ALL)}>
                Accept all
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => save(REJECT_ALL)}>
                Reject optional
              </button>
              <button type="button" className="btn btn-ghost btn-sm col-span-2" onClick={openPreferences}>
                Manage choices
              </button>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
      {preferencesOpen ? <Preferences /> : null}
    </>
  );
}
