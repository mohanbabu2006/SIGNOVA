import { useState } from "react";
import SignOutput from "../components/SignOutput";
import { PageTitle } from "../components/ui";

const supportedPhrases = [
  "Hello",
  "How are you",
  "Thank you",
  "Good morning",
  "Good afternoon",
  "Good evening",
  "Good night",
  "Alright",
  "Pleased",
];

export default function TextToSign() {
  const [text, setText] = useState("");
  const [sent, setSent] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(text.trim());
  };

  return (
    <div className="space-y-6">
      <PageTitle
        title="Text to Sign"
        sub="Convert written words into sign language using SIGNOVA's verified sign recordings."
      />

      {/* Introduction */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-500/15 via-indigo-500/10 to-purple-500/15 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-3xl">
            ✍️
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
              Text Recognition
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Words into signs
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Enter a phrase and watch its matching sign recordings.
            </p>
          </div>
        </div>
      </div>

      {/* Input */}
      <form className="card space-y-5" onSubmit={handleSubmit}>
        <div>
          <h2 className="text-lg font-semibold text-white">
            Enter your text
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Type a phrase in English, Hindi or Marathi.
          </p>
        </div>

        <div>
          <div className="mb-2 flex justify-between">
            <label htmlFor="t" className="label mb-0">
              Your message
            </label>
            <span className="text-xs text-slate-500">
              {text.length}/500
            </span>
          </div>

          <textarea
            id="t"
            className="input min-h-36 resize-y"
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder="Hello, how are you?"
          />
        </div>

        <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Currently supported phrases
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {supportedPhrases.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => setText(phrase)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300"
              >
                {phrase}
              </button>
            ))}
          </div>

          <p className="mt-3 text-xs text-slate-500">
            These are the nine verified greeting phrases currently available.
            Other phrases may be reported as unsupported.
          </p>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-5">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setText("");
              setSent("");
            }}
          >
            Clear text
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={!text.trim()}
          >
            Generate signs →
          </button>
        </div>
      </form>

      {/* Output */}
      <div className="space-y-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            Translation output
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Sign language playback
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            View the matching recorded signs for your message.
          </p>
        </div>

        <SignOutput text={sent} direction="text-to-sign" />
      </div>
    </div>
  );
}

