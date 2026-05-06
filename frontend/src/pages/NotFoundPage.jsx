import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.4em] text-cyan-300/70">404</p>
      <h1 className="mt-4 text-4xl font-bold text-white">Page not found</h1>
      <p className="mt-4 text-slate-300">
        The route you requested is not wired up. Double-check the URL or jump back home to run the scanner.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow"
      >
        Return home
      </Link>
    </div>
  );
}
