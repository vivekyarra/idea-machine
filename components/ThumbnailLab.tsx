"use client";

import { Check, Copy } from "lucide-react";
import type { LaunchKit } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { ThumbnailArt } from "./ThumbnailArt";

interface ThumbnailLabProps {
  kit: LaunchKit;
  selectedIndex: number;
  onSelect: (index: number) => void;
  onCopy: (text: string, label: string) => void;
}

const GHOST_BUTTON =
  "inline-flex h-7 items-center gap-1.5 rounded-md border border-zinc-800 px-2 text-[11.5px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-800/70 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

const MICRO_LABEL = "text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500";

function EngagementCard({
  title,
  text,
  onCopy,
}: {
  title: string;
  text: string;
  onCopy: () => void;
}) {
  return (
    <section className="flex flex-col rounded-xl border border-zinc-800/80 bg-[#0d0d10] p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className={MICRO_LABEL}>{title}</h4>
        <button type="button" onClick={onCopy} className={GHOST_BUTTON} aria-label={`Copy ${title.toLowerCase()}`}>
          <Copy className="h-3 w-3" />
          Copy
        </button>
      </div>
      <p className="mt-2.5 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-zinc-300">{text}</p>
    </section>
  );
}

export function ThumbnailLab({ kit, selectedIndex, onSelect, onCopy }: ThumbnailLabProps) {
  const concepts = kit.thumbnailConcepts;
  const safeSelected = Math.min(Math.max(selectedIndex, 0), Math.max(0, concepts.length - 1));

  return (
    <div className="space-y-4">
      {/* Concepts */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3 className={MICRO_LABEL}>Thumbnail concepts</h3>
          <span className="text-[11px] text-zinc-600">Click to preview</span>
        </div>

        <div className="space-y-2.5">
          {concepts.map((concept, index) => {
            const isSelected = index === safeSelected;
            return (
              <div
                key={`${index}-${concept.conceptName}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Preview thumbnail concept: ${concept.conceptName} with overlay text ${concept.overlayText}`}
                onClick={() => onSelect(index)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(index);
                  }
                }}
                className={cn(
                  "group cursor-pointer rounded-xl border p-3.5 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                  isSelected
                    ? "border-indigo-500/50 bg-indigo-500/[0.05]"
                    : "border-zinc-800/80 bg-[#0d0d10] hover:border-zinc-700/80 hover:bg-[#101013]",
                )}
              >
                <div className="flex flex-col gap-3.5 sm:flex-row">
                  {/* Mini thumbnail */}
                  <div className="relative aspect-video w-full shrink-0 self-start overflow-hidden rounded-lg ring-1 ring-white/10 sm:w-48">
                    <ThumbnailArt
                      overlayText={concept.overlayText}
                      colorMood={concept.colorMood}
                      seed={index}
                      compact
                    />
                    <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-white/90 backdrop-blur-sm">
                      {index + 1}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center gap-2">
                      <h4 className="truncate text-[13.5px] font-semibold tracking-tight text-zinc-50">
                        {concept.conceptName}
                      </h4>
                      {isSelected && (
                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-indigo-500/15 px-1.5 py-px text-[10px] font-semibold text-indigo-200"
                          aria-label="Selected for preview"
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          Previewing
                        </span>
                      )}
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-zinc-500">
                        {concept.colorMood}
                      </span>
                    </div>

                    <p className="mt-2 text-[12px] text-zinc-500">
                      Overlay{" "}
                      <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wide text-zinc-200">
                        {concept.overlayText}
                      </span>
                    </p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                      {concept.visualComposition}
                    </p>
                  </div>
                </div>

                {/* AI image prompt */}
                <div className="mt-3.5 overflow-hidden rounded-lg border border-zinc-800/80 bg-black/25">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-800/70 px-3 py-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                      AI image prompt
                    </span>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onCopy(concept.aiImagePrompt, "Image prompt");
                      }}
                      className={cn(GHOST_BUTTON, "h-6 border-transparent px-1.5")}
                      aria-label={`Copy AI image prompt for ${concept.conceptName}`}
                    >
                      <Copy className="h-3 w-3" />
                      Copy prompt
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap break-words px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-zinc-400">
                    {concept.aiImagePrompt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Engagement */}
      <div>
        <h3 className={cn(MICRO_LABEL, "mb-2.5")}>Engagement</h3>
        <div className="grid gap-2.5 lg:grid-cols-2">
          <EngagementCard
            title="Pinned comment"
            text={kit.pinnedComment}
            onCopy={() => onCopy(kit.pinnedComment, "Pinned comment")}
          />
          <EngagementCard
            title="Community post"
            text={kit.communityPost}
            onCopy={() => onCopy(kit.communityPost, "Community post")}
          />
        </div>
      </div>
    </div>
  );
}
