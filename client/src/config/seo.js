import { FAQ, SERVICES } from "@/data/content";
import { SITE } from "./site";

export const PAGE_META = {
  "/": {
    title: "Sellestial Devs | Software, Web & Mobile Development Company",
    description:
      "Sellestial Devs designs and builds websites, web applications and mobile-ready software, with UI/UX design, technical SEO and post-launch support. MSME registered, India.",
  },
  "/services": {
    title: "Services | Sellestial Devs",
    description: "Web and mobile development, CMS and AI integration, server management, design, video and digital marketing.",
    label: "Services",
  },
  "/work": {
    title: "Our Work | Sellestial Devs",
    description: "Live projects including a lead-generation site, a clinic website and a school management platform.",
    label: "Work",
  },
  "/about": {
    title: "About Us | Sellestial Devs",
    description: "Who we are and how we work: an MSME registered software development business in India.",
    label: "About",
  },
  "/pricing": {
    title: "Pricing | Sellestial Devs",
    description: "Website and software development plans with a clear scope and upgrade path.",
    label: "Pricing",
  },
  "/contact": {
    title: "Contact Us | Sellestial Devs",
    description: "Tell us about your project. Email, phone or send an enquiry and we will reply with a next step.",
    label: "Contact",
  },
  "/privacy": {
    title: "Privacy Policy | Sellestial Devs",
    description: "What personal data Sellestial Devs collects, why, how long it is kept and your rights.",
    label: "Privacy Policy",
  },
  "/terms": {
    title: "Terms of Service | Sellestial Devs",
    description: "Terms for using this website and engaging Sellestial Devs for services.",
    label: "Terms of Service",
  },
  "/cookies": {
    title: "Cookie Policy | Sellestial Devs",
    description: "The cookies and local storage this website uses and how to control them.",
    label: "Cookie Policy",
  },
  "/refunds": {
    title: "Refunds & Cancellation | Sellestial Devs",
    description: "How cancellations and refunds work for Sellestial Devs services.",
    label: "Refunds & Cancellation",
  },
};

export const buildRouteSchema = (path) => {
  const meta = PAGE_META[path];
  if (!meta) {
    return null;
  }

  const url = `${SITE.url}${path === "/" ? "/" : path}`;
  const page = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    isPartOf: { "@id": `${SITE.url}/#website` },
    inLanguage: "en-IN",
  };

  const graph = [page];
  if (path === "/") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  } else {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: meta.label, item: url },
      ],
    });
  }

  if (path === "/services") {
    graph.push({
      "@type": "ItemList",
      itemListElement: SERVICES.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@type": "Service", name: service.title, description: service.summary },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
};
