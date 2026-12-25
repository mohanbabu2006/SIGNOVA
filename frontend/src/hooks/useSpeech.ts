import { useEffect, useRef, useState } from "react";

/** Text-to-speech with play / pause / resume / stop, using the browser's speech engine (runs on the device). */
export function useSpeak() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [noVoice, setNoVoice] = useState(false);
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported]);
  const play = (text: string, lang: string) => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    setNoVoice(voices.length > 0 && !voices.some((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2))));
    u.onend = u.onerror = () => setState("idle");
    window.speechSynthesis.speak(u);
    setState("playing");
  };
  const pause = () => { window.speechSynthesis.pause(); setState("paused"); };
  const resume = () => { window.speechSynthesis.resume(); setState("playing"); };
  const stop = () => { window.speechSynthesis.cancel(); setState("idle"); };
  return { supported, state, noVoice, play, pause, resume, stop };
}

type SR = any;
/** Speech-to-text with the browser's SpeechRecognition. In Chrome/Edge the audio is processed by the browser vendor's cloud service. */
export function useDictation(lang: string) {
  const Ctor: SR = typeof window !== "undefined" ? (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition : undefined;
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<SR>(null);
  const start = () => {
    if (!Ctor) return;
    setError(""); setText(""); setInterim("");
    const r = new Ctor();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    r.onresult = (e: any) => {
      let fin = "", tmp = "";
      for (let i = 0; i < e.results.length; i++) (e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (tmp += e.results[i][0].transcript));
      setText(fin); setInterim(tmp);
    };
    r.onerror = (e: any) => setError(
      e.error === "not-allowed" ? "Microphone permission was denied. Allow it in the browser's address bar." :
      e.error === "no-speech" ? "No speech heard. Try again." :
      e.error === "network" ? "Speech recognition needs an internet connection." : `Speech recognition error: ${e.error}`);
    r.onend = () => setListening(false);
    rec.current = r; r.start(); setListening(true);
  };
  const stop = () => rec.current?.stop();
  useEffect(() => () => rec.current?.abort?.(), []);
  return { supported: !!Ctor, listening, text, interim, error, start, stop, setText };
}
