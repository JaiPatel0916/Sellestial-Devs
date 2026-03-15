import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="min-h-[65vh] px-5 pt-28 sm:px-6 sm:py-32 md:px-10">
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/15 bg-slate-950/60 p-6 text-center backdrop-blur sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-white sm:text-3xl md:text-4xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-slate-300 md:text-base">
          The route you requested does not exist yet or was moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-slate-900 sm:w-auto"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
