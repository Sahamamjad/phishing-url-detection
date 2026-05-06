function RiskBadge({ level }) {
  const styles = {
    Low: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    Medium: "border-amber-500/40 bg-amber-500/10 text-amber-200",
    High: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${styles[level] || styles.Medium}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Risk: {level}
    </span>
  );
}

function VerdictBadge({ prediction }) {
  const isBad = prediction === "Phishing";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${
        isBad
          ? "border-rose-500/40 bg-rose-500/15 text-rose-100"
          : "border-emerald-500/40 bg-emerald-500/15 text-emerald-100"
      }`}
    >
      {isBad ? "Suspicious signal" : "Looks safer"}
      <span>{isBad ? "⚠" : "✓"}</span>
    </span>
  );
}

export default function ResultCard({ result }) {
  if (!result) return null;

  const pct = `${Math.round((result.confidence ?? 0) * 1000) / 10}%`;

  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900/80 via-slate-950 to-slate-900 p-6 shadow-glow">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400">Prediction</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold text-white">{result.prediction}</p>
            <VerdictBadge prediction={result.prediction} />
          </div>
          <p className="mt-3 break-all font-mono text-sm text-slate-400">{result.url}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 md:min-w-[220px]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Confidence</span>
            <span className="font-mono font-semibold text-cyan-300">{pct}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-slate-400">Phishing probability</span>
            <span className="font-mono text-slate-200">
              {typeof result.phishing_probability === "number"
                ? (result.phishing_probability * 100).toFixed(1) + "%"
                : "—"}
            </span>
          </div>
          <div className="mt-4">
            <RiskBadge level={result.risk_level} />
          </div>
        </div>
      </div>
      <div className="mt-6 h-2 w-full rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
          style={{ width: pct }}
          aria-valuenow={result.confidence}
          aria-valuemin="0"
          aria-valuemax="1"
          role="progressbar"
        />
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Confidence reflects agreement between the engineered features and the chosen class.
      </p>
    </div>
  );
}
