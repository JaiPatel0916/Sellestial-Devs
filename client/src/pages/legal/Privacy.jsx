import { Link } from "react-router-dom";

import { SITE } from "@/config/site";
import LegalLayout from "./LegalLayout";

const SECTIONS = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        {SITE.name} (“we”, “us”) is an MSME registered software development business in India. We decide why and how
        personal data collected through this website is processed. You can reach us at{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or {SITE.phone}.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>
          <strong>Details you send us.</strong> When you submit an enquiry: your name, email address, message and, if you
          choose to give them, your phone number, the service you are interested in and your budget range. We also record
          the page the form was sent from.
        </p>
        <p>
          <strong>Analytics, only with your consent.</strong> A random visitor identifier, the pages you open and their
          titles, the referring page without its query string, your browser’s user-agent text, a one-way hash of your IP
          address and the time of the visit.
        </p>
        <p>
          <strong>Security information.</strong> Your IP address is processed to limit abusive traffic. Visits to our
          private administration area are logged with the full IP address whether or not analytics is enabled. Our hosting
          provider also keeps standard server logs.
        </p>
        <p>We do not collect payment card details through this website, and we do not ask for sensitive personal data.</p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use it and why",
    body: (
      <ul>
        <li>To reply to your enquiry and prepare a proposal, based on the consent you give when you send the form.</li>
        <li>To deliver services you engage us for, and to send essential project communication.</li>
        <li>To understand which pages are useful, only if you allow analytics.</li>
        <li>To keep the website and our systems secure, and to prevent spam and fraud.</li>
        <li>To meet legal, tax and accounting obligations.</li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        Optional storage is off until you allow it. Our <Link to="/cookies">Cookie Policy</Link> lists each item, what it
        is for and how long it lasts. We do not use advertising cookies or third-party tracking scripts.
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell or rent personal data. We share it only with:</p>
        <ul>
          <li>Vercel, which hosts the website and application programming interface.</li>
          <li>MongoDB Atlas, which hosts our database.</li>
          <li>Our email and communication providers, when we correspond with you.</li>
          <li>Professional advisers or public authorities, where the law requires it.</li>
        </ul>
        <p>These providers may process data on servers outside India, subject to applicable law.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Analytics and visit records are deleted automatically after 3 days.</li>
        <li>
          Enquiries are kept for as long as needed to respond, to provide services and to maintain business records. You
          can ask us to delete yours at any time.
        </li>
        <li>Project and billing records are kept for the period required by law.</li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        We use encrypted HTTPS connections, restrict access to authorised administrators with protected sign-in sessions,
        limit repeated requests and keep our software up to date. No method of transmission or storage is completely
        secure, so we cannot guarantee absolute security.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>
          Subject to applicable law, including India’s Digital Personal Data Protection Act, 2023, you may ask to access,
          correct or erase your personal data, withdraw consent, nominate another person to exercise your rights and raise
          a grievance.
        </p>
        <p>
          Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with the subject “Privacy request”. We may ask you to
          confirm your identity, and will respond within the period the law requires. If you are not satisfied with our
          response, you may complain to the Data Protection Board of India or your local data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        This website is intended for businesses and adults. We do not knowingly collect personal data from anyone under 18.
        If you believe a child has sent us data, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will update this page when our practices change and revise the date at the top. Links to other websites are
        covered by their own policies.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro="This policy explains what personal data we collect through this website, why we collect it and the choices you have."
      sections={SECTIONS}
    />
  );
}
