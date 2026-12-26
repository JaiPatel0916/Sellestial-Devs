import { Link, useLocation } from "react-router-dom";

import Parallax from "@/components/motion/Parallax";
import Orbit from "@/components/three/Orbit";

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden pt-[4.5rem]">
      <div className="blueprint fade-bottom absolute inset-0" aria-hidden />
      <div className="container-site relative grid items-center gap-10 py-16 md:grid-cols-2">
        <div>
          <p className="eyebrow">Error 404</p>
          <h1 className="heading-xl mt-5">This page does not exist.</h1>
          <p className="lead mt-6">
            Nothing is published at <code className="break-all font-mono text-ink">{pathname}</code>. It may have moved or
            been removed.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/" className="btn btn-primary">
              Go to the home page
            </Link>
            <Link to="/contact" className="btn btn-secondary">
              Contact us
            </Link>
          </div>
        </div>
        <Parallax speed={0.25} className="mx-auto w-full max-w-sm">
          <Orbit />
        </Parallax>
      </div>
    </section>
  );
}
