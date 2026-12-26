import { Link } from "react-router-dom";

import mark from "@/assets/mark.png";
import { SITE } from "@/config/site";

export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2.5 rounded-md" aria-label={`${SITE.name} home`}>
      <span className="brand-mark h-8" style={{ "--mark": `url(${mark})` }} aria-hidden />
      <span className="text-[1.05rem] font-bold tracking-[-0.02em] text-ink">
        Sellestial <span className="font-normal text-muted">Devs</span>
      </span>
    </Link>
  );
}
