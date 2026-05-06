function Stat({ title, value, hint }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export default function MetricsCard({ title, metrics, modelName }) {
  if (!metrics) return null;
  const format = (v) => (typeof v === "number" ? (v * 100).toFixed(1) + "%" : "—");

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-glow">
      <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyan-300/80">{title}</p>
          {modelName && <p className="text-sm text-slate-400">Selected in training: {modelName}</p>}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title="Accuracy" value={format(metrics.accuracy)} hint="Overall correct rate" />
        <Stat title="Precision" value={format(metrics.precision)} hint="Positive prediction quality" />
        <Stat title="Recall" value={format(metrics.recall)} hint="Coverage of true phishing" />
        <Stat title="F1 score" value={format(metrics.f1)} hint="Precision / recall balance" />
      </div>
    </div>
  );
}
