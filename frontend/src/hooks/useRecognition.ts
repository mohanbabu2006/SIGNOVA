import { useCallback, useEffect, useRef, useState } from "react";
import { api, token } from "../services/api";
import type { Candidate, SignEvent, Status } from "../types";

const MP_VERSION = "0.10.21";
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
const MP_MODEL = "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/1/holistic_landmarker.task";

/** MediaPipe Holistic result -> the numbers the server expects (x, y, z per selected landmark; null = not detected). */
export function toFrame(result: any, layout: number[]): (number | null)[] {
  const parts: [number, number, any][] = [
    [0, 468, result.faceLandmarks?.[0]], [468, 489, result.leftHandLandmarks?.[0]],
    [489, 522, result.poseLandmarks?.[0]], [522, 543, result.rightHandLandmarks?.[0]],
  ];
  const out: (number | null)[] = new Array(layout.length * 3).fill(null);
  layout.forEach((abs, i) => {
    for (const [s, e, lms] of parts) {
      if (abs >= s && abs < e) {
        const p = lms?.[abs - s];
        if (p) { out[i * 3] = +p.x.toFixed(4); out[i * 3 + 1] = +p.y.toFixed(4); out[i * 3 + 2] = +p.z.toFixed(4); }
        break;
      }
    }
  });
  return out;
}

export type ModelKey = "include262" | "greetings9";

export function useRecognition(onSign: (s: SignEvent) => void, onPause: () => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [top, setTop] = useState<Candidate[]>([]);
  const [info, setInfo] = useState({ threshold: 0, scoreType: "similarity", custom: [] as string[], mpMs: 0 });
  const [teach, setTeach] = useState<{ count: number; needed: number } | null>(null);
  const [notice, setNotice] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const ws = useRef<WebSocket | null>(null);
  const raf = useRef(0);
  const stream = useRef<MediaStream | null>(null);
  const landmarker = useRef<any>(null);
  const running = useRef(false);
  const cb = useRef({ onSign, onPause });
  cb.current = { onSign, onPause };

  const stop = useCallback(() => {
    running.current = false;
    cancelAnimationFrame(raf.current);
    ws.current?.close(); ws.current = null;
    stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null;
    if (video.current) video.current.srcObject = null;
    overlay.current?.getContext("2d")?.clearRect(0, 0, 9999, 9999);
    setStatus("idle"); setTop([]);
  }, []);
  useEffect(() => stop, [stop]);

  const start = useCallback(async (model: ModelKey) => {
    setError(""); setNotice(""); setStatus("loading");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot access a camera (it needs https or localhost).");
      const cfg = await api.config();
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 540, frameRate: 30 }, audio: false })
        .catch((e) => { throw new Error(e.name === "NotAllowedError" ? "Camera permission was denied. Allow the camera in the browser's address bar." : e.name === "NotFoundError" ? "No camera found." : `Camera error: ${e.message}`); });
      const v = video.current!;
      v.srcObject = stream.current; await v.play();
      if (!landmarker.current) {
        const { FilesetResolver, HolisticLandmarker } = await import("@mediapipe/tasks-vision");
        const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
        const make = (delegate: "GPU" | "CPU") => HolisticLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MP_MODEL, delegate }, runningMode: "VIDEO" });
        landmarker.current = await make("GPU").catch(() => make("CPU")).catch(() => {
          throw new Error("Could not load the MediaPipe hand/body model. It is downloaded from the internet on first use; check your connection.");
        });
      }
      const proto = location.protocol === "https:" ? "wss" : "ws";
      const sock = new WebSocket(`${proto}://${location.host}/ws/recognize`);
      ws.current = sock;
      await new Promise<void>((res, rej) => { sock.onopen = () => res(); sock.onerror = () => rej(new Error("Cannot reach the SIGNOVA server.")); });
      sock.onclose = () => { if (running.current) { setError("Connection to the server was lost."); stop(); } };
      sock.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === "ready") setInfo((i) => ({ ...i, threshold: m.threshold, scoreType: m.score_type, custom: m.custom_signs }));
        else if (m.type === "status") { setTop(m.top); setStatus(m.status); }
        else if (m.type === "sign") cb.current.onSign(m);
        else if (m.type === "pause") cb.current.onPause();
        else if (m.type === "enrolled_example") setTeach({ count: m.count, needed: m.needed });
        else if (m.type === "enrolled") { setTeach(null); setInfo((i) => ({ ...i, custom: m.custom_signs })); setNotice(`Learned "${m.label}".`); }
        else if (m.type === "learned") setNotice(`Correction learned for "${m.label}" (your account only).`);
        else if (m.type === "error") setNotice(m.message);
      };
      sock.send(JSON.stringify({ type: "start", model, width: v.videoWidth, height: v.videoHeight, token: token.get() }));
      running.current = true; setStatus("no_hands");
      let last = -1, lastMsg = 0;
      const loop = () => {
        if (!running.current) return;
        if (v.readyState >= 2 && v.currentTime !== last) {
          last = v.currentTime;
          const t0 = performance.now();
          const result = landmarker.current.detectForVideo(v, Math.max(Math.round(t0), lastMsg + 1));
          lastMsg = Math.max(Math.round(t0), lastMsg + 1);
          const ms = performance.now() - t0;
          if (sock.readyState === 1 && sock.bufferedAmount < 200_000)
            sock.send(JSON.stringify({ type: "frame", t: t0 / 1000, v: toFrame(result, cfg.layout_indices) }));
          draw(result, overlay.current, v);
          setInfo((i) => (Math.abs(i.mpMs - ms) > 5 ? { ...i, mpMs: Math.round(ms) } : i));
        }
        raf.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e: any) {
      stop(); setError(e.message || "Could not start.");
      setStatus("error");
    }
  }, [stop]);

  const send = (m: object) => ws.current?.readyState === 1 && ws.current.send(JSON.stringify(m));
  const reset = () => send({ type: "reset" });
  const correct = (id: number, label: string) => send({ type: "correct", id, label });
  const teachStart = (label: string) => send({ type: "enroll_start", label });
  const teachStop = () => send({ type: "enroll_stop" });
  return { status, error, top, info, teach, notice, video, overlay, start, stop, reset, correct, teachStart, teachStop, setNotice };
}

function draw(result: any, canvas: HTMLCanvasElement | null, v: HTMLVideoElement) {
  if (!canvas) return;
  canvas.width = v.videoWidth; canvas.height = v.videoHeight;
  const c = canvas.getContext("2d")!;
  c.clearRect(0, 0, canvas.width, canvas.height);
  const dot = (lms: any[] | undefined, color: string, r: number) => {
    if (!lms) return; c.fillStyle = color;
    for (const p of lms) { c.beginPath(); c.arc(p.x * canvas.width, p.y * canvas.height, r, 0, 7); c.fill(); }
  };
  dot(result.poseLandmarks?.[0]?.slice(0, 25), "#38bdf8", 4);
  dot(result.leftHandLandmarks?.[0], "#facc15", 4);
  dot(result.rightHandLandmarks?.[0], "#4ade80", 4);
}
