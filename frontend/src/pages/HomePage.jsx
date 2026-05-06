import UrlChecker from "../components/UrlChecker";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="mb-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300/80">
            Machine learning · Cybersecurity
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-white md:text-5xl">
            Catch risky links before they catch you.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-300">
            Paste any URL to extract structural signals, score it with a trained model, and see an
            explainable feature breakdown — great for learning how phishing classifiers think.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-400">
            <span className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2">
              Legitimate vs Phishing
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2">
              Confidence + risk bands
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2">
              Transparent features
            </span>
          </div>
        </div>
        <div className="rounded-3xl border border-cyan-500/20 bg-slate-900/60 p-6 shadow-glow">
          <p className="text-sm font-medium text-white">Threat snapshot</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase text-slate-500">Model</p>
              <p className="mt-2 text-lg font-semibold text-cyan-200"> sklearn ensemble</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase text-slate-500">Signals</p>
              <p className="mt-2 text-lg font-semibold text-emerald-200">15 URL features</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase text-slate-500">Stack</p>
              <p className="mt-2 text-lg font-semibold text-indigo-200">React · Flask · Joblib</p>
            </div>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Train your own detector on curated datasets — synthetic data ships for quick demos only.
          </p>
        </div>
      </section>

      <UrlChecker />
    </div>
  );
}
