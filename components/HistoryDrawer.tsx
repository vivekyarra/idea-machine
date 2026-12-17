"use client";

import { useEffect } from "react";
import { History, Trash2, X } from "lucide-react";
import { HISTORY_LIMIT, pickBestTitle, type HistoryEntry } from "@/lib/history";
import { formatRelativeTime, providerLabel } from "@/lib/utils";

interface HistoryDrawerProps {
  open: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function HistoryDrawer({
  open,
  entries,
  onClose,
  onSelect,
  onDelete,
  onClear,
}: HistoryDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClear = () => {
    if (entries.length === 0) return;
    if (window.confirm("Clear all saved generations from this browser?")) {
      onClear();
    }
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Recent generations">
      <button
        type="button"
        aria-label="Close history"
        tabIndex={-1}
        onClick={onClose}
        className="animate-fade-in absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm"
      />
      <aside className="animate-drawer-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-[#0e0e11] shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-zinc-800 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
                <History className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-100">Recent Generations</h2>
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                {entries.length}/{HISTORY_LIMIT}
              </span>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-500">
              Saved locally in this browser. Click any kit to reopen it instantly — no API call needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history drawer"
            className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900/60 p-1.5 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4">
          {entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-zinc-800 bg-zinc-900/60 text-zinc-500">
                <History className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[14px] font-semibold text-zinc-200">No launches yet</h3>
              <p className="mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-zinc-500">
                Generate your first launch kit and it will be saved here automatically — up to{" "}
                {HISTORY_LIMIT} recent ideas, stored only in this browser.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {entries.map((entry) => (
                <li key={entry.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="w-full rounded-xl border border-zinc-800 bg-[#131316] p-3.5 pr-11 text-left transition hover:border-indigo-500/40 hover:bg-[#15151a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-200">
                        {entry.request.format}
                      </span>
                      <span className="rounded-full border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 text-zinc-400">
                        {entry.demoMode ? "Demo Mode" : providerLabel(entry.provider)}
                      </span>
                      <span className="ml-auto font-mono text-zinc-500">
                        {formatRelativeTime(entry.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-snug text-zinc-100">
                      {pickBestTitle(entry.data)}
                    </p>
                    <p className="mt-1 line-clamp-1 text-[11.5px] text-zinc-500">
                      {entry.request.topic}
                    </p>
                    <p className="mt-1.5 text-[10.5px] text-zinc-600">
                      {entry.request.tone} · {entry.request.creatorName}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label="Delete saved generation"
                    title="Delete"
                    className="absolute right-2.5 top-2.5 rounded-md p-1.5 text-zinc-500 opacity-70 transition hover:bg-red-500/10 hover:text-red-300 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {entries.length > 0 && (
          <footer className="border-t border-zinc-800 px-4 py-3">
            <button
              type="button"
              onClick={handleClear}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-[12px] font-medium text-zinc-500 transition hover:border-red-500/20 hover:bg-red-500/[0.06] hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear all history
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
