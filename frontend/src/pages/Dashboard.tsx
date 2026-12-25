import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBox, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import type { Health, HistoryItem, ModelInfo } from "../types";

export default function Dashboard() {
  const { me } = useAuth();

  const [h, setH] = useState<Health | null>(null);
  const [m, setM] = useState<ModelInfo[]>([]);
  const [hist, setHist] = useState<HistoryItem[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([api.health(), api.models()])
      .then(([a, b]) => {
        setH(a);
        setM(b);
      })
      .catch((e) => setErr(e.message));

    if (me) api.history().then(setHist).catch(() => {});
  }, [me]);

  const features = [
    {
      title: "Live Recognition",
      subtitle: "Translate sign language using your camera.",
      icon: "◎",
      path: "/live",
      color: "from-cyan-400/20 to-blue-500/5",
      accent: "text-cyan-300",
      tag: "AI CAMERA",
    },
    {
      title: "Speech to Sign",
      subtitle: "Convert spoken words into sign language.",
      icon: "◖",
      path: "/speech-to-sign",
      color: "from-purple-500/20 to-indigo-500/5",
      accent: "text-purple-300",
      tag: "VOICE INPUT",
    },
    {
      title: "Text to Sign",
      subtitle: "Turn written text into sign language.",
      icon: "⌨",
      path: "/text-to-sign",
      color: "from-blue-500/20 to-cyan-500/5",
      accent: "text-blue-300",
      tag: "TEXT INPUT",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-indigo-500/15 via-slate-900/80 to-purple-500/10 p-7 sm:p-10">

        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
            AI-POWERED SIGN LANGUAGE PLATFORM
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {me ? `Welcome back, ${me.username}` : "Welcome to"}{" "}
            <span className="text-gradient">SIGNOVA</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Breaking communication barriers through artificial intelligence.
            Experience accessible sign language communication with SIGNOVA.
          </p>

          <Link
            to="/live"
            className="btn-primary mt-7 inline-flex shadow-glow"
          >
            Start Live Recognition <span>→</span>
          </Link>

        </div>
      </section>

      {/* Error */}
      <ErrorBox>{err}</ErrorBox>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              System overview
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              SIGNOVA at a glance
            </h2>
          </div>
        </div>

        {!h && !err ? (
          <div className="card"><Spinner label="Loading system information..." /></div>
        ) : h ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <div className="card transition hover:border-cyan-400/30">
              <p className="text-sm text-muted-foreground">Backend status</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-xl text-emerald-400">
                  ✓
                </span>
                <div>
                  <p className="text-2xl font-bold capitalize text-white">{h.status}</p>
                  <p className="text-xs text-muted-foreground">Server response</p>
                </div>
              </div>
            </div>

            <div className="card transition hover:border-cyan-400/30">
              <p className="text-sm text-muted-foreground">Recognisable signs</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-xl text-cyan-300">
                  ◇
                </span>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {m.find((x) => x.key === "include262")?.signs ?? "–"}
                  </p>
                  <p className="text-xs text-muted-foreground">Available model vocabulary</p>
                </div>
              </div>
            </div>

            <div className="card transition hover:border-purple-400/30">
              <p className="text-sm text-muted-foreground">Reference recordings</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-400/10 text-xl text-purple-300">
                  ▶
                </span>
                <div>
                  <p className="text-2xl font-bold text-white">{h.reference_signs}</p>
                  <p className="text-xs text-muted-foreground">Signs with reference recordings</p>
                </div>
              </div>
            </div>

          </div>
        ) : null}
      </section>

      {/* Features */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-400">
            Explore SIGNOVA
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Communication tools
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose how you want to communicate.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">

          {features.map((feature) => (
            <Link
              key={feature.path}
              to={feature.path}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${feature.color} p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-glow`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-4xl ${feature.accent}`}>
                  {feature.icon}
                </span>
                <span className="rounded-full border border-border bg-slate-900/50 px-3 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground">
                  {feature.tag}
                </span>
              </div>

              <h3 className="mt-7 text-lg font-bold text-white">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {feature.subtitle}
              </p>

              <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-cyan-300">
                Explore feature
                <span className="transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}

        </div>
      </section>

      {/* Recent History */}
      <section className="card">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Your activity
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Recent history
            </h2>
          </div>

          {me && (
            <Link
              to="/history"
              className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              View all →
            </Link>
          )}
        </div>

        {!me ? (
          <p className="mt-5 text-sm text-muted-foreground">
            <Link className="text-cyan-300 underline" to="/login">
              Sign in
            </Link>{" "}
            to keep your translation history. You choose whether to save.
          </p>
        ) : hist.length === 0 ? (
          <p className="mt-5 rounded-xl border border-border bg-slate-900/40 p-5 text-sm text-muted-foreground">
            Nothing saved yet. Saving is off until you enable it in Settings.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-border">
            {hist.slice(0, 5).map((i) => (
              <li
                key={i.id}
                className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm"
              >
                <span className="text-muted-foreground">{i.direction}</span>
                <span className="font-medium text-white">{i.result}</span>
              </li>
            ))}
          </ul>
        )}

      </section>

    </div>
  );
}