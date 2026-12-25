import { useState } from "react";
import SignOutput from "../components/SignOutput";
import { ErrorBox, Notice, PageTitle } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useDictation } from "../hooks/useSpeech";

const LANGS = [
  ["en-IN", "English (India)"],
  ["hi-IN", "हिन्दी"],
  ["mr-IN", "मराठी"],
];

export default function SpeechToSign() {
  const { me } = useAuth();
  const [lang, setLang] = useState(
    me?.preferences.speech_language ?? "en-IN"
  );

  const d = useDictation(lang);
  const [submitted, setSubmitted] = useState("");

  return (
    <div className="space-y-6">
      <PageTitle
        title="Speech to Sign"
        sub="Convert spoken words into sign language. Speak, review your transcript, and see the matching recorded signs."
      />

      {!d.supported && (
        <Notice tone="warn">
          Speech recognition is not supported in this browser. Please use
          Chrome or Edge, or try the Text to Sign page.
        </Notice>
      )}

      {/* Introduction */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-indigo-500/15 via-cyan-500/10 to-purple-500/15 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-3xl">
            🎙️
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
              Speech Recognition
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Let your voice become signs
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Speak naturally in your preferred language and SIGNOVA will
              find matching recorded signs.
            </p>
          </div>
        </div>
      </div>

      {/* Main speech card */}
      <div className="card space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Voice input
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Select a language and start speaking.
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              d.listening
                ? "border-red-400/30 bg-red-400/10 text-red-300"
                : "border-slate-400/20 bg-slate-400/10 text-slate-400"
            }`}
          >
            {d.listening ? "● Listening..." : "● Microphone inactive"}
          </span>
        </div>

        {/* Language selector */}
        <div className="max-w-sm">
          <label htmlFor="lang" className="label">
            Spoken language
          </label>

          <select
            id="lang"
            className="input"
            value={lang}
            disabled={d.listening}
            onChange={(e) => setLang(e.target.value as "en-IN" | "hi-IN" | "mr-IN")}
          >
            {LANGS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Microphone controls */}
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-6 text-center">
          <div
            className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full border text-4xl transition ${
              d.listening
                ? "animate-pulse border-red-400/50 bg-red-400/10 shadow-lg shadow-red-500/10"
                : "border-cyan-400/20 bg-cyan-400/10"
            }`}
          >
            🎤
          </div>

          <h3 className="mt-5 text-lg font-semibold text-white">
            {d.listening
              ? "Listening to your voice"
              : "Ready to listen"}
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            {d.listening
              ? "Speak clearly. Your words will appear below."
              : "Press the button below to start speech recognition."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {d.listening ? (
              <button
                className="btn-danger"
                onClick={() => d.stop()}
              >
                ■ Stop microphone
              </button>
            ) : (
              <button
                className="btn-primary"
                disabled={!d.supported}
                onClick={() => {
                  setSubmitted("");
                  d.start();
                }}
              >
                🎙 Start microphone
              </button>
            )}
          </div>
        </div>

        <ErrorBox>{d.error}</ErrorBox>

        {/* Transcript */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="tr" className="label mb-0">
              Speech transcript
            </label>

            <span className="text-xs text-slate-500">
              {d.text.length} characters
            </span>
          </div>

          <textarea
            id="tr"
            className="input min-h-36 resize-y"
            value={d.listening ? d.text + d.interim : d.text}
            readOnly={d.listening}
            onChange={(e) => d.setText(e.target.value)}
            placeholder={
              d.listening
                ? "Listening... Your speech will appear here."
                : "Your recognized speech will appear here. You can also type or correct the transcript."
            }
          />

          <p className="mt-2 text-xs text-slate-500">
            You can edit the transcript after stopping the microphone.
          </p>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <button
            className="btn-secondary"
            disabled={d.listening || !d.text}
            onClick={() => {
              d.setText("");
              setSubmitted("");
            }}
          >
            Clear transcript
          </button>

          <button
            className="btn-primary"
            disabled={d.listening || !d.text.trim()}
            onClick={() => setSubmitted(d.text)}
          >
            Show matching signs →
          </button>
        </div>

        {/* Privacy */}
        <div className="rounded-xl border border-amber-400/10 bg-amber-400/5 p-4">
          <p className="text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-amber-300">
              Privacy notice:
            </span>{" "}
            Speech recognition uses your browser's built-in service.
            Chrome and Edge may send audio to their respective service
            providers. SIGNOVA itself does not receive or store your raw
            microphone audio.
          </p>
        </div>
      </div>

      {/* Sign output */}
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            Translation output
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Matching sign language
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Your matching recorded signs will appear below.
          </p>
        </div>

        <SignOutput
          text={submitted}
          direction="speech-to-sign"
        />
      </div>
    </div>
  );
}


