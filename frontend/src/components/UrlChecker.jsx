import { useMemo, useState } from "react";
import { predictUrl } from "../services/api";
import FeatureList from "./FeatureList";
import ResultCard from "./ResultCard";

const SAMPLE_URLS = [
  "https://www.google.com",
  "https://github.com",
  "http://secure-login-verify-account.example.com/update",
  "http://192.168.1.1/login/verify",
  "http://paypal-security-confirm.fake-domain.com",
];

const STORAGE_KEY = "phishing_recent_checks";
const MAX_RECENT = 8;

function looksLikeUrl(input) {
  const s = input.trim().toLowerCase();
  if (!s) return false;
  if (s.startsWith("http://") || s.startsWith("https://")) return true;
  return s.includes(".");
}

function loadRecent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecent(entry, previous) {
  const next = [entry, ...previous.filter((e) => e.url !== entry.url)].slice(0, MAX_RECENT);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export default function UrlChecker() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [recent, setRecent] = useState(() => loadRecent());

  const validationMessage = useMemo(() => {
    if (!url.trim()) return "";
    if (!looksLikeUrl(url)) return "That does not look like a URL — add http(s):// or a domain with a dot.";
    return "";
  }, [url]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!looksLikeUrl(url)) {
      setError(validationMessage || "Please enter a valid URL.");
      return;
    }

    setLoading(true);
    try {
      const data = await predictUrl(url.trim());
      setResult(data);
      setRecent((prev) => saveRecent({ url: data.url, prediction: data.prediction, at: Date.now() }, prev));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function applySample(u) {
    setUrl(u);
    setError("");
    setResult(null);
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-glow"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label htmlFor="url" className="text-sm font-medium text-slate-200">
              Enter a URL to analyze
            </label>
            <input
              id="url"
              name="url"
              type="text"
              autoComplete="off"
              placeholder="https://example.com/path?query=1"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm text-white outline-none ring-cyan-500/40 transition focus:border-cyan-500 focus:ring-2"
            />
            {validationMessage && <p className="mt-2 text-sm text-amber-300">{validationMessage}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Analyzing…" : "Analyze URL"}
          </button>
        </div>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-wide text-slate-500">Sample URLs</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLE_URLS.map((u) => (
              <button
                type="button"
                key={u}
                onClick={() => applySample(u)}
                className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-left text-xs font-mono text-cyan-200 transition hover:border-cyan-500/40"
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100"
            role="alert"
          >
            {error}
          </div>
        )}
      </form>

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          Extracting features and scoring with the trained model…
        </div>
      )}

      <ResultCard result={result} />
      {result && <FeatureList features={result.features} />}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">Recent checks</h3>
          <span className="text-xs text-slate-500">Stored locally in your browser</span>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No history yet — run your first scan.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-800">
            {recent.map((item) => (
              <li key={item.at + item.url} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <p className="font-mono text-xs text-slate-300">{item.url}</p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.prediction === "Phishing"
                      ? "bg-rose-500/15 text-rose-200"
                      : "bg-emerald-500/15 text-emerald-200"
                  }`}
                >
                  {item.prediction}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
