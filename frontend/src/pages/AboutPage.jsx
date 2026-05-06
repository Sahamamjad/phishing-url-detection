export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/70">About the project</p>
      <h1 className="mt-4 text-4xl font-bold text-white">Phishing awareness, backed by ML</h1>
      <p className="mt-6 text-lg text-slate-300">
        This portfolio application demonstrates how security teams preprocess URLs into explainable
        features and feed them into classical supervised models — a pattern still common in SOC
        automation, email gateways, and education labs.
      </p>

      <div className="mt-10 space-y-8 text-slate-300">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-xl font-semibold text-white">Why phishing detection matters</h2>
          <p className="mt-3">
            Credential theft and malware delivery overwhelmingly begin with a link. Helping humans
            and systems triage suspicious URLs quickly reduces dwell time — even heuristic models teach
            the vocabulary of abuse: homoglyphs, urgency words, deceptive hosts, and obfuscated
            transports.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-xl font-semibold text-white">Responsible use</h2>
          <p className="mt-3">
            The bundled dataset is synthetic to keep the demo self-contained. Do not infer real-world
            catch rates without evaluating on labelled corpora aligned to your environment. Threat
            actors adapt quickly — combine modelling with intelligence feeds and user reporting.
          </p>
        </section>
      </div>
    </div>
  );
}
