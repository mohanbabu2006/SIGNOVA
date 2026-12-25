import type { ReactNode } from "react";

export const Spinner = ({ label = "Loading" }: { label?: string }) => (
  <span role="status" className="inline-flex items-center gap-2 text-sm text-slate-600">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand" />{label}…
  </span>
);
export const ErrorBox = ({ children }: { children: ReactNode }) => children ? (
  <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{children}</div>) : null;
export const Notice = ({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) => children ? (
  <div className={`rounded-lg border px-4 py-3 text-sm ${tone === "warn" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-sky-300 bg-sky-50 text-sky-900"}`}>{children}</div>) : null;
export const PageTitle = ({ title, sub }: { title: string; sub?: string }) => (
  <div className="mb-6"><h1 className="text-2xl font-bold">{title}</h1>{sub && <p className="mt-1 max-w-3xl text-slate-600">{sub}</p>}</div>);

export function Confidence({ value, threshold }: { value: number; threshold?: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const ok = threshold === undefined || value >= threshold;
  return (
    <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Confidence" className="relative h-3 w-full rounded-full bg-slate-200">
      <div className={`h-3 rounded-full ${ok ? "bg-emerald-700" : "bg-amber-600"}`} style={{ width: `${pct}%` }} />
      {threshold !== undefined && <div className="absolute top-[-3px] h-[18px] w-0.5 bg-ink" style={{ left: `${threshold * 100}%` }} title="acceptance threshold" />}
    </div>
  );
}
