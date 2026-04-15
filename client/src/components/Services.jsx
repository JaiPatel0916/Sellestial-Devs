import { motion, useReducedMotion } from "framer-motion";
import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AiFillDollarCircle } from "react-icons/ai";
import { BiSolidReport } from "react-icons/bi";
import { BsClipboardDataFill } from "react-icons/bs";
import { FaBullhorn, FaPaintBrush, FaRobot, FaVideo } from "react-icons/fa";
import { HiDocumentText } from "react-icons/hi";
import { HiMiniDocumentArrowUp } from "react-icons/hi2";
import { RiFilePaper2Fill } from "react-icons/ri";
import { IconContainer, Radar } from "@/components/ui/radar-effect";
const ServiceModal = lazy(() => import("./ServiceModal"));

const RADAR_CANVAS = {
  width: 1200,
  height: 560,
  centerX: 600,
  centerY: 560,
};

const DEFAULT_TRACKED_ID = "server-management";

function polarToPoint(angleDeg, radius) {
  const radians = (angleDeg * Math.PI) / 180;

  return {
    x: RADAR_CANVAS.centerX + Math.cos(radians) * radius,
    y: RADAR_CANVAS.centerY - Math.sin(radians) * radius,
  };
}

const services = [
  {
    id: "web-development",
    title: "Web Development",
    subtitle: "Fast, conversion-ready websites built for long-term maintainability.",
    radarLabel: "Web Development",
    Icon: HiDocumentText,
    badgeClassName: "border-cyan-300/25 bg-cyan-300/10 text-cyan-100",
    position: polarToPoint(125, 500),
    longDescription:
      "We build polished marketing sites, landing pages, and custom frontends with strong performance, clean component structure, and clear handoff for future updates.",
    bullets: [
      "Custom React and Vite builds",
      "Responsive layouts and component systems",
      "Performance and conversion optimization",
    ],
  },
  {
    id: "mobile-apps",
    title: "Mobile Apps",
    subtitle: "Product experiences designed to feel consistent across devices.",
    radarLabel: "Mobile apps",
    Icon: AiFillDollarCircle,
    badgeClassName: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
    position: polarToPoint(95, 468),
    longDescription:
      "For product teams expanding beyond the browser, we help define mobile-ready interfaces, interaction flows, and scalable UI patterns that translate well across platforms.",
    bullets: [
      "Mobile-first user journeys",
      "Reusable UI patterns",
      "Cross-platform product planning",
    ],
  },
  {
    id: "designing",
    title: "Designing",
    subtitle: "Clear visual systems that make the product feel premium and trustworthy.",
    radarLabel: "Designing",
    Icon: BsClipboardDataFill,
    badgeClassName: "border-fuchsia-300/25 bg-fuchsia-300/10 text-fuchsia-100",
    position: polarToPoint(65, 500),
    longDescription:
      "We shape interfaces through hierarchy, typography, spacing, and motion so the product looks sharp, reads quickly, and supports your business goals.",
    bullets: [
      "UI direction and visual systems",
      "Landing page and product design",
      "Interaction and motion refinement",
    ],
  },
  {
    id: "maintenance",
    title: "Maintenance",
    subtitle: "Reliable support after launch so the product keeps moving without regressions.",
    radarLabel: "Maintenance",
    Icon: BiSolidReport,
    badgeClassName: "border-amber-300/25 bg-amber-300/10 text-amber-100",
    position: polarToPoint(140, 346),
    longDescription:
      "We handle updates, iterative improvements, bug fixes, and routine technical upkeep so your team can keep shipping without accumulating delivery risk.",
    bullets: [
      "Bug fixing and release support",
      "Performance and UX tune-ups",
      "Safe iterative improvements",
    ],
  },
  {
    id: "server-management",
    title: "Server Management",
    subtitle: "Production setup, deployment safety, and operational stability.",
    radarLabel: "Server management",
    Icon: HiMiniDocumentArrowUp,
    badgeClassName: "border-sky-300/25 bg-sky-300/10 text-sky-100",
    position: polarToPoint(50, 346),
    longDescription:
      "From deployment pipelines and environment setup to uptime-minded production workflows, we help keep the application stable and easier to operate.",
    bullets: [
      "Deployment and hosting support",
      "Environment and domain setup",
      "Operational cleanup and monitoring basics",
    ],
  },
  {
    id: "cms-integration",
    title: "CMS Integration",
    subtitle: "Editable content systems without sacrificing speed or design quality.",
    radarLabel: "CMS Integration",
    Icon: RiFilePaper2Fill,
    badgeClassName: "border-rose-300/25 bg-rose-300/10 text-rose-100",
    position: polarToPoint(20, 430),
    longDescription:
      "We integrate content editing workflows so your team can update pages, campaigns, and structured content without relying on engineering for every change.",
    bullets: [
      "Headless CMS wiring",
      "Editor-friendly content models",
      "Content publishing workflows",
    ],
  },
  {
    id: "graphic-designing",
    title: "Graphic Designing",
    subtitle: "Branded visuals that strengthen your identity across digital channels.",
    radarLabel: "Graphic Designing",
    Icon: FaPaintBrush,
    badgeClassName: "border-indigo-300/25 bg-indigo-300/10 text-indigo-100",
    position: polarToPoint(110, 390),
    longDescription:
      "We design social creatives, catalogs, campaign graphics, and branded marketing assets that stay visually consistent with your website and product identity.",
    bullets: [
      "Brand-aligned social media creatives",
      "Catalog service for product books and company profiles",
      "Ad and campaign graphic assets",
      "Visual consistency across touchpoints",
    ],
  },
  {
    id: "video-editing",
    title: "Video Editing",
    subtitle: "Short-form and promotional edits tailored for performance and engagement.",
    radarLabel: "Video Editing",
    Icon: FaVideo,
    badgeClassName: "border-violet-300/25 bg-violet-300/10 text-violet-100",
    position: polarToPoint(80, 390),
    longDescription:
      "We produce clean, brand-focused edits for reels, ads, and explainer videos with pacing, transitions, and subtitles optimized for modern platforms.",
    bullets: [
      "Reels, shorts, and ad edits",
      "Brand-consistent transitions and cuts",
      "Subtitle and format optimization",
    ],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    subtitle: "Campaign strategy and execution designed for measurable growth.",
    radarLabel: "Digital Marketing",
    Icon: FaBullhorn,
    badgeClassName: "border-lime-300/25 bg-lime-300/10 text-lime-100",
    position: polarToPoint(155, 430),
    longDescription:
      "From campaign planning to optimization loops, we help brands run digital marketing efforts with clearer targeting, stronger messaging, and better conversion tracking.",
    bullets: [
      "Campaign strategy and launch planning",
      "Audience targeting and ad optimization",
      "Landing page and funnel alignment",
    ],
  },
  {
    id: "ai-ml-integration",
    title: "AI/ML Integration",
    subtitle: "Practical AI features integrated into products and business workflows.",
    radarLabel: "AI/ML Integration",
    Icon: FaRobot,
    badgeClassName: "border-teal-300/25 bg-teal-300/10 text-teal-100",
    position: polarToPoint(35, 500),
    longDescription:
      "We integrate AI-powered capabilities such as assistants, automation, and intelligent data workflows in ways that are secure, maintainable, and aligned with business goals.",
    bullets: [
      "AI assistant and chatbot integration",
      "Workflow automation with model APIs",
      "Use-case validation and safe rollout",
    ],
  },
];

