import type { HistoryItem, Health, Me, ModelInfo, Prefs, TextToSign, Translation, VocabSign } from "../types";

const TOKEN_KEY = "signova.token";
export const token = {
  get: () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ } },
  clear: () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } },
};

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export function errorText(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d?.msg ?? "Invalid input").join("; ");
  return "Something went wrong.";
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const t = token.get();
  if (t) headers.Authorization = `Bearer ${t}`;
  let res: Response;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Cannot reach the SIGNOVA server. Is the backend running?");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, errorText(data.detail));
  return data as T;
}

export const api = {
  register: (username: string, password: string) => call<{ token: string; username: string }>("POST", "/api/auth/register", { username, password }),
  login: (username: string, password: string) => call<{ token: string; username: string }>("POST", "/api/auth/login", { username, password }),
  logout: () => call<void>("POST", "/api/auth/logout"),
  me: () => call<Me>("GET", "/api/auth/me"),
  setPrefs: (p: Prefs) => call<Prefs>("PUT", "/api/auth/preferences", p),
  deleteAccount: () => call<void>("DELETE", "/api/auth/me"),
  health: () => call<Health>("GET", "/api/health"),
  models: () => call<ModelInfo[]>("GET", "/api/models"),
  evaluation: (key: string) => call<{ reproduced_by_signova: boolean; report: any }>("GET", `/api/models/${key}/evaluation`),
  signs: () => call<VocabSign[]>("GET", "/api/signs"),
  config: () => call<{ layout_indices: number[] }>("GET", "/api/recognition/config"),
  signToText: (tokens: { label: string; name: string; score: number | null }[], language: string, score_type: string) =>
    call<Translation>("POST", "/api/translate/sign-to-text", { tokens, language, score_type }),
  textToSign: (text: string) => call<TextToSign>("POST", "/api/translate/text-to-sign", { text }),
  history: () => call<HistoryItem[]>("GET", "/api/history"),
  saveHistory: (h: { direction: string; source: string; result: string; uncertain: boolean }) => call<{ id: number }>("POST", "/api/history", h),
  deleteHistory: (id: number) => call<void>("DELETE", `/api/history/${id}`),
  clearHistory: () => call<void>("DELETE", "/api/history"),
  feedback: (f: { model: string; predicted: string; corrected: string; confidence: number }) => call<{ saved: boolean }>("POST", "/api/feedback", f),
  profiles: () => call<{ id: number; label: string; examples: number; updated_at: string }[]>("GET", "/api/adaptation"),
  deleteProfile: (id: number) => call<void>("DELETE", `/api/adaptation/${id}`),
};
