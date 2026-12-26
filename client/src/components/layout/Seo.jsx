import { useEffect } from "react";

import { buildRouteSchema, PAGE_META } from "@/config/seo";
import { SITE } from "@/config/site";

const PUBLIC_ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const PRIVATE_ROBOTS = "noindex,nofollow,noarchive,nosnippet";

const NOT_FOUND = { title: "Page Not Found | Sellestial Devs", description: "The requested page does not exist." };
const ADMIN = { title: "Admin | Sellestial Devs", description: "Restricted area." };

const setAttribute = (selector, create, name, value) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(name, value);
};

const setMeta = (attribute, key, content) =>
  setAttribute(
    `meta[${attribute}="${key}"]`,
    () => {
      const element = document.createElement("meta");
      element.setAttribute(attribute, key);
      return element;
    },
    "content",
    content
  );

export default function Seo({ path, isAdmin }) {
  useEffect(() => {
    const known = !isAdmin && PAGE_META[path];
    const meta = isAdmin ? ADMIN : known || NOT_FOUND;
    const url = known && path !== "/" ? `${SITE.url}${path}` : `${SITE.url}/`;
    const robots = known ? PUBLIC_ROBOTS : PRIVATE_ROBOTS;

    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "robots", robots);
    setMeta("name", "googlebot", robots);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);

    for (const selector of ['link[rel="canonical"]', 'link[hreflang="en-IN"]']) {
      setAttribute(selector, () => document.createElement("link"), "href", url);
    }

    document.head.querySelector("script[data-route-schema]")?.remove();
    const schema = known ? buildRouteSchema(path) : null;
    if (schema) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.routeSchema = "";
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [path, isAdmin]);

  return null;
}
