import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-slate-800 text-cyan-300 shadow-glow"
      : "text-slate-300 hover:bg-slate-900 hover:text-white"
  }`;

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-cyber-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-slate-900 shadow-glow">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-cyan-400" fill="none">
              <path
                d="M5 12h4l1.5-5 3 10 1.5-5h4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">Security Lab</p>
            <p className="text-base font-semibold text-white">Phishing URL Detection</p>
          </div>
        </NavLink>

        <nav className="flex flex-wrap items-center gap-2">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
          <NavLink to="/how-it-works" className={linkClass}>
            How It Works
          </NavLink>
          <NavLink to="/metrics" className={linkClass}>
            Model Metrics
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
