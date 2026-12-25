import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBox, Notice, PageTitle, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import type { HistoryItem } from "../types";

export default function History() {
  const { me, ready } = useAuth();

  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      setErr("");
      const data = await api.history();
      setItems(data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Unable to load history.");
    }
  };

  useEffect(() => {
    if (me) load();
  }, [me]);

  const deleteItem = async (id: number) => {
    if (!confirm("Delete this translation?")) return;

    try {
      await api.deleteHistory(id);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Unable to delete this record.");
    }
  };

  const deleteAll = async () => {
    if (!confirm("Are you sure you want to delete all saved history?")) return;

    try {
      await api.clearHistory();
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Unable to clear history.");
    }
  };

  if (!ready) return <Spinner />;

  if (!me) {
    return (
      <div className="space-y-5">
        <PageTitle title="Translation History" />
        <Notice>
          <Link className="underline" to="/login">
            Sign in
          </Link>{" "}
          to access your translation history.
        </Notice>
      </div>
    );
  }

  const filteredItems = (items ?? []).filter((item) => {
    const text = `${item.source} ${item.result} ${item.direction}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageTitle title="Translation History" />

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10 p-6 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-medium text-cyan-300">
            YOUR ACTIVITY
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Your translation journey
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Review and manage your previously saved translations.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-900/50 px-6 py-4">
          <p className="text-xs text-slate-400">TOTAL TRANSLATIONS</p>
          <p className="mt-1 text-3xl font-bold text-cyan-300">
            {items?.length ?? "—"}
          </p>
        </div>
      </div>

      {/* Privacy notice */}
      {!me.preferences.history_consent && (
        <Notice tone="warn">
          Saving is currently turned off. Enable history consent in{" "}
          <Link className="font-semibold underline" to="/settings">
            Settings
          </Link>{" "}
          if you want to save future translations.
        </Notice>
      )}

      <ErrorBox>{err}</ErrorBox>

      {/* Search and actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          className="input flex-1"
          placeholder="Search translations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="btn-danger"
          disabled={!items?.length}
          onClick={deleteAll}
        >
          Delete all history
        </button>
      </div>

      {/* Loading */}
      {!items ? (
        <div className="card flex min-h-48 items-center justify-center">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        /* Empty state */
        <div className="card py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl">
            ◷
          </div>

          <h3 className="mt-5 text-lg font-semibold text-white">
            No saved translations yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Your saved translations will appear here when you use SIGNOVA.
            Start by translating some signs.
          </p>

          <Link to="/live" className="btn-primary mt-6">
            Start translating
          </Link>
        </div>
      ) : filteredItems.length === 0 ? (
        /* Search empty state */
        <div className="card py-12 text-center">
          <h3 className="text-lg font-semibold text-white">
            No matching translations
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Try searching with a different word.
          </p>
        </div>
      ) : (
        /* History records */
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="card transition hover:border-cyan-400/30"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                      {item.direction}
                    </span>

                    {item.uncertain && (
                      <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs text-amber-300">
                        Uncertain result
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Input
                  </p>

                  <p className="mt-1 break-words text-base font-medium text-slate-200">
                    {item.source}
                  </p>

                  <div className="my-4 h-px bg-white/10" />

                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Translation result
                  </p>

                  <p className="mt-1 break-words text-lg font-semibold text-cyan-300">
                    {item.result}
                  </p>

                  <p className="mt-4 text-xs text-slate-500">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => deleteItem(item.id)}
                  className="btn-secondary self-start border-red-400/20 text-red-300 hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      {items && items.length > 0 && (
        <p className="text-center text-xs text-slate-500">
          Showing {filteredItems.length} of {items.length} saved translations.
        </p>
      )}
    </div>
  );
}