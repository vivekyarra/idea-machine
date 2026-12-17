"use client";

import { Check, Copy, Gauge } from "lucide-react";
import type { TitleOption } from "@/lib/schema";
import {
  LENGTH_BADGE_CLASSES,
  SCORE_BADGE_CLASSES,
  SCORE_BAR_CLASSES,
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
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold tracking-tight text-zinc-100">
            Scored Title Options
          </h3>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Click any title to load it into the live preview
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-[10.5px] font-medium text-zinc-400">
          <Gauge className="h-3 w-3 text-indigo-400" />
          {titles.length} variants
        </span>
      </div>

      <ol className="space-y-2.5">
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
                  "group relative cursor-pointer rounded-xl border p-3.5 outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                  selected
                    ? "border-indigo-500/60 bg-indigo-500/[0.07] shadow-[0_0_0_1px_rgba(99,102,241,0.2),0_10px_34px_-20px_rgba(99,102,241,0.9)]"
                    : "border-zinc-800 bg-[#0d0d10] hover:border-zinc-700 hover:bg-[#101013]",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md font-mono text-[11px] font-semibold transition",
                      selected ? "bg-indigo-500 text-white" : "bg-zinc-800/80 text-zinc-400",
                    )}
                    aria-hidden="true"
                  >
                    {selected ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[15px] font-medium leading-snug tracking-[-0.01em] text-zinc-50">
                      {option.title}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono font-medium",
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
                      <span className="rounded-full border border-zinc-700/70 bg-zinc-800/50 px-2 py-0.5 font-medium text-zinc-300">
                        {option.angle}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono font-medium",
                          SCORE_BADGE_CLASSES[scoreStatus],
                        )}
                        title="Predicted click-through strength (0–100)"
                      >
                        CTR {option.ctrScore}
                        <span className="h-1 w-7 overflow-hidden rounded-full bg-white/10">
                          <span
                            className={cn("block h-full rounded-full", SCORE_BAR_CLASSES[scoreStatus])}
                            style={{ width: `${Math.min(100, Math.max(0, option.ctrScore))}%` }}
                          />
                        </span>
                      </span>
                      {isTopPick && (
                        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">
                          Top pick
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-400">{option.rationale}</p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Copy title: ${option.title}`}
                    title="Copy title"
                    onClick={(event) => {
                      event.stopPropagation();
                      onCopy(option.title, "Title");
                    }}
                    className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2 text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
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
