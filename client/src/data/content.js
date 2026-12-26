import {
  Code2,
  Cpu,
  FileText,
  Image,
  Megaphone,
  PenTool,
  Server,
  Smartphone,
  Video,
  Wrench,
} from "lucide-react";

import apna800 from "@/assets/apna-kabadi-wala-800.webp";
import apna1600 from "@/assets/apna-kabadi-wala-1600.webp";
import clinic800 from "@/assets/dr-shiv-clinic-800.webp";
import clinic1600 from "@/assets/dr-shiv-clinic-1600.webp";
import table800 from "@/assets/smarttable-800.webp";
import table1600 from "@/assets/smarttable-1600.webp";

export const SERVICE_GROUPS = [
  { id: "engineering", title: "Engineering", summary: "Building, integrating and running your software." },
  { id: "design", title: "Design", summary: "Interfaces and brand material that stay consistent." },
  { id: "growth", title: "Growth", summary: "Helping the right people find and contact you." },
];

export const SERVICES = [
  {
    id: "web-development",
    group: "engineering",
    title: "Web Development",
    Icon: Code2,
    summary: "Business websites and web applications that load quickly and are straightforward to maintain.",
    description:
      "We build marketing sites, landing pages and custom web applications with a clear component structure, measured performance and a documented handover.",
    deliverables: [
      "React and Vite front ends, Node.js back ends",
      "Responsive layouts and reusable component systems",
      "Performance and conversion optimisation",
    ],
  },
  {
    id: "mobile-apps",
    group: "engineering",
    title: "Mobile Apps",
    Icon: Smartphone,
    summary: "Mobile product experiences that behave consistently across devices.",
    description:
      "For teams extending beyond the browser, we define mobile-first journeys, interaction flows and interface patterns that carry across platforms.",
    deliverables: ["Mobile-first user journeys", "Reusable interface patterns", "Cross-platform product planning"],
  },
  {
    id: "cms-integration",
    group: "engineering",
    title: "CMS Integration",
    Icon: FileText,
    summary: "Let your team publish content without a developer for every change.",
    description:
      "We connect content management workflows so that pages, campaigns and structured content can be updated safely by the people who own them.",
    deliverables: ["Headless CMS integration", "Editor-friendly content models", "Publishing workflows"],
  },
  {
    id: "ai-ml-integration",
    group: "engineering",
    title: "AI / ML Integration",
    Icon: Cpu,
    summary: "Practical AI features added to existing products and business workflows.",
    description:
      "We integrate assistants, automation and data workflows where they solve a defined problem, with attention to security, cost and maintainability.",
    deliverables: ["Assistant and chatbot integration", "Workflow automation with model APIs", "Use-case validation and staged rollout"],
  },
  {
    id: "server-management",
    group: "engineering",
    title: "Server Management",
    Icon: Server,
    summary: "Deployment, hosting and day-to-day operational stability.",
    description:
      "From deployment pipelines and environment configuration to domain setup and basic monitoring, we keep the application dependable and easy to operate.",
    deliverables: ["Deployment and hosting support", "Environment and domain setup", "Operational clean-up and monitoring"],
  },
  {
    id: "maintenance",
    group: "engineering",
    title: "Maintenance & Support",
    Icon: Wrench,
    summary: "Fixes, updates and improvements after launch.",
    description:
      "We handle dependency updates, bug fixes and iterative improvements so your product keeps moving without accumulating risk.",
    deliverables: ["Bug fixing and release support", "Performance and usability tune-ups", "Safe, incremental improvements"],
  },
  {
    id: "ui-ux-design",
    group: "design",
    title: "UI / UX Design",
    Icon: PenTool,
    summary: "Interfaces organised around what your users need to do.",
    description:
      "We shape hierarchy, typography, spacing and interaction so that a product reads quickly, feels trustworthy and supports your business goals.",
    deliverables: ["Visual direction and design systems", "Landing page and product design", "Interaction and motion design"],
  },
  {
    id: "graphic-design",
    group: "design",
    title: "Graphic Design",
    Icon: Image,
    summary: "Brand material that matches your website and product.",
    description:
      "We design catalogues, company profiles, social creatives and campaign graphics that stay consistent with your digital presence.",
    deliverables: ["Social media creatives", "Product catalogues and company profiles", "Advertising and campaign assets"],
  },
  {
    id: "video-editing",
    group: "design",
    title: "Video Editing",
    Icon: Video,
    summary: "Short-form and promotional video prepared for each platform.",
    description:
      "We produce clean, on-brand edits for reels, advertisements and explainer videos, with pacing and subtitles suited to where they will be watched.",
    deliverables: ["Reels, shorts and advertisement edits", "Consistent transitions and cuts", "Subtitles and format optimisation"],
  },
  {
    id: "digital-marketing",
    group: "growth",
    title: "Digital Marketing",
    Icon: Megaphone,
    summary: "Campaign planning and execution tied to measurable results.",
    description:
      "We plan and refine campaigns with clear targeting, messaging that matches your landing pages and conversion tracking you can act on.",
    deliverables: ["Campaign strategy and launch planning", "Audience targeting and advertising optimisation", "Landing page and funnel alignment"],
  },
];