const INTRO_VIEWPORT = { once: true, amount: 0.28, margin: "0px 0px -8% 0px" };
const CARD_VIEWPORT = { once: true, amount: 0.2, margin: "0px 0px -10% 0px" };

function getPercentPosition(point) {
  return {
    left: `${(point.x / RADAR_CANVAS.width) * 100}%`,
    top: `${(point.y / RADAR_CANVAS.height) * 100}%`,
  };
}

const SERVICE_NODES = services.map((service, index) => ({
  ...service,
  delay: 0.18 + index * 0.08,
  percentPosition: getPercentPosition(service.position),
}));

const SERVICE_NODE_MAP = new Map(SERVICE_NODES.map((service) => [service.id, service]));

const ServiceNode = memo(function ServiceNode({
  service,
  active,
  reduceMotion,
  onSelect,
  onHover,
  onHoverLeave,
}) {
  const Icon = service.Icon;

  return (
    <motion.div
      data-service-node
      initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.95, y: reduceMotion ? 0 : 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={CARD_VIEWPORT}
      transition={{ duration: 0.24, delay: service.delay }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={service.percentPosition}
    >
      <div className="origin-center scale-[0.72] min-[380px]:scale-[0.82] min-[460px]:scale-[0.9] sm:scale-100">
        <IconContainer
          text={service.radarLabel}
          delay={0}
          active={active}
          onClick={() => onSelect(service.id)}
          onMouseEnter={() => onHover(service.id)}
          onMouseLeave={onHoverLeave}
          onFocus={() => onHover(service.id)}
          onBlur={onHoverLeave}
          icon={<Icon className="h-8 w-8" />}
          aria-label={`Open service details for ${service.title}`}
        />
      </div>
    </motion.div>
  );
});

export default function Services() {
  const reduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const handleCloseModal = useCallback(() => setSelectedId(null), []);
  const handleSelect = useCallback((id) => setSelectedId(id), []);
  const handleHover = useCallback((id) => setHoveredId(id), []);
  const handleHoverLeave = useCallback(() => setHoveredId(null), []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const preloadServiceModal = () => {
      import("./ServiceModal");
    };

    let idleId;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(preloadServiceModal, { timeout: 1800 });
      return () => window.cancelIdleCallback(idleId);
    }

    idleId = window.setTimeout(preloadServiceModal, 320);
    return () => window.clearTimeout(idleId);
  }, []);

  const trackedId = hoveredId || selectedId || DEFAULT_TRACKED_ID;
  const selectedService = useMemo(
    () => (selectedId ? SERVICE_NODE_MAP.get(selectedId) || null : null),
    [selectedId]
  );

  return (
    <section
      id="services"
      className="section-shell relative overflow-hidden bg-slate-900 px-4 pb-2 pt-8 sm:px-6 md:px-12 md:pt-10 lg:px-12 lg:pt-12"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.16)_0%,rgba(15,23,42,0.52)_52%,rgba(15,23,42,0.78)_100%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={INTRO_VIEWPORT}
          transition={{ duration: 0.6 }}
          className="mb-6 max-w-3xl sm:mb-8"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Services</p>
          <h2 className="section-title">Interactive radar of software services built for modern businesses.</h2>
          <p className="section-copy mt-4">
            Explore our engineering capabilities across development, infrastructure, and long-term product support.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={CARD_VIEWPORT}
          transition={{ duration: 0.55 }}
          className="relative mx-auto mt-1 w-full max-w-6xl sm:mt-2"
        >
          <div className="grid gap-4 sm:hidden">
            {SERVICE_NODES.map((service, index) => {
              const Icon = service.Icon;
              return (
                <motion.button
                  key={service.id}
                  type="button"
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={CARD_VIEWPORT}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  onClick={() => handleSelect(service.id)}
                  className="surface-card text-left p-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${service.badgeClassName}`}
                      aria-hidden
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        {service.radarLabel}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-white">{service.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-300">{service.subtitle}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="hidden sm:block">
            <div className="absolute right-0 top-0 z-10 hidden lg:block">
              <p className="max-w-[16rem] rounded-xl border border-white/10 bg-slate-950/62 px-4 py-2 text-right text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 backdrop-blur">
                Hover or tap a tracked signal to inspect the service
              </p>
            </div>

            <div className="relative mx-auto aspect-[1200/560] w-full max-w-6xl overflow-visible">
              <div className="pointer-events-none absolute inset-x-0 bottom-0 top-0 overflow-hidden" aria-hidden>
                <Radar
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2"
                  circleCount={10}
                  circleStep={112}
                  sweepWidth={560}
                />
              </div>

              {SERVICE_NODES.map((service) => (
                <ServiceNode
                  key={service.id}
                  service={service}
                  active={trackedId === service.id}
                  reduceMotion={Boolean(reduceMotion)}
                  onSelect={handleSelect}
                  onHover={handleHover}
                  onHoverLeave={handleHoverLeave}
                />
              ))}

              <div
                className="pointer-events-none absolute inset-x-[7%] bottom-0 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"
                aria-hidden
              />
            </div>
          </div>
        </motion.div>
      </div>

      <Suspense fallback={null}>
        <ServiceModal open={Boolean(selectedService)} service={selectedService} onClose={handleCloseModal} />
      </Suspense>
    </section>
  );
}
