"use client";

import { Copy } from "lucide-react";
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
  "inline-flex h-7 items-center gap-1.5 rounded-md border border-zinc-800 px-2 text-[11.5px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-800/70 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

const PRIMARY_BUTTON =
  "inline-flex h-7 items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 text-[11.5px] font-semibold text-zinc-900 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d10] active:scale-[0.98]";

const MICRO_LABEL = "text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500";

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
      <section className="overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0d0d10]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/70 px-4 py-2.5">
          <h3 className="text-[12.5px] font-semibold tracking-tight text-zinc-100">Description</h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className={GHOST_BUTTON}
              onClick={() => onCopy(aboveFoldHook, "Above-fold hook")}
              aria-label="Copy above-fold hook"
            >
              <Copy className="h-3 w-3" />
              Hook
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={() => onCopy(fullDescription, "Full description")}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy description
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-5">
          {/* Hook above the fold */}
          <div className="rounded-r-lg border-l-2 border-indigo-400 bg-indigo-500/[0.06] py-3 pl-3.5 pr-3">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className={cn(MICRO_LABEL, "text-indigo-300")}>Above the fold</p>
              <span
                className={cn(
                  "inline-flex items-center rounded-md border px-1.5 py-px font-mono text-[10.5px] font-medium",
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

          {/* Fold */}
          <div className="my-4 flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-zinc-800/80" />
            <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">
              “Show more” fold
            </span>
            <div className="h-px flex-1 bg-zinc-800/80" />
          </div>

          {/* Body */}
          <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-zinc-300">{body}</p>

          {/* Chapters */}
          <div className="mt-5 border-t border-zinc-800/70 pt-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <p className={MICRO_LABEL}>Chapters</p>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(buildChaptersText(kit), "Chapters")}
                aria-label="Copy chapters"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
            <ul className="space-y-1.5">
              {chapters.map((chapter, index) => (
                <li key={`${chapter.time}-${index}`} className="flex items-baseline gap-3 text-[13px]">
                  <span className="w-10 shrink-0 font-mono text-[12px] font-medium text-indigo-300/90">
                    {chapter.time}
                  </span>
                  <span className="text-zinc-300">{chapter.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Credits */}
          <div className="mt-5 border-t border-zinc-800/70 pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className={MICRO_LABEL}>Credits</p>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(creditsTemplate, "Credits")}
                aria-label="Copy credits"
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
      <section className="overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0d0d10]">
        <header className="flex items-center gap-2 border-b border-zinc-800/70 px-4 py-2.5">
          <h3 className="text-[12.5px] font-semibold tracking-tight text-zinc-100">
            Hashtags &amp; SEO tags
          </h3>
        </header>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Hashtags */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className={MICRO_LABEL}>Top hashtags</p>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() => onCopy(hashtagsLine, "Hashtags")}
                aria-label="Copy hashtags"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-indigo-500/10 px-2 py-1 font-mono text-[12px] text-indigo-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="h-px bg-zinc-800/70" />

          {/* SEO tags */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className={MICRO_LABEL}>YouTube Studio tags</p>
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md border px-1.5 py-px font-mono text-[10.5px] font-medium",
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
                  aria-label="Copy Studio tags"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy tags
                </button>
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-black/25 px-3 py-2.5">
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
