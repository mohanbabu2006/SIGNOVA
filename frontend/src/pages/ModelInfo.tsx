import { useEffect, useState } from "react";
import { ErrorBox, Notice, PageTitle, Spinner } from "../components/ui";
import { api } from "../services/api";
import type { ModelInfo as MI } from "../types";

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

export default function ModelInfo() {
  const [models, setModels] = useState<MI[]>([]);
  const [ev, setEv] = useState<any>(null);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState("tcn");

  useEffect(() => {
    api.models().then(setModels).catch((e) => setErr(e.message));
    api.evaluation("greetings9").then(setEv).catch((e) => setErr(e.message));
  }, []);

  const r = ev?.report;
  const labels: string[] = r ? Object.keys(r.dataset.per_class) : [];
  const modelKeys: string[] = r ? Object.keys(r.models) : [];
  const selectedModel = r?.models?.[sel] || r?.models?.[modelKeys[0]];
  const signerKeys: string[] = r?.models
    ? Object.keys(r.models[modelKeys[0]]?.per_signer_accuracy || {})
    : [];
  const clipCount = r?.dataset?.per_class
    ? Object.values(r.dataset.per_class as Record<string, number>).reduce((a, b) => a + b, 0)
    : 0;
  const signerCount = r?.dataset?.per_signer
    ? Object.keys(r.dataset.per_signer).length
    : 0;

  return (
    <div className="space-y-7">
      <PageTitle
        title="AI Models & Evaluation"
        sub="Explore SIGNOVA's recognition models and their measured performance."
      />

      <ErrorBox>{err}</ErrorBox>

      {!models.length && !err && <Spinner />}

      {/* Model overview */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Model overview
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">Recognition models</h2>
          <p className="mt-1 text-sm text-slate-400">
            Technical information about the models currently configured in SIGNOVA.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {models.map((m) => (
            <div key={m.key} className="card relative overflow-hidden">
              <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-cyan-400/10 blur-2xl" />

              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      {m.key === "include262" ? "Large vocabulary" : "Greeting vocabulary"}
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-white">
                      {m.key === "include262" ? "262-Sign Model" : "9-Greeting Model"}
                    </h3>
                  </div>
                  <span className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm font-semibold text-cyan-300">
                    {m.signs} signs
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-slate-400">Model origin</span>
                    <span className="text-right text-slate-200">{m.origin}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-slate-400">Acceptance threshold</span>
                    <span className="text-slate-200">
                      {m.threshold} ({m.score_type})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">SHA-256 checksum</span>
                    <p className="mt-1 break-all font-mono text-xs text-slate-300">
                      {m.sha256}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* External model warning */}
      <Notice tone="warn">
        The 262-sign model was trained by another author. SIGNOVA could not reproduce
        its evaluation because the full dataset was not reachable. Its reported
        figures come from the author's README: approximately 79.5% top-1 accuracy
        on unseen signers using the same recipe, and 97% on the official split,
        which is inflated because signers repeat.
      </Notice>

      {/* Evaluation results */}
      {r && (
        <>
          <section className="card">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Model evaluation
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                9-Greeting Model Comparison
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Performance comparison using signers not included in training.
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-slate-400">Recorded clips</p>
                <p className="mt-1 text-2xl font-bold text-white">{clipCount}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-slate-400">Signers</p>
                <p className="mt-1 text-2xl font-bold text-white">{signerCount}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-slate-400">Training epochs</p>
                <p className="mt-1 text-2xl font-bold text-white">{r.epochs}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs text-slate-400">Random seeds</p>
                <p className="mt-1 text-2xl font-bold text-white">{r.seeds.length}</p>
              </div>
            </div>

            <p className="mb-4 text-xs text-slate-400">
              Evaluation protocol: {r.protocol}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                    <th className="p-3">Model</th>
                    <th className="p-3">Accuracy</th>
                    <th className="p-3">± Seeds</th>
                    <th className="p-3">Macro F1</th>
                    <th className="p-3">Parameters</th>
                    <th className="p-3">CPU ms/clip</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries<any>(r.models).map(([k, m]) => (
                    <tr
                      key={k}
                      className={`border-b border-white/5 ${
                        k === r.selected ? "bg-cyan-400/[0.07]" : ""
                      }`}
                    >
                      <td className="p-3 font-semibold text-white">
                        {k}
                        {k === r.selected && (
                          <span className="ml-2 text-xs text-cyan-400">Selected</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-200">
                        {pct(m.accuracy_mean ?? m.pooled.accuracy)}
                      </td>
                      <td className="p-3 text-slate-300">
                        {m.accuracy_std_over_seeds !== undefined
                          ? pct(m.accuracy_std_over_seeds)
                          : "—"}
                      </td>
                      <td className="p-3 text-slate-200">
                        {m.pooled.f1_macro.toFixed(3)}
                      </td>
                      <td className="p-3 text-slate-300">
                        {m.parameters ?? "—"}
                      </td>
                      <td className="p-3 text-slate-300">
                        {m.cpu_latency_ms
                          ? m.cpu_latency_ms.toFixed(1)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {r.selection_note} With only 190 clips from 6 signers, differences
              of a few percentage points are within noise.
            </p>
          </section>

          {/* Per-signer accuracy */}
          <section className="card">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Generalisation test
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                Accuracy per Held-Out Signer
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Shows how each model performed on individual unseen signers.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="p-3 text-left">Model</th>
                    {signerKeys.map((s) => (
                      <th key={s} className="p-3 text-center">{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries<any>(r.models)
                    .filter(([, m]) => m.per_signer_accuracy)
                    .map(([k, m]) => (
                      <tr key={k} className="border-b border-white/5">
                        <td className="p-3 font-semibold text-white">{k}</td>
                        {signerKeys.map((s) => (
                          <td key={s} className="p-3 text-center text-slate-300">
                            {m.per_signer_accuracy[s] !== undefined
                              ? pct(m.per_signer_accuracy[s])
                              : "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Confusion matrix */}
          <section className="card">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Prediction analysis
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Confusion Matrix
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Rows represent the true sign. Columns represent predicted signs.
                </p>
              </div>

              <select
                aria-label="Select model for confusion matrix"
                className="input w-full sm:w-auto"
                value={sel}
                onChange={(e) => setSel(e.target.value)}
              >
                {modelKeys.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            {selectedModel?.pooled?.confusion_matrix && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
                <table className="text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="sticky left-0 bg-slate-950 p-2" />
                      {labels.map((l) => (
                        <th
                          key={l}
                          className="h-24 min-w-8 p-1 text-slate-400 [writing-mode:vertical-rl]"
                        >
                          {l}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedModel.pooled.confusion_matrix.map(
                      (row: number[], i: number) => (
                        <tr key={i} className="border-b border-white/5">
                          <th className="sticky left-0 whitespace-nowrap bg-slate-950 px-3 text-right font-medium text-slate-300">
                            {labels[i]}
                          </th>
                          {row.map((v, j) => (
                            <td
                              key={j}
                              className={`h-8 min-w-8 text-center ${
                                i === j
                                  ? "bg-emerald-400/20 text-emerald-300"
                                  : v
                                    ? "bg-red-400/20 font-bold text-red-300"
                                    : "text-slate-600"
                              }`}
                            >
                              {v || ""}
                            </td>
                          ))}
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-emerald-400/40" />
                Correct predictions
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-red-400/40" />
                Incorrect predictions
              </span>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
