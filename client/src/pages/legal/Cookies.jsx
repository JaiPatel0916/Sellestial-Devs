import { useConsent } from "@/context/ConsentContext";
import LegalLayout from "./LegalLayout";

const STORAGE = {
  necessary: [
    ["sd_consent", "Local storage", "Records your cookie choice.", "12 months"],
    ["sd_theme", "Local storage", "Remembers a light or dark theme you pick.", "Until you change or clear it"],
    ["access_token", "Cookie (HTTP-only)", "Administrator sign-in. Not set for visitors.", "15 minutes"],
    ["refresh_token", "Cookie (HTTP-only)", "Keeps an administrator signed in. Not set for visitors.", "7 days"],
  ],
  analytics: [
    ["sellestials_visitor_id", "Local storage", "Random identifier used to count visits.", "Until you withdraw consent or clear it"],
    ["sellestials_track_…", "Session storage", "Stops one page view being counted twice.", "Until the tab is closed"],
  ],
  preferences: [["sellestials_email", "Local storage", "Pre-fills your email in our forms.", "Until you withdraw consent or clear it"]],
};

function Table({ rows, caption }) {
  return (
    <div className="overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-left text-sm sm:min-w-[34rem]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-2 text-ink max-sm:sr-only">
          <tr>
            {["Name", "Type", "Purpose", "Duration"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-t align-top first:border-t-0 max-sm:block max-sm:py-3 sm:first:border-t">
              <th scope="row" className="px-4 py-3 font-mono text-xs font-medium text-ink max-sm:block max-sm:py-1">
                {name}
              </th>
              {cells.map((cell) => (
                <td key={cell} className="px-4 py-3 max-sm:block max-sm:py-0.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SettingsButton() {
  const { consent, openPreferences } = useConsent();
  const describe = (allowed) => (allowed ? "allowed" : "not allowed");

  return (
    <>
      <p>
        {consent
          ? `Your current choice: analytics ${describe(consent.analytics)}, preferences ${describe(consent.preferences)}.`
          : "You have not made a choice yet, so optional storage is off."}
      </p>
      <button type="button" className="btn btn-primary" onClick={openPreferences}>
        Change cookie settings
      </button>
    </>
  );
}

const SECTIONS = [
  {
    id: "what",
    title: "What these technologies are",
    body: (
      <p>
        Cookies are small files a website asks your browser to keep. Local and session storage do a similar job. This page
        covers all three.
      </p>
    ),
  },
  {
    id: "necessary",
    title: "Strictly necessary",
    body: (
      <>
        <p>Needed for the website to work as you ask. These cannot be switched off.</p>
        <Table rows={STORAGE.necessary} caption="Strictly necessary storage" />
      </>
    ),
  },
  {
    id: "analytics",
    title: "Analytics (optional)",
    body: (
      <>
        <p>Our own measurement, stored in our database and deleted after 3 days. It is off unless you allow it.</p>
        <Table rows={STORAGE.analytics} caption="Analytics storage" />
      </>
    ),
  },
  {
    id: "preferences",
    title: "Preferences (optional)",
    body: (
      <>
        <p>Saves you typing. It is off unless you allow it.</p>
        <Table rows={STORAGE.preferences} caption="Preference storage" />
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third parties",
    body: (
      <p>
        We do not use advertising cookies, social media trackers or third-party analytics. Fonts are served from our own
        website. Links to Instagram, LinkedIn and client websites follow their own policies once you open them.
      </p>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    body: (
      <>
        <SettingsButton />
        <p>
          Withdrawing consent deletes the related items from your browser. You can also clear them in your browser settings.
        </p>
      </>
    ),
  },
];

export default function Cookies() {
  return (
    <LegalLayout
      title="Cookie Policy"
      intro="What this website stores on your device, why it does so and how to control it."
      sections={SECTIONS}
    />
  );
}
