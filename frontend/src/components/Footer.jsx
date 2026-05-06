export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-white">Education & portfolio project</p>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Rule-based features plus a trained classifier — not a replacement for enterprise threat
            feeds or professional incident response.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 text-sm text-slate-400 md:items-end">
          <p>
            Stack: <span className="font-mono text-slate-300">React · Flask · scikit-learn</span>
          </p>
          <p className="font-mono text-xs text-slate-500">© {new Date().getFullYear()} Phishing URL Lab</p>
        </div>
      </div>
    </footer>
  );
}
