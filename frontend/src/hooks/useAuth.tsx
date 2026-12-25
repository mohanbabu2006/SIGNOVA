import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, token } from "../services/api";
import type { Me, Prefs } from "../types";

interface Auth {
  me: Me | null; ready: boolean;
  signIn: (u: string, p: string, register: boolean) => Promise<void>;
  signOut: () => Promise<void>; setPrefs: (p: Prefs) => Promise<void>; refresh: () => Promise<void>;
}
const Ctx = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => {
    if (!token.get()) { setMe(null); return; }
    try { setMe(await api.me()); } catch { token.clear(); setMe(null); }
  }, []);
  useEffect(() => { refresh().finally(() => setReady(true)); }, [refresh]);
  const signIn = async (u: string, p: string, register: boolean) => {
    const r = await (register ? api.register(u, p) : api.login(u, p));
    token.set(r.token);
    await refresh();
  };
  const signOut = async () => { try { await api.logout(); } catch { /* token may already be invalid */ } token.clear(); setMe(null); };
  const setPrefs = async (p: Prefs) => { await api.setPrefs(p); await refresh(); };
  return <Ctx.Provider value={{ me, ready, signIn, signOut, setPrefs, refresh }}>{children}</Ctx.Provider>;
}
export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error("AuthProvider missing"); return c; };
