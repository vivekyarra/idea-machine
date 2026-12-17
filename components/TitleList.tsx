"use client";

import { Check, Copy } from "lucide-react";
import type { TitleOption } from "@/lib/schema";
import {
  LENGTH_BADGE_CLASSES,
  SCORE_BAR_CLASSES,
  SCORE_TEXT_CLASSES,
  cn,
  ctrScoreStatus,
  titleLengthStatus,
} from "@/lib/utils";

interface TitleListProps {
  titles: TitleOption[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onCopy: (text: string, label: string) => void;
}

export function TitleList({ titles, selectedIndex, onSelect, onCopy }: TitleListProps) {
  const bestScore = Math.max(...titles.map((t) => t.ctrScore));
  const safeSelected = Math.min(Math.max(selectedIndex, 0), Math.max(0, titles.length - 1));

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
          Titles
        </h3>
        <span className="text-[11px] text-zinc-600">Click to preview</span>
      </div>

      <ol className="space-y-2">
        {titles.map((option, index) => {
          const selected = index === safeSelected;
          const length = option.title.length;
          const lengthStatus = titleLengthStatus(length);
          const scoreStatus = ctrScoreStatus(option.ctrScore);
          const isTopPick = option.ctrScore === bestScore;

          return (
            <li key={`${index}-${option.title}`}>
              <div
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`Preview title ${index + 1}: ${option.title}`}
                onClick={() => onSelect(index)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(index);
                  }
                }}
                className={cn(
                  "group cursor-pointer rounded-xl border p-3 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                  selected
                    ? "border-indigo-500/50 bg-indigo-500/[0.06]"
                    : "border-zinc-800/80 bg-[#0d0d10] hover:border-zinc-700/80 hover:bg-[#101013]",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md font-mono text-[10.5px] font-semibold transition-colors",
                      selected ? "bg-indigo-500 text-white" : "bg-zinc-800/80 text-zinc-500",
                    )}
                    aria-hidden="true"
                  >
                    {selected ? <Check className="h-3 w-3" strokeWidth={3} /> : index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[14px] font-medium leading-snug tracking-[-0.01em] text-zinc-50">
                      {option.title}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-500">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-1.5 py-px font-mono text-[10.5px] font-medium",
                          LENGTH_BADGE_CLASSES[lengthStatus],
                        )}
                        title={
                          lengthStatus === "good"
                            ? "Fits mobile (≤ 60 chars)"
                            : lengthStatus === "warn"
                              ? "Truncates on mobile (61–70 chars)"
                              : "Truncates on mobile and desktop (> 70 chars)"
                        }
                      >
                        {length} chars
                      </span>
                      <span>{option.angle}</span>
                      <span aria-hidden="true" className="text-zinc-700">
                        ·
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium",
                          SCORE_TEXT_CLASSES[scoreStatus],
                        )}
                        title="Predicted click-through strength (0–100)"
                      >
                        <span className="h-1 w-6 overflow-hidden rounded-full bg-white/10">
                          <span
                            className={cn("block h-full rounded-full", SCORE_BAR_CLASSES[scoreStatus])}
                            style={{ width: `${Math.min(100, Math.max(0, option.ctrScore))}%` }}
                          />
                        </span>
                        CTR {option.ctrScore}
                      </span>
                      {isTopPick && (
                        <span className="font-medium text-emerald-400/90">Top pick</span>
                      )}
                    </div>

                    <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-500">
                      {option.rationale}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Copy title: ${option.title}`}
                    title="Copy title"
                    onClick={(event) => {
                      event.stopPropagation();
                      onCopy(option.title, "Title");
                    }}
                    className="shrink-0 rounded-md p-1.5 text-zinc-600 opacity-100 transition hover:bg-zinc-800 hover:text-zinc-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
