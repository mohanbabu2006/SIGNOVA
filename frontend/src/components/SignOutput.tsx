import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import type { TextToSign } from "../types";
import SignPlayer from "./SignPlayer";
import { ErrorBox, Notice, Spinner } from "./ui";

export default function SignOutput({ text, direction }: { text: string; direction: "text-to-sign" | "speech-to-sign" }) {
  const { me } = useAuth();
  const [res, setRes] = useState<TextToSign | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [saved, setSaved] = useState("");
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    setRes(null); setErr(""); setSaved(""); setCurrent(0);
    if (!text.trim()) return;
    setBusy(true);
    api.textToSign(text).then(setRes).catch((e) => setErr(e.message)).finally(() => setBusy(false));
  }, [text]);
  if (!text.trim()) return null;
  if (busy) return <Spinner label="Finding signs" />;
  if (err) return <ErrorBox>{err}</ErrorBox>;
  if (!res) return null;
  const canSave = me?.preferences.history_consent;
  return (
    <section aria-live="polite" className="space-y-4">
      <Notice tone={res.status === "supported" ? "info" : "warn"}><strong className="capitalize">{res.status}.</strong> {res.notice}</Notice>
      {res.unsupported.length > 0 && <p className="text-sm">Not in the verified sign library: <strong>{res.unsupported.join(", ")}</strong></p>}
      {res.items.length > 0 && (
        <>
          <p className="text-sm text-slate-600">Sign {current + 1} of {res.items.length}: plays in order.</p>
          <ol className="flex flex-wrap gap-4">
            {res.items.map((it, i) => <li key={i} className={i === current ? "" : "opacity-60"}><SignPlayer item={it} autoplay={i === current} onDone={() => setCurrent((c) => (c === i && i + 1 < res.items.length ? i + 1 : c))} /></li>)}
          </ol>
        </>
      )}
      {canSave && <button className="btn-secondary" onClick={async () => { try { await api.saveHistory({ direction, source: text, result: res.items.map((i) => i.name).join(" → ") || "(none)", uncertain: res.status !== "supported" }); setSaved("Saved to history."); } catch (e: any) { setErr(e.message); } }}>Save to history</button>}
      {saved && <span className="ml-3 text-sm text-emerald-800">{saved}</span>}
    </section>
  );
}
