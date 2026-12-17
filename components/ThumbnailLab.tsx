"use client";

import { Check, Copy, Image as ImageIcon, Megaphone, MessageCircle, Palette } from "lucide-react";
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
  "inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

function EngagementCard({
  icon,
  title,
  subtitle,
  text,
  onCopy,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  text: string;
  onCopy: () => void;
}) {
  return (
    <section className="flex flex-col rounded-2xl border border-zinc-800 bg-[#0d0d10] p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-500/12 text-indigo-300">
            {icon}
          </span>
          <div>
            <h4 className="text-[12.5px] font-semibold tracking-tight text-zinc-100">{title}</h4>
            <p className="text-[10.5px] text-zinc-500">{subtitle}</p>
          </div>
        </div>
        <button type="button" onClick={onCopy} className={GHOST_BUTTON} aria-label={`Copy ${title.toLowerCase()}`}>
          <Copy className="h-3 w-3" />
          Copy
        </button>
      </div>
      <p className="mt-3 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-zinc-200">{text}</p>
      <p className="mt-3 font-mono text-[10px] text-zinc-600">{text.length} characters</p>
    </section>
  );
}

export function ThumbnailLab({ kit, selectedIndex, onSelect, onCopy }: ThumbnailLabProps) {
  const concepts = kit.thumbnailConcepts;
  const safeSelected = Math.min(Math.max(selectedIndex, 0), Math.max(0, concepts.length - 1));
  const selected = concepts[safeSelected];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] leading-relaxed text-zinc-500">
          Click a concept to load it into the live YouTube preview.
        </p>
        {selected && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[10.5px] font-medium text-indigo-200">
            <ImageIcon className="h-3 w-3" />
            Previewing: {selected.conceptName}
          </span>
        )}
      </div>

      {/* Thumbnail concepts */}
      <div className="space-y-3">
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
                "cursor-pointer rounded-2xl border p-4 outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                isSelected
                  ? "border-indigo-500/60 bg-indigo-500/[0.05] shadow-[0_0_0_1px_rgba(99,102,241,0.2),0_10px_34px_-22px_rgba(99,102,241,0.9)]"
                  : "border-zinc-800 bg-[#0d0d10] hover:border-zinc-700 hover:bg-[#101013]",
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                {/* Mini thumbnail */}
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-44">
                  <ThumbnailArt
                    overlayText={concept.overlayText}
                    colorMood={concept.colorMood}
                    seed={index}
                    compact
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-white/90 backdrop-blur-sm">
                    Option {index + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-[14px] font-semibold tracking-tight text-zinc-50">
                      {concept.conceptName}
                    </h4>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        Previewing
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                      <Palette className="h-2.5 w-2.5 text-indigo-400" />
                      {concept.colorMood}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Overlay text
                  </p>
                  <p className="font-mono text-[13px] font-semibold uppercase tracking-wide text-zinc-100">
                    {concept.overlayText}
                  </p>

                  <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                    Visual composition
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                    {concept.visualComposition}
                  </p>
                </div>
              </div>

              {/* AI image prompt */}
              <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800/80 bg-black/35">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/70 px-3.5 py-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-500">
                    AI Image Prompt · Midjourney v6 / Flux / Imagen
                  </span>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onCopy(concept.aiImagePrompt, "Image prompt");
                    }}
                    className={GHOST_BUTTON}
                    aria-label={`Copy AI image prompt for ${concept.conceptName}`}
                  >
                    <Copy className="h-3 w-3" />
                    Copy Prompt
                  </button>
                </div>
                <p className="whitespace-pre-wrap break-words px-3.5 py-3 font-mono text-[11.5px] leading-relaxed text-zinc-300">
                  {concept.aiImagePrompt}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Engagement kit */}
      <div>
        <h3 className="mb-3 text-[13px] font-semibold tracking-tight text-zinc-100">
          Engagement Kit
        </h3>
        <div className="grid gap-3 lg:grid-cols-2">
          <EngagementCard
            icon={<MessageCircle className="h-3.5 w-3.5" />}
            title="Pinned Comment"
            subtitle="First comment to spark discussion"
            text={kit.pinnedComment}
            onCopy={() => onCopy(kit.pinnedComment, "Pinned comment")}
          />
          <EngagementCard
            icon={<Megaphone className="h-3.5 w-3.5" />}
            title="Community Post Teaser"
            subtitle="YouTube Community · X · Discord"
            text={kit.communityPost}
            onCopy={() => onCopy(kit.communityPost, "Community post")}
          />
        </div>
      </div>
    </div>
  );
}
