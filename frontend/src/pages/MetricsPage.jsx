import { useEffect, useState } from "react";
import MetricsCard from "../components/MetricsCard";
import { fetchModelInfo } from "../services/api";

export default function MetricsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchModelInfo()
      .then((info) => {
        if (!cancelled) setData(info);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">Evaluation</p>
      <h1 className="mt-4 text-4xl font-bold text-white">Model metrics</h1>
      <p className="mt-4 max-w-3xl text-lg text-slate-300">
        Metrics are produced automatically when you run <code className="font-mono text-cyan-200">train_model.py</code>. They
        refresh whenever you retrain on a new CSV.
      </p>

      {error && (
        <div className="mt-8 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      )}

      {data && (
        <div className="mt-10 space-y-6">
          <MetricsCard
            title="Logistic Regression"
            metrics={data.comparison?.logistic_regression}
          />
          <MetricsCard
            title="Random Forest Classifier"
            metrics={data.comparison?.random_forest}
          />
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
            <p className="text-sm font-semibold text-emerald-200">Model chosen for deployment</p>
            <p className="mt-2 text-2xl font-bold text-white">{data.best_model}</p>
            <p className="mt-2 text-sm text-slate-400">
              The training script compares F1 scores and exports the stronger estimator to{" "}
              <span className="font-mono text-slate-200">backend/models/phishing_model.pkl</span>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
