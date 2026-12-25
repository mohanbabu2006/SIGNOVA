import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Confidence, ErrorBox, Notice, PageTitle, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useRecognition, type ModelKey } from "../hooks/useRecognition";
import { useSpeak } from "../hooks/useSpeech";
import { api } from "../services/api";
import type { SignEvent, Translation, VocabSign } from "../types";

const SPEECH = [
  ["en", "en-IN", "English"],
  ["hi", "hi-IN", "हिन्दी (fixed greetings only)"],
  ["mr", "mr-IN", "मराठी (fixed greetings only)"],
] as const;

const STATUS: Record<string, string> = {
  idle: "Camera off",
  loading: "Starting camera...",
  no_hands: "Waiting for hands",
  signing: "Reading a sign",
  uncertain: "Unsure – no sign shown",
  error: "Error",
};

export default function Live() {
  const { me } = useAuth();

  const [model, setModel] = useState<ModelKey>("include262");
  const [signs, setSigns] = useState<SignEvent[]>([]);
  const [lang, setLang] = useState<"en" | "hi" | "mr">("en");
  const [tr, setTr] = useState<Translation | null>(null);
  const [trErr, setTrErr] = useState("");
  const [vocab, setVocab] = useState<VocabSign[]>([]);
  const [fix, setFix] = useState<number | null>(null);
  const [teachName, setTeachName] = useState("");
  const [rec, setRec] = useState(0);
  const [saved, setSaved] = useState("");

  const speech = useSpeak();

  const rt = useRecognition(
    (s) => setSigns((a) => [...a, s]),
    () =>
      setSigns((a) => [
        ...a,
        { id: -1, label: "|", name: "|", score: 1, custom: false, top: [] },
      ])
  );

  const scoreType = model === "include262" ? "similarity" : "probability";
  const words = useMemo(() => signs.filter((s) => s.id !== -1), [signs]);
  const last = words.at(-1);

  useEffect(() => {
    api.signs().then(setVocab).catch(() => {});
  }, []);

  useEffect(() => {
    if (!words.length) {
      setTr(null);
      return;
    }

    api
      .signToText(
        words.map((s) => ({
          label: s.label,
          name: s.name,
          score: s.score,
        })),
        lang,
        scoreType
      )
      .then((r) => {
        setTr(r);
        setTrErr("");
      })
      .catch((e) => setTrErr(e.message));
  }, [words, lang, scoreType]);

  const labelsForModel =
    model === "greetings9" ? vocab.filter((v) => v.has_reference) : vocab;

  const correct = async (s: SignEvent, label: string) => {
    const v = vocab.find((x) => x.label === label);
    if (!v) return;

    setSigns((a) =>
      a.map((x) =>
        x.id === s.id
          ? { ...x, label: v.label, name: v.name, score: 1, custom: false }
          : x
      )
    );

    setFix(null);

    if (me) {
      api
        .feedback({
          model,
          predicted: s.label,
          corrected: v.label,
          confidence: s.score,
        })
        .catch(() => {});

      if (model === "include262") rt.correct(s.id, v.label);
    }
  };

  const teachRecord = () => {
    if (!teachName.trim()) return;

    rt.teachStart(teachName.trim());
    setRec(3);

    let n = 3;

    const id = setInterval(() => {
      n--;
      setRec(n);

      if (n <= 0) {
        clearInterval(id);
        rt.teachStop();
      }
    }, 1000);
  };

  const clear = () => {
    setSigns([]);
    setTr(null);
    rt.reset();
    speech.stop();
    setSaved("");
  };

  const speakLang = SPEECH.find((s) => s[0] === lang)![1];
  const running = rt.status !== "idle" && rt.status !== "error";
  const threshold = rt.info.threshold;

  return (
    <div className="space-y-7">
      <PageTitle
        title="Live sign recognition"
        sub="Use your camera to recognise sign language and convert gestures into text and speech."
      />

      {/* Privacy information */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3">
        <span className="text-xl">🔒</span>
        <p className="text-sm text-slate-300">
          Your video stays in this browser. Only landmark numbers are sent to
          the server.
        </p>
        <span className="ml-auto rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Privacy protected
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        {/* CAMERA SECTION */}
        <section className="space-y-4" aria-label="Camera">
          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Live camera</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Position your hands inside the camera frame.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  running
                    ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                    : "border border-slate-600 bg-slate-800 text-slate-400"
                }`}
              >
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-current" />
                {STATUS[rt.status]}
              </span>
            </div>

            {/* Video preview */}
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-glow">
              <video
                ref={rt.video}
                className="h-full w-full -scale-x-100 object-cover"
                muted
                playsInline
                aria-label="Camera preview"
              />

              <canvas
                ref={rt.overlay}
                className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover"
                aria-hidden
              />

              {!running && (
                <div className="absolute inset-0 grid place-items-center bg-slate-950/70 text-center">
                  <div>
                    {rt.status === "loading" ? (
                      <Spinner label="Starting camera and AI model" />
                    ) : (
                      <>
                        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 text-3xl">
                          ◎
                        </div>
                        <p className="font-semibold text-white">
                          Camera is currently off
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Start the camera to begin recognition.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {running && (
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-emerald-400/30 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </div>
              )}
            </div>

            {/* Camera controls */}
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <label htmlFor="model" className="label">
                  Recognition model
                </label>

                <select
                  id="model"
                  className="input"
                  value={model}
                  disabled={running}
                  onChange={(e) => {
                    setModel(e.target.value as ModelKey);
                    clear();
                  }}
                >
                  <option value="include262">
                    262 signs – pretrained, third party
                  </option>
                  <option value="greetings9">
                    9 greetings – trained here
                  </option>
                </select>
              </div>

              <div className="flex items-end">
                {running ? (
                  <button
                    className="btn-secondary w-full sm:w-auto"
                    onClick={rt.stop}
                  >
                    Stop camera
                  </button>
                ) : (
                  <button
                    className="btn-primary w-full sm:w-auto"
                    onClick={() => rt.start(model)}
                    disabled={rt.status === "loading"}
                  >
                    Start camera
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-400" aria-live="polite">
              {running && `Hand tracking: ${rt.info.mpMs} ms/frame`}
            </p>

            <ErrorBox>{rt.error}</ErrorBox>
            <Notice>{rt.notice}</Notice>
          </div>

          {/* PREDICTIONS */}
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-white">AI predictions</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Current best matching signs
                </p>
              </div>
              <span className="rounded-lg bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                AI Analysis
              </span>
            </div>

            {rt.top.length > 0 ? (
              <ul className="space-y-4">
                {rt.top.map((c) => {
                  const v = c.similarity ?? c.probability;

                  return (
                    <li key={c.label}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-medium text-slate-200">
                          {c.name}
                        </span>
                        <span className="font-semibold text-cyan-300">
                          {(v * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Confidence value={v} threshold={threshold} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 py-8 text-center">
                <p className="text-2xl">✧</p>
                <p className="mt-2 text-sm text-slate-300">
                  Waiting for sign predictions
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Start the camera and show a sign.
                </p>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-slate-500">
              A sign is accepted only above the marked threshold and when it
              repeats in 3 consecutive checks ({rt.info.scoreType}).
            </p>
          </div>
        </section>

        {/* RESULTS SECTION */}
        <section className="space-y-4" aria-label="Recognition results">
          {/* RECOGNISED SIGNS */}
          <div className="card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white">Recognised signs</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Your detected gesture sequence
                </p>
              </div>

              <span className="rounded-lg bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-300">
                {words.length} signs
              </span>
            </div>

            {words.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 py-8 text-center">
                <p className="text-2xl">☝</p>
                <p className="mt-2 text-sm text-slate-300">
                  No signs recognised yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Your recognised signs will appear here.
                </p>
              </div>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-2">
                {signs.map((s, i) =>
                  s.id === -1 ? (
                    <li
                      key={i}
                      aria-hidden
                      className="self-center text-cyan-400"
                    >
                      |
                    </li>
                  ) : (
                    <li
                      key={i}
                      className="min-w-28 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3"
                    >
                      <div className="font-semibold text-white">
                        {s.name}
                        {s.custom && (
                          <span className="ml-1 rounded bg-purple-400/10 px-1 text-xs text-purple-300">
                            yours
                          </span>
                        )}
                      </div>

                      <div className="mt-2">
                        <Confidence
                          value={s.score}
                          threshold={threshold || undefined}
                        />
                      </div>

                      <div className="mt-1 text-xs text-slate-400">
                        {(s.score * 100).toFixed(0)}% confidence
                      </div>

                      {fix === s.id ? (
                        <select
                          autoFocus
                          aria-label="Correct sign"
                          className="input mt-2"
                          defaultValue=""
                          onChange={(e) =>
                            e.target.value && correct(s, e.target.value)
                          }
                          onBlur={() => setFix(null)}
                        >
                          <option value="">Choose correct sign...</option>
                          {labelsForModel.map((v) => (
                            <option key={v.label} value={v.label}>
                              {v.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <button
                          className="mt-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                          onClick={() => setFix(s.id)}
                        >
                          Correct sign
                        </button>
                      )}
                    </li>
                  )
                )}
              </ul>
            )}

            {last && (
              <div className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3">
                <p className="text-xs text-slate-400">Latest recognition</p>
                <p className="mt-1 font-semibold text-emerald-300">
                  {last.name}
                  <span className="ml-2 text-xs">
                    {(last.score * 100).toFixed(0)}%
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* TRANSLATION */}
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white">Translated sentence</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Convert recognised signs into language
                </p>
              </div>

              <select
                aria-label="Output language"
                className="input w-auto max-w-full"
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
              >
                {SPEECH.map((s) => (
                  <option key={s[0]} value={s[0]}>
                    {s[2]}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 min-h-32 rounded-xl border border-indigo-400/20 bg-indigo-400/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Translation output
              </p>

              <ErrorBox>{trErr}</ErrorBox>

              <p
                className="mt-4 text-xl font-semibold leading-relaxed text-white"
                aria-live="polite"
              >
                {tr?.text || (
                  <span className="text-slate-500">
                    Your translated sentence will appear here...
                  </span>
                )}
              </p>

              {tr && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-300">
                  {tr.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* SPEECH CONTROLS */}
            <div className="mt-4 flex flex-wrap gap-2">
              {speech.state === "playing" ? (
                <button className="btn-secondary" onClick={speech.pause}>
                  Pause
                </button>
              ) : speech.state === "paused" ? (
                <button className="btn-primary" onClick={speech.resume}>
                  Resume
                </button>
              ) : (
                <button
                  className="btn-primary"
                  disabled={!tr?.text || !speech.supported}
                  onClick={() =>
                    speech.play(tr!.text.replace(/[\[\]]/g, ""), speakLang)
                  }
                >
                  ▶ Speak
                </button>
              )}

              {speech.state !== "idle" && (
                <button className="btn-secondary" onClick={speech.stop}>
                  Stop
                </button>
              )}

              <button
                className="btn-secondary"
                disabled={!tr?.text}
                onClick={() =>
                  navigator.clipboard
                    .writeText(tr!.text)
                    .then(() => setSaved("Copied successfully."))
                }
              >
                Copy text
              </button>

              {me?.preferences.history_consent && (
                <button
                  className="btn-secondary"
                  disabled={!tr?.text}
                  onClick={() =>
                    api
                      .saveHistory({
                        direction: "sign-to-text",
                        source: tr!.gloss.join(" "),
                        result: tr!.text,
                        uncertain: tr!.uncertain,
                      })
                      .then(() => setSaved("Saved to history."))
                      .catch((e) => setSaved(e.message))
                  }
                >
                  Save history
                </button>
              )}

              <button className="btn-secondary" onClick={clear}>
                Clear
              </button>
            </div>

            {speech.noVoice && (
              <p className="mt-3 text-xs text-amber-300">
                This device has no voice for the chosen language; the browser
                may read it with another voice.
              </p>
            )}

            <p
              className="mt-3 text-xs text-emerald-300"
              aria-live="polite"
            >
              {saved}
            </p>
          </div>

          {/* TEACH A NEW SIGN */}
          {model === "include262" && (
            <div className="card">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-400/10 text-xl">
                  ✧
                </div>
                <div>
                  <h2 className="font-bold text-white">Teach a new sign</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Personalise recognition with your own signs.
                  </p>
                </div>
              </div>

              {!me || !me.preferences.adaptation_consent ? (
                <p className="mt-4 text-sm leading-6 text-slate-400">
                  {!me ? (
                    <>
                      <Link
                        className="text-cyan-300 underline"
                        to="/login"
                      >
                        Sign in
                      </Link>{" "}
                      and{" "}
                    </>
                  ) : (
                    ""
                  )}
                  turn on Personal sign adaptation in{" "}
                  <Link
                    className="text-cyan-300 underline"
                    to="/settings"
                  >
                    Settings
                  </Link>{" "}
                  to teach signs and learn from corrections. Only a small
                  numeric summary is stored, never video.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-sm leading-6 text-slate-400">
                    Start the camera, enter a sign name, then record the sign
                    for 3 seconds.
                  </p>

                  <input
                    className="input"
                    aria-label="Name of the new sign"
                    placeholder="Name, e.g. Namaste"
                    value={teachName}
                    onChange={(e) => setTeachName(e.target.value)}
                    maxLength={80}
                  />

                  <button
                    className="btn-primary w-full"
                    disabled={!running || !teachName.trim() || rec > 0}
                    onClick={teachRecord}
                  >
                    {rec > 0 ? `Recording ${rec}...` : "Record new example"}
                  </button>

                  {rt.teach && (
                    <p className="text-sm text-cyan-300">
                      Examples recorded: {rt.teach.count} of {rt.teach.needed}
                    </p>
                  )}

                  {rt.info.custom.length > 0 && (
                    <p className="text-sm text-purple-300">
                      Your signs: {rt.info.custom.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}