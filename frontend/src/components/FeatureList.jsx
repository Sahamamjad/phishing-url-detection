export default function FeatureList({ features }) {
  if (!features?.length) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-glow">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Extracted URL features</h3>
        <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-400">
          {features.length} signals
        </span>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {features.map((f) => (
          <li
            key={f.key}
            className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-cyan-500/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-white">{f.label}</p>
                <p className="mt-1 text-xs text-slate-500">{f.description}</p>
              </div>
              <span className="font-mono text-sm font-semibold text-cyan-300">{f.value}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