export const PROJECTS = [
  {
    id: "apna-kabadi-wala",
    title: "Apna Kabadi Wala",
    category: "Lead-generation website",
    description: "A scrap-collection service website with a clear booking flow, visible proof of service and a mobile-first layout.",
    scope: ["Booking enquiry flow", "Mobile-first interface", "Service and trust content"],
    url: "https://apnakabadiwala.com/",
    image: { small: apna800, large: apna1600, width: 1600, height: 768 },
  },
  {
    id: "dr-shiv-clinic",
    title: "Dr. Shiv Clinic",
    category: "Healthcare website",
    description: "A clinic website built around appointment requests, patient trust and local search visibility.",
    scope: ["Appointment-focused structure", "Trust and credential content", "Local search optimisation"],
    url: "https://drshivclinic.netlify.app/",
    image: { small: clinic800, large: clinic1600, width: 1600, height: 766 },
  },
  {
    id: "smarttable",
    title: "SmartTable",
    category: "Software as a service",
    description: "A management platform for schools and colleges, combining ERP features with conflict-free timetable scheduling.",
    scope: ["Timetable conflict handling", "ERP modules for institutions", "Web application interface"],
    url: "https://smarttable-management.netlify.app/",
    image: { small: table800, large: table1600, width: 1600, height: 746 },
  },
];

export const PROCESS = [
  {
    title: "Discovery",
    body: "We review your goals, users, constraints and budget, then agree what success should look like.",
    output: "Written scope, timeline and estimate",
  },
  {
    title: "Design",
    body: "We map the structure and design the key screens, and refine them with you before development starts.",
    output: "Approved layouts and visual direction",
  },
  {
    title: "Development",
    body: "We build in reviewable stages, testing performance, accessibility and search readiness as we go.",
    output: "Staging builds you can try",
  },
  {
    title: "Launch & support",
    body: "We deploy, hand over access and documentation, and support the product under the plan you choose.",
    output: "Live product and handover",
  },
];

export const PRINCIPLES = [
  {
    title: "Start from the business goal",
    body: "Every page and feature is planned around what you need a visitor or user to do, not around a template.",
  },
  {
    title: "Engineer for the long term",
    body: "Reusable components, clear boundaries and performance budgets keep the product affordable to change.",
  },
  {
    title: "Search-ready from the first commit",
    body: "Metadata, structured data, link structure and crawlability are part of the build, not an add-on.",
  },
];

export const STATS = [
  { value: 40, suffix: "+", label: "Projects delivered" },
  { value: 98, suffix: "%", label: "Client satisfaction" },
  { value: 95, suffix: "+", label: "Average performance score" },
  { value: 24, suffix: "/7", label: "Support coverage" },
];

export const FACTS = [
  { value: "2–6 weeks", label: "Typical website delivery" },
  { value: "95+", label: "Lighthouse target" },
  { value: "Included", label: "Post-launch support options" },
];

export const STACK = ["React", "Node.js", "Express", "MongoDB", "Vite", "Tailwind CSS", "REST APIs", "Vercel"];

export const FAQ = [
  {
    question: "What services does Sellestial Devs provide?",
    answer:
      "Web and mobile development, custom software, UI/UX and graphic design, CMS and AI integration, server management, maintenance, technical SEO and digital marketing.",
  },
  {
    question: "How long does a project take?",
    answer:
      "Most websites are delivered in two to six weeks. Web applications and custom software are scheduled after discovery, and the timeline is confirmed in writing before work begins.",
  },
  {
    question: "How are payments structured?",
    answer:
      "Work starts after the agreed advance payment. The balance follows the milestones set out in your proposal or contract.",
  },
  {
    question: "Who owns the finished work?",
    answer:
      "Ownership of the final deliverables transfers to you once payment is complete. Third-party and open-source components remain under their own licences.",
  },
  {
    question: "Can you guarantee search rankings?",
    answer:
      "No. We follow established SEO practice and build sites that search engines can crawl and understand, but rankings depend on algorithms and competition that no supplier controls.",
  },
  {
    question: "Can you improve an existing website?",
    answer:
      "Yes. We can redesign or optimise an existing site for speed, clarity and conversion while protecting the functionality you rely on.",
  },
];

export const DEFAULT_PLANS = [
  {
    id: "launch",
    title: "Launch",
    price: 7999,
    summary: "For one-page and compact business websites",
    features: ["Up to 5 sections or pages", "Responsive design", "Lead form integration", "Core SEO setup", "Performance optimisation"],
  },
  {
    id: "growth",
    title: "Growth",
    price: 20999,
    summary: "For growing businesses with more content",
    highlight: true,
    features: ["Everything in Launch", "Up to 15 pages", "CMS integration", "Structured data and advanced SEO", "3 months of support"],
  },
  {
    id: "scale",
    title: "Scale",
    price: 34999,
    summary: "For product-grade websites and custom flows",
    features: ["Everything in Growth", "Custom application-style sections", "Third-party integrations", "Automation workflows", "Priority support"],
  },
  {
    id: "custom",
    title: "Custom",
    price: null,
    summary: "For specialised and enterprise requirements",
    features: ["Architecture and discovery workshops", "Security and compliance guidance", "Dedicated timeline planning", "Support under a service-level agreement"],
  },
];
