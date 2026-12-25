import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "◫" },
  { to: "/live", label: "Live Recognition", icon: "◎" },
  { to: "/speech-to-sign", label: "Speech to Sign", icon: "◖" },
  { to: "/text-to-sign", label: "Text to Sign", icon: "⌨" },
  { to: "/history", label: "History", icon: "◷" },
  { to: "/model", label: "AI Models", icon: "◇" },
  { to: "/settings", label: "Settings", icon: "⚙" },
  { to: "/about", label: "About SIGNOVA", icon: "ⓘ" },
];

export default function Layout() {
  const { me, signOut } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-white focus:p-2 focus:text-black"
      >
        Skip to content
      </a>

      {/* Sidebar */}
      <aside className="z-20 flex w-full flex-col border-b border-border bg-slate-950/70 backdrop-blur-xl md:fixed md:inset-y-0 md:w-64 md:border-b-0 md:border-r">

        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-border px-6 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-xl font-black text-slate-950 shadow-glow">
            S
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide text-gradient">
              SIGNOVA
            </h1>
            <p className="text-xs text-muted-foreground">
              AI Sign Language Platform
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav aria-label="Main" className="space-y-1">

            {links.map(({ to, label, icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "border border-cyan-400/20 bg-cyan-400/10 text-cyan-300 shadow-glow"
                      : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
                  }`
                }
              >
                <span className="w-6 text-center text-lg">{icon}</span>
                <span>{label}</span>
              </NavLink>
            ))}

          </nav>

          {/* Info card */}
          <div className="mt-8 rounded-2xl border border-purple-400/20 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-4">
            <p className="text-sm font-semibold text-white">
              Breaking communication barriers
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Making sign language communication more accessible with AI.
            </p>
          </div>
        </div>

        {/* User section */}
        <div className="border-t border-border p-4">

          {me ? (
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient font-bold text-slate-950">
                {me.username?.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {me.username}
                </p>
                <p className="text-xs text-muted-foreground">
                  SIGNOVA User
                </p>
              </div>

              <button
                className="rounded-lg px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                onClick={async () => {
                  await signOut();
                  nav("/");
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn-primary w-full">
              Sign in
            </NavLink>
          )}

        </div>
      </aside>

      {/* Main content */}
      <main
        id="main"
        className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 md:ml-64"
      >
        <Outlet />
      </main>

    </div>
  );
}