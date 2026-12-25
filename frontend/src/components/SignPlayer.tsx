import { useEffect, useRef, useState } from "react";
import type { SignItem } from "../types";

const HAND = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const BODY = [[1,2],[1,3],[3,5],[2,4],[4,6]];
type P = [number, number] | null;

function drawFrame(c: CanvasRenderingContext2D, f: P[], size: number) {
  const m = (p: P): [number, number] | null => p && [size / 2 + p[0] * size * 0.2, size * 0.38 + p[1] * size * 0.2];
  c.clearRect(0, 0, size, size);
  c.lineCap = "round";
  const seg = (a: P, b: P, col: string, w: number) => { const A = m(a), B = m(b); if (!A || !B) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); };
  for (const [a, b] of BODY) seg(f[a], f[b], "#64748b", 5);
  const nose = m(f[0]); if (nose) { c.fillStyle = "#64748b"; c.beginPath(); c.arc(nose[0], nose[1] - 4, size * 0.07, 0, 7); c.stroke(); }
  for (const [off, col] of [[7, "#b45309"], [28, "#15803d"]] as const) {
    for (const [a, b] of HAND) seg(f[off + a], f[off + b], col, 3);
    for (let i = 0; i < 21; i++) { const p = m(f[off + i]); if (p) { c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], 3, 0, 7); c.fill(); } }
  }
}

/** Replays the real recorded pose/hand landmarks of one sign as a stick figure. */
export default function SignPlayer({ item, autoplay = true, onDone }: { item: SignItem; autoplay?: boolean; onDone?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(autoplay);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!; let i = 0; let id = 0; let last = 0;
    const size = ref.current!.width;
    const tick = (t: number) => {
      if (t - last >= 1000 / item.fps) {
        last = t; drawFrame(c, item.frames[i] as P[], size); i++;
        if (i >= item.frames.length) { setPlaying(false); onDone?.(); return; }
      }
      id = requestAnimationFrame(tick);
    };
    drawFrame(c, item.frames[0] as P[], size);
    if (playing) id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [item, playing, run]); // eslint-disable-line
  return (
    <figure className="w-56">
      <canvas ref={ref} width={224} height={224} role="img" aria-label={`Landmark replay of the sign for ${item.name}`} className="rounded-lg border border-slate-200 bg-white" />
      <figcaption className="mt-1 flex items-center justify-between text-sm">
        <span className="font-semibold">{item.name}</span>
        <button className="text-brand underline" onClick={() => { setRun((r) => r + 1); setPlaying(true); }}>Replay</button>
      </figcaption>
      <p className="text-xs text-slate-500">Real recording of signer {item.signer} (INCLUDE), shown as landmarks.</p>
    </figure>
  );
}
