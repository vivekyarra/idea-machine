"use client";

import { Clock, Copy, Eye, FileText, Hash, Tag } from "lucide-react";
import { buildChaptersText, buildFullDescription, buildSeoTagsLine } from "@/lib/export";
import type { LaunchKit } from "@/lib/schema";
import {
  HASHTAG_DISPLAY_LIMIT,
  LENGTH_BADGE_CLASSES,
  type LengthStatus,
  cn,
} from "@/lib/utils";

interface DescriptionPanelProps {
  kit: LaunchKit;
  onCopy: (text: string, label: string) => void;
}

const GHOST_BUTTON =
  "inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

const PRIMARY_BUTTON =
  "inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-100 transition hover:border-indigo-400/60 hover:bg-indigo-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

export function DescriptionPanel({ kit, onCopy }: DescriptionPanelProps) {
  const { aboveFoldHook, body, chapters, creditsTemplate } = kit.description;
  const fullDescription = buildFullDescription(kit);
  const hashtags = kit.topHashtags.slice(0, HASHTAG_DISPLAY_LIMIT);
  const hashtagsLine = hashtags.join(" ");
  const seoTagsLine = buildSeoTagsLine(kit);
  const seoChars = seoTagsLine.length;
  const hookLength = aboveFoldHook.length;
  const hookStatus: LengthStatus = hookLength <= 140 ? "good" : hookLength <= 160 ? "warn" : "bad";
  const seoStatus: LengthStatus = seoChars <= 500 ? "good" : seoChars <= 650 ? "warn" : "bad";

  return (
    <div className="space-y-4">
      {/* Description */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d10]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-400" />
            <h3 className="text-[13px] font-semibold tracking-tight text-zinc-100">
              Structured YouTube Description
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={GHOST_BUTTON}
              onClick={() => onCopy(aboveFoldHook, "Above-fold hook")}
            >
              <Copy className="h-3 w-3" />
              Copy Hook
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={() => onCopy(fullDescription, "Full description")}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Full Description
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-5">
          {/* Above the fold hook */}
          <div className="rounded-r-xl border-l-2 border-indigo-400 bg-indigo-500/[0.07] px-4 py-3.5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
                <Eye className="h-3 w-3" />
                Above the fold · visible before “…more”
              </p>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium",
                  LENGTH_BADGE_CLASSES[hookStatus],
                )}
                title="Hooks over 160 characters risk getting cut off before '…more'"
              >
                {aboveFoldHook.length}/160 chars
              </span>
            </div>
            <p className="whitespace-pre-line text-[14px] leading-relaxed text-zinc-100">
              {aboveFoldHook}
            </p>
          </div>

          {/* Fold divider */}
          <div className="my-4 flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
              YouTube “Show more” fold
            </span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          {/* Body */}
          <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-zinc-300">{body}</p>

          {/* Chapters */}
          <div className="mt-5 rounded-xl border border-zinc-800/80 bg-black/25 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-indigo-400" />
                Suggested Timestamps / Chapters
              </p>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(buildChaptersText(kit), "Chapters")}
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
            <ul className="space-y-1.5">
              {chapters.map((chapter, index) => (
                <li key={`${chapter.time}-${index}`} className="flex items-baseline gap-3 text-[13px]">
                  <span className="w-11 shrink-0 font-mono text-[12px] font-medium text-indigo-300">
                    {chapter.time}
                  </span>
                  <span className="text-zinc-300">{chapter.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Credits */}
          <div className="mt-3 rounded-xl border border-zinc-800/80 bg-black/25 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                Studio Credits
              </p>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(creditsTemplate, "Credits")}
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-zinc-400">
              {creditsTemplate}
            </pre>
          </div>
        </div>
      </section>

      {/* Hashtags & SEO tags */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d10]">
        <header className="flex items-center gap-2 border-b border-zinc-800/80 px-4 py-3">
          <Hash className="h-4 w-4 text-indigo-400" />
          <h3 className="text-[13px] font-semibold tracking-tight text-zinc-100">
            Hashtags &amp; SEO Tags
          </h3>
        </header>

        <div className="space-y-5 p-4 sm:p-5">
          {/* Hashtags */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                  Top Hashtags
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  The first 3 appear above the video title on YouTube.
                </p>
              </div>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(hashtagsLine, "Hashtags")}
              >
                <Copy className="h-3 w-3" />
                Copy Hashtags
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 font-mono text-[12.5px] text-indigo-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="h-px bg-zinc-800/70" />

          {/* SEO tags */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                  <Tag className="h-3 w-3 text-indigo-400" />
                  YouTube Studio Tags
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {kit.seoTags.length} comma-separated tags — paste straight into YouTube Studio’s tag box.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium",
                    LENGTH_BADGE_CLASSES[seoStatus],
                  )}
                  title="YouTube allows up to 500 characters of tags"
                >
                  {seoChars}/500 chars
                </span>
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={() => onCopy(seoTagsLine, "Studio tags")}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Tags
                </button>
              </div>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {kit.seoTags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-md border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 text-[11.5px] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="rounded-xl border border-zinc-800/80 bg-black/30 px-3.5 py-3">
              <p className="mb-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-600">
                Comma-separated · ready to paste
              </p>
              <p className="break-words font-mono text-[11.5px] leading-relaxed text-zinc-400">
                {seoTagsLine}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
