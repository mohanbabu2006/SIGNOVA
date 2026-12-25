import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorBox, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { signIn } = useAuth();
  const nav = useNavigate();

  const [register, setRegister] = useState(false);
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);

    try {
      await signIn(u, p, register);
      nav("/dashboard");
    } catch (x: any) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      {/* Brand section */}
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 text-4xl shadow-lg shadow-cyan-500/10">
          ðŸ¤Ÿ
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
          Welcome to <span className="text-gradient">SIGNOVA</span>
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          {register
            ? "Create your account and begin your journey."
            : "Sign in to continue your sign language journey."}
        </p>
      </div>

      {/* Authentication card */}
      <div className="card space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            {register ? "GET STARTED" : "WELCOME BACK"}
          </p>

          <h2 className="mt-2 text-2xl font-bold text-white">
            {register ? "Create an account" : "Sign in"}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {register
              ? "Enter your details to create your SIGNOVA account."
              : "Enter your credentials to access your account."}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          {/* Username */}
          <div>
            <label htmlFor="u" className="label">
              Username
            </label>

            <input
              id="u"
              className="input"
              value={u}
              onChange={(e) => setU(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              required
              minLength={3}
              maxLength={40}
              pattern="[A-Za-z0-9_.\-]+"
              title="Letters, numbers, periods, underscores and hyphens only."
            />

            <p className="mt-1 text-xs text-slate-500">
              Use letters, numbers, . _ or -
            </p>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="p" className="label">
              Password
            </label>

            <div className="relative">
              <input
                id="p"
                type={showPassword ? "text" : "password"}
                className="input pr-16"
                value={p}
                onChange={(e) => setP(e.target.value)}
                placeholder="Enter your password"
                autoComplete={
                  register ? "new-password" : "current-password"
                }
                required
                minLength={8}
                maxLength={72}
              />

              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {register && (
              <p className="mt-1 text-xs text-slate-500">
                Password must contain at least 8 characters.
              </p>
            )}
          </div>

          <ErrorBox>{err}</ErrorBox>

          {/* Submit */}
          <button
            className="btn-primary w-full py-3"
            disabled={busy}
          >
            {busy ? (
              <Spinner label="Please wait..." />
            ) : register ? (
              "Create account â†’"
            ) : (
              "Sign in â†’"
            )}
          </button>
        </form>

        {/* Toggle */}
        <div className="border-t border-white/10 pt-5 text-center">
          <p className="text-sm text-slate-400">
            {register ? "Already have an account?" : "Don't have an account?"}
          </p>

          <button
            type="button"
            className="mt-2 text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
            onClick={() => {
              setRegister(!register);
              setErr("");
              setP("");
            }}
          >
            {register ? "Sign in instead" : "Create a new account"}
          </button>
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs leading-relaxed text-slate-500">
          Your account helps you save translation history (optional)
          and maintain personal sign adjustments.
        </p>
        <p className="mt-4 text-xs font-medium tracking-widest text-slate-600">
          SIGNOVA - COMMUNICATION WITHOUT BARRIERS
        </p>
      </div>
    </div>
  );
}

