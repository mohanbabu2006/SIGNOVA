import { Link } from "react-router-dom";

const features = [
  {
    number: "01",
    icon: "👋",
    title: "Sign to Text & Speech",
    description:
      "Recognise isolated Indian Sign Language signs through your webcam, convert predictions into text and hear the translated output.",
    tag: "262-sign vocabulary",
  },
  {
    number: "02",
    icon: "🎙️",
    title: "Speech & Text to Sign",
    description:
      "Convert supported speech or text into visual sign demonstrations using real recorded greeting clips.",
    tag: "9 supported greetings",
  },
  {
    number: "03",
    icon: "🔒",
    title: "Privacy Awareness",
    description:
      "Video processing happens in your browser. Landmark data handling and optional history storage are designed with privacy in mind.",
    tag: "Privacy-conscious design",
  },
];

export default function Landing() {
  return (
    <div className="space-y-16 pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950 px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-cyan-500/20 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-[100px]" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Indian Sign Language · Research Prototype
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Making communication
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              more accessible.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            SIGNOVA explores two-way communication between Indian Sign
            Language signers and non-signers using AI-powered sign recognition,
            speech and text interfaces.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/live"
              className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3"
            >
              Try Live Recognition
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/about"
              className="btn-secondary inline-flex items-center justify-center px-6 py-3"
            >
              Explore the Research
            </Link>
          </div>

          <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <p className="text-2xl font-bold text-white">262</p>
              <p className="mt-1 text-xs text-slate-400">Sign vocabulary</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">9</p>
              <p className="mt-1 text-xs text-slate-400">Greeting phrases</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">AI</p>
              <p className="mt-1 text-xs text-slate-400">Powered prototype</p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-10 right-10 hidden text-[180px] font-black leading-none text-white/[0.025] xl:block">
          S
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          What is SIGNOVA?
        </p>
        <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          Exploring a more connected world
        </h2>
        <p className="mt-4 leading-8 text-slate-400">
          Communication should be accessible to everyone. SIGNOVA is a
          research prototype that demonstrates how computer vision and
          machine learning can support selected Indian Sign Language
          communication tasks.
        </p>
      </section>

      {/* Features */}
      <section>
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Core capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Explore what SIGNOVA can do
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="card group transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{feature.icon}</span>
                <span className="text-sm font-semibold text-slate-600">
                  {feature.number}
                </span>
              </div>

              <h3 className="mt-6 text-lg font-bold text-white">
                {feature.title}
              </h3>
              <p className="mt-3 min-h-24 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>
              <span className="mt-5 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-300">
                {feature.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="card">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Simple workflow
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            From signs to communication
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            ["01", "Capture", "Use your webcam or enter text and speech."],
            ["02", "Process", "The available recognition or input pipeline processes supported content."],
            ["03", "Communicate", "View recognised text, hear speech or watch supported sign clips."],
          ].map(([number, title, description]) => (
            <div key={number} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 font-bold text-cyan-300">
                {number}
              </div>
              <h3 className="mt-4 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Limitations */}
      <section className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="text-2xl" aria-hidden="true">⚠️</span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
              Important research limitations
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">
              Understand what the prototype can and cannot do
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Indian Sign Language is a complete language with grammar
              expressed through facial expressions and body movements.
              SIGNOVA currently recognises individual signs, not complete
              ISL sentences, and does not interpret facial grammar. It has
              not been validated for everyday communication with fluent
              signers. Do not rely on it for medical, legal or emergency
              communication.
            </p>
            <Link
              to="/about"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200"
            >
              Read all limitations and research details
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-violet-500/10 px-6 py-10 text-center sm:px-10">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Experience SIGNOVA
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-400">
          Explore the live recognition experience and discover how AI can
          support selected sign language communication tasks.
        </p>
        <Link
          to="/live"
          className="btn-primary mt-6 inline-flex items-center gap-2 px-6 py-3"
        >
          Get Started
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
