import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorBox, Notice, PageTitle } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { api, token } from "../services/api";
import type { Prefs } from "../types";

export default function Settings() {
  const { me, setPrefs, signOut } = useAuth();
  const nav = useNavigate();

  const [profiles, setProfiles] = useState<{ id: number; label: string; examples: number }[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (me) api.profiles().then(setProfiles).catch(() => {});
  }, [me]);

  if (!me) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <PageTitle title="Settings" sub="Manage your SIGNOVA preferences and privacy." />
        <div className="card text-center">
          <p className="text-slate-300">Sign in to manage your account settings.</p>
          <Link className="btn-primary mt-5 inline-flex" to="/login">Sign in</Link>
        </div>
      </div>
    );
  }

  const p = me.preferences;

  const change = async (patch: Partial<Prefs>) => {
    setErr("");
    setMsg("");
    try {
      await setPrefs({ ...p, ...patch });
      setMsg("Your settings have been saved successfully.");
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageTitle
        title="Settings"
        sub="Manage your language, privacy preferences, personal sign adaptation and account data."
      />

      <div className="flex flex-wrap gap-3">
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3">
          <p className="text-xs text-slate-400">ACCOUNT</p>
          <p className="mt-1 font-semibold text-white">{me.username}</p>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3">
          <p className="text-xs text-slate-400">Taught signs</p>
          <p className="mt-1 font-semibold text-white">{profiles.length}</p>
        </div>
      </div>

      {err && <ErrorBox>{err}</ErrorBox>}
      {msg && (
        <p aria-live="polite" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
          {msg}
        </p>
      )}

      <section className="card space-y-6">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">Preferences</div>
          <h2 className="text-xl font-bold text-white">Language settings</h2>
          <p className="mt-1 text-sm text-slate-400">Choose your preferred language for speech input.</p>
        </div>

        <div>
          <label htmlFor="sl" className="label">Speech language</label>
          <select
            id="sl"
            className="input max-w-md"
            value={p.speech_language}
            onChange={(e) => change({ speech_language: e.target.value as Prefs["speech_language"] })}
          >
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="mr-IN">मराठी</option>
          </select>
        </div>
      </section>

      <section className="card space-y-6">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet-400">Privacy controls</div>
          <h2 className="text-xl font-bold text-white">Your consent preferences</h2>
          <p className="mt-1 text-sm text-slate-400">You control which personal features SIGNOVA can store and use.</p>
        </div>

        <label className="flex cursor-pointer gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
            checked={p.history_consent}
            onChange={(e) => change({ history_consent: e.target.checked })}
          />
          <span>
            <strong className="text-white">Save translation history</strong>
            <span className="mt-1 block text-sm leading-6 text-slate-400">
              Stores the text of translations you choose to save. Camera video and body landmarks are never stored as translation history.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
            checked={p.adaptation_consent}
            onChange={(e) => change({ adaptation_consent: e.target.checked })}
          />
          <span>
            <strong className="text-white">Personal sign adaptation</strong>
            <span className="mt-1 block text-sm leading-6 text-slate-400">
              Allows you to teach new signs and improve recognition using your corrections. Numeric summaries are stored per sign for your account only. They do not modify the shared AI model or affect other users.
            </span>
          </span>
        </label>
      </section>

      <section className="card space-y-5">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">Personal learning</div>
          <h2 className="text-xl font-bold text-white">Your taught signs</h2>
          <p className="mt-1 text-sm text-slate-400">Manage the sign examples you have taught SIGNOVA.</p>
        </div>

        {profiles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
            <p className="text-slate-400">You haven't taught any signs yet.</p>
            <p className="mt-2 text-xs text-slate-500">Your personal sign examples will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-white/10">
            {profiles.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold text-white">{x.label}</p>
                  <p className="mt-1 text-xs text-slate-400">{x.examples} examples</p>
                </div>
                <button
                  className="btn-secondary border-red-400/20 text-red-300 hover:bg-red-400/10"
                  onClick={async () => {
                    if (confirm(`Delete the taught sign "${x.label}"?`)) {
                      try {
                        await api.deleteProfile(x.id);
                        setProfiles(await api.profiles());
                        setMsg("Taught sign deleted.");
                      } catch (e: any) {
                        setErr(e.message);
                      }
                    }
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-5">
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-amber-400">Data management</div>
          <h2 className="text-xl font-bold text-white">Manage your data</h2>
          <p className="mt-1 text-sm text-slate-400">Choose what you want to remove from your account.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div>
            <p className="font-semibold text-white">Delete saved history</p>
            <p className="mt-1 text-sm text-slate-400">Permanently remove your saved translation history.</p>
          </div>
          <button
            className="btn-secondary"
            onClick={async () => {
              if (confirm("Delete all saved history?")) {
                try {
                  await api.clearHistory();
                  setMsg("History deleted successfully.");
                } catch (e: any) {
                  setErr(e.message);
                }
              }
            }}
          >
            Delete history
          </button>
        </div>

        <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4">
          <p className="font-semibold text-red-300">Delete account permanently</p>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            This permanently deletes your account and everything stored for it. This action cannot be undone.
          </p>
          <button
            className="btn-danger mt-4"
            onClick={async () => {
              if (confirm("Permanently delete your account and everything stored for it?")) {
                try {
                  await api.deleteAccount();
                  token.clear();
                  await signOut();
                  nav("/");
                } catch (e: any) {
                  setErr(e.message);
                }
              }
            }}
          >
            Delete my account
          </button>
        </div>
      </section>

      <p className="pb-4 text-center text-xs text-slate-500">
        Your privacy matters. Review the <Link to="/about" className="text-cyan-400 hover:underline">SIGNOVA privacy information</Link>.
      </p>
    </div>
  );
}
