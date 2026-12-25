import { PageTitle } from "../components/ui";

const sections = [
  {
    title: "What works",
    tag: "Implemented",
    color: "text-emerald-400",
    border: "border-emerald-400/20",
    items: [
      "Live recognition of isolated signs from a webcam, with low-confidence rejection, smoothing and de-duplication.",
      "A 262-sign INCLUDE vocabulary model and a 9-greeting model trained in this project and compared on unseen signers.",
      "Conservative, rule-based sentence building. It never adds an unrecognised word and flags uncertain guesses.",
      "Text and speech to sign for 9 greetings, replayed from real recordings as landmark animations.",
      "Per-user corrections and taught signs using prototype matching, stored only with consent."
    ]
  },
  {
    title: "Current limitations",
    tag: "Research limitations",
    color: "text-amber-400",
    border: "border-amber-400/20",
    items: [
      "SIGNOVA is not a complete Indian Sign Language translator. ISL grammar, facial expressions, classifiers and spatial grammar are not understood.",
      "Signs are recognised individually. There is no sentence-level ISL training dataset or sentence recognition model.",
      "Accuracy on unseen signers is substantially lower than on known signers (about 79% on 262 signs in the model author's own tests).",
      "Do not use SIGNOVA for medical, legal or emergency situations.",
      "Reverse translation currently supports only 9 greetings. Unsupported text is reported rather than invented.",
      "The system has not been validated by fluent ISL users. Training signers are students from one school in Chennai, recorded in one setting.",
      "Hindi and Marathi output is available only for fixed greeting phrases.",
      "The impact of personal adaptation on other users has not yet been measured."
    ]
  },
  {
    title: "Data and credits",
    tag: "Open source",
    color: "text-cyan-400",
    border: "border-cyan-400/20",
    items: [
      "INCLUDE dataset: Sridhar, Ganesan, Kumar and Khapra, ACM Multimedia 2020, CC BY 4.0.",
      "262-sign model and preprocessing by aJoshiG: github.com/aJoshiG/isl-recognition (MIT), trained on INCLUDE and Google's ASL data (CC BY 4.0).",
      "Greeting landmark clips extracted from INCLUDE by aju22/Real-Time-ISL-Translation; signer identities recovered by aJoshiG.",
      "Hand and body landmark detection powered by Google MediaPipe (Apache-2.0)."
    ]
  },
  {
    title: "Privacy and security",
    tag: "Privacy first",
    color: "text-violet-400",
    border: "border-violet-400/20",
    items: [
      "Camera video is processed in your browser. The server receives landmark numbers only, keeps them in memory for about 2 seconds and does not store them.",
      "Landmarks still describe body movement and can be sensitive. They are sent unencrypted if SIGNOVA runs over plain HTTP on a network.",
      "Browser speech recognition may send audio to the browser vendor. Text-to-speech runs on your device.",
      "The first camera start downloads the MediaPipe model from Google's servers."
    ]
  }
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageTitle
        title="About SIGNOVA"
        sub="Understanding the technology, research, capabilities and limitations behind our Indian Sign Language communication prototype."
      />

      <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 via-indigo-500/10 to-purple-500/10 p-7 sm:p-10">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative">
          <div className="mb-4 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300">
            OUR PROJECT
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Communication without barriers.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            SIGNOVA is a research prototype exploring how artificial
            intelligence and computer vision can support communication
            using Indian Sign Language. It combines live sign recognition,
            speech input and sign animation in one application.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
              AI & Machine Learning
            </span>
            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
              Computer Vision
            </span>
            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
              Indian Sign Language
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        {sections.map((section) => (
          <section
            key={section.title}
            className={`card flex flex-col border ${section.border} transition duration-300 hover:-translate-y-1 hover:shadow-glow`}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">
                {section.title}
              </h2>
              <span className={`rounded-full bg-white/5 px-3 py-1 text-xs font-medium ${section.color}`}>
                {section.tag}
              </span>
            </div>

            <ul className="space-y-4">
              {section.items.map((item, index) => (
                <li key={index} className="flex gap-3 text-sm leading-6 text-slate-300">
                  <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${section.color.replace("text-", "bg-")}`} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-center">
        <p className="text-sm font-semibold tracking-widest text-cyan-300">
          SIGNOVA
        </p>
        <p className="mt-2 text-sm text-slate-400">
          An ongoing research prototype built to explore accessible
          communication through technology.
        </p>
        <p className="mt-4 text-xs text-slate-600">
          COMMUNICATION WITHOUT BARRIERS
        </p>
      </section>
    </div>
  );
}
