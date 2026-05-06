const steps = [
  {
    title: "Normalize the URL string",
    body: "We trim whitespace and, if missing, prepend a provisional scheme so host and path parsing is consistent.",
  },
  {
    title: "Extract structural features",
    body: "Heuristics encode length, entropy-like counts, TLS usage, suspicious dictionary hits, IP hosts, shorteners, and path/query sizes.",
  },
  {
    title: "Score with the saved model",
    body: "The Flask API loads a joblib artifact trained with scikit-learn and returns class probabilities plus a human-readable risk band.",
  },
  {
    title: "Review + record",
    body: "The UI surfaces every engineered feature so you can reason about false positives and edge cases while building intuition.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Pipeline</p>
      <h1 className="mt-4 text-4xl font-bold text-white">How the scanner works</h1>
      <p className="mt-4 text-lg text-slate-300">
        A lightweight, fully local loop: React collects input, Flask engineers features, and the
        trained estimator returns a verdict with transparency built in.
      </p>

      <ol className="mt-10 space-y-6">
        {steps.map((step, idx) => (
          <li
            key={step.title}
            className="relative rounded-2xl border border-slate-800 bg-slate-900/50 p-6 pl-16"
          >
            <span className="absolute left-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-500/40 bg-slate-950 font-mono text-sm text-cyan-200">
              {idx + 1}
            </span>
            <h2 className="text-xl font-semibold text-white">{step.title}</h2>
            <p className="mt-3 text-slate-300">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
