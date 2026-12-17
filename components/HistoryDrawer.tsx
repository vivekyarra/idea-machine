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
      <aside className="animate-drawer-in absolute right-0 top-0 flex h-full w-full max-w-[380px] flex-col border-l border-zinc-800/80 bg-[#0e0e11] shadow-2xl">
        <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-zinc-800/70 pl-5 pr-3">
          <div className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-zinc-500" />
            <h2 className="text-[13px] font-semibold tracking-tight text-zinc-100">History</h2>
            <span className="font-mono text-[11px] text-zinc-600">
              {entries.length}/{HISTORY_LIMIT}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history drawer"
            className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain p-3">
          {entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <History className="h-5 w-5 text-zinc-600" />
              <p className="mt-3 text-[13px] font-medium text-zinc-300">No saved kits yet</p>
              <p className="mt-1 text-[12px] leading-relaxed text-zinc-600">
                Your last {HISTORY_LIMIT} launch kits stay saved in this browser.
              </p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {entries.map((entry) => (
                <li key={entry.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    title={entry.request.topic}
                    className="w-full rounded-lg border border-zinc-800/80 bg-[#0d0d10] px-3 py-2.5 pr-9 text-left transition hover:border-zinc-700 hover:bg-[#111114] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
                  >
                    <p className="line-clamp-2 text-[13px] font-medium leading-snug text-zinc-100">
                      {pickBestTitle(entry.data)}
                    </p>
                    <p className="mt-1.5 truncate text-[11px] text-zinc-500">
                      {entry.request.format} · {entry.demoMode ? "Demo Mode" : providerLabel(entry.provider)} ·{" "}
                      {formatRelativeTime(entry.createdAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label="Delete saved generation"
                    title="Delete"
                    className="absolute right-2 top-2 rounded-md p-1.5 text-zinc-600 transition hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {entries.length > 0 && (
          <footer className="shrink-0 border-t border-zinc-800/70 px-3 py-2.5">
            <button
              type="button"
              onClick={handleClear}
              className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium text-zinc-500 transition hover:bg-red-500/[0.06] hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear history
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
