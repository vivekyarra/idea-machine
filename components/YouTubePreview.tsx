"use client";

import { useState, type ReactNode } from "react";
import {
  BatteryFull,
  MessageCircle,
  Monitor,
  MoreVertical,
  Share2,
  Signal,
  Smartphone,
  ThumbsDown,
  ThumbsUp,
  Wifi,
} from "lucide-react";
import type { ReleaseFormat } from "@/lib/schema";
import {
  DESKTOP_TITLE_LIMIT,
  LENGTH_BADGE_CLASSES,
  MOBILE_TITLE_LIMIT,
  cn,
  getInitials,
  titleLengthStatus,
  trimToWord,
  truncateTitle,
} from "@/lib/utils";
import { ThumbnailArt } from "./ThumbnailArt";

type PreviewMode = "desktop" | "mobile";

const DURATIONS: Record<ReleaseFormat, string> = {
  "AI Short Film": "3:18",
  "Music Video": "3:42",
  "Official Audio / Visualizer": "4:05",
  "Behind the Scenes": "12:48",
  "YouTube Short / Teaser": "0:58",
};

interface YouTubePreviewProps {
  title: string;
  overlayText: string;
  colorMood: string;
  conceptName?: string;
  creatorName: string;
  format: ReleaseFormat;
  seed?: number;
  pinnedComment?: string;
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-semibold text-white shadow-inner ring-1 ring-white/15",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

function PhoneStatusBar({ overlay = false }: { overlay?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between text-[10px] font-semibold text-white",
        overlay
          ? "absolute inset-x-0 top-0 z-20 px-5 pt-2.5"
          : "relative z-20 px-5 pb-1.5 pt-2.5",
      )}
    >
      <span>9:41</span>
      {!overlay && (
        <span className="absolute left-1/2 top-2 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-black" />
      )}
      <span className="flex items-center gap-1">
        <Signal className="h-3 w-3" />
        <Wifi className="h-3 w-3" />
        <BatteryFull className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}

function ShortsRailItem({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-[2px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
        {icon}
      </span>
      <span className="text-[9px] font-medium text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
        {label}
      </span>
    </div>
  );
}

interface MockProps {
  title: string;
  overlayText: string;
  colorMood: string;
  creatorName: string;
  format: ReleaseFormat;
  seed: number;
  isShort: boolean;
  pinnedComment?: string;
}

function DesktopMock({ title, overlayText, colorMood, creatorName, format, seed, isShort }: MockProps) {
  const duration = DURATIONS[format];
  const view = truncateTitle(title, DESKTOP_TITLE_LIMIT);

  if (isShort) {
    return (
      <div className="animate-fade-up flex w-full max-w-[280px] flex-col items-center">
        <div className="w-[176px]">
          <div className="relative aspect-[9/16] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10">
            <ThumbnailArt overlayText={overlayText} colorMood={colorMood} seed={seed} />
            <span className="absolute right-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
              {duration}
            </span>
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
              <div className="h-full w-[38%] bg-red-600" />
            </div>
          </div>
          <div className="mt-2.5 flex items-start gap-2">
            <Avatar name={creatorName} className="mt-0.5 h-6 w-6 text-[9px]" />
            <div className="min-w-0 flex-1">
              <h4 className="break-words text-[12.5px] font-medium leading-snug text-zinc-50">
                {view.text}
              </h4>
              <p className="mt-0.5 truncate text-[10.5px] text-zinc-400">{creatorName}</p>
              <p className="text-[10.5px] text-zinc-500">14K views • 2 hours ago</p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-[10.5px] text-zinc-600">
          Desktop home feed · Shorts shelf card
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up w-full max-w-[304px]">
      <div className="relative aspect-video overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10">
        <ThumbnailArt overlayText={overlayText} colorMood={colorMood} seed={seed} />
        <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-white backdrop-blur-sm">
          {duration}
        </span>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
          <div className="h-full w-[35%] bg-red-600" />
        </div>
      </div>
      <div className="mt-3 flex items-start gap-2.5">
        <Avatar name={creatorName} className="h-8 w-8 text-[11px]" />
        <div className="min-w-0 flex-1">
          <h4 className="break-words text-[13.5px] font-medium leading-snug text-zinc-50">
            {view.text}
          </h4>
          <p className="mt-1 truncate text-[11.5px] text-zinc-400">{creatorName}</p>
          <p className="text-[11.5px] text-zinc-500">14K views • 2 hours ago</p>
        </div>
        <MoreVertical className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
      </div>
    </div>
  );
}

function MobileMock({
  title,
  overlayText,
  colorMood,
  creatorName,
  format,
  seed,
  isShort,
  pinnedComment,
}: MockProps) {
  const duration = DURATIONS[format];
  const view = truncateTitle(title, MOBILE_TITLE_LIMIT);

  if (isShort) {
    return (
      <div className="animate-fade-up w-[272px] rounded-[2.4rem] border border-zinc-700/70 bg-[#050506] p-[7px] shadow-2xl ring-1 ring-black/80">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[2rem] bg-black">
          <div className="absolute inset-0">
            <ThumbnailArt overlayText={overlayText} colorMood={colorMood} seed={seed} />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
          <PhoneStatusBar overlay />
          <span className="absolute right-3 top-10 z-20 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
            {duration}
          </span>

          {/* action rail */}
          <div className="absolute bottom-5 right-2 z-20 flex flex-col items-center gap-3">
            <ShortsRailItem icon={<ThumbsUp className="h-4.5 w-4.5" />} label="12K" />
            <ShortsRailItem icon={<ThumbsDown className="h-4.5 w-4.5" />} label="Dislike" />
            <ShortsRailItem icon={<MessageCircle className="h-4.5 w-4.5" />} label="128" />
            <ShortsRailItem icon={<Share2 className="h-4.5 w-4.5" />} label="Share" />
          </div>

          {/* bottom meta */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-3 pr-14">
            <div className="flex items-center gap-1.5">
              <Avatar name={creatorName} className="h-6 w-6 text-[9px]" />
              <span className="truncate text-[11px] font-semibold text-white">{creatorName}</span>
              <span className="shrink-0 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold text-black">
                Subscribe
              </span>
            </div>
            <h4
              className="mt-2 break-words text-[12.5px] font-medium leading-snug text-white"
              style={{ textShadow: "0 1px 8px rgba(0,0,0,0.85)" }}
            >
              {view.text}
            </h4>
            <p className="mt-1 text-[10px] text-white/70">14K views • 2 hours ago</p>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/20">
            <div className="h-full w-[42%] bg-red-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up w-[272px] rounded-[2.4rem] border border-zinc-700/70 bg-[#050506] p-[7px] shadow-2xl ring-1 ring-black/80">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#0f0f0f]">
        <PhoneStatusBar />

        {/* player */}
        <div className="relative aspect-video w-full overflow-hidden">
          <ThumbnailArt overlayText={overlayText} colorMood={colorMood} seed={seed} />
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-white">
            {duration}
          </span>
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
            <div className="h-full w-[30%] bg-red-600" />
          </div>
        </div>

        {/* info */}
        <div className="px-3 pb-3.5 pt-2.5">
          <h4 className="break-words text-[14px] font-medium leading-snug text-zinc-50">
            {view.text}
          </h4>
          <p className="mt-1 text-[10.5px] text-zinc-400">14K views • 2 hours ago</p>

          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/90 px-2.5 py-1 text-[10px] font-medium text-zinc-200">
              <ThumbsUp className="h-3 w-3" /> 1.2K
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/90 px-2.5 py-1 text-[10px] font-medium text-zinc-200">
              <ThumbsDown className="h-3 w-3" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/90 px-2.5 py-1 text-[10px] font-medium text-zinc-200">
              <Share2 className="h-3 w-3" /> Share
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Avatar name={creatorName} className="h-7 w-7 text-[10px]" />
            <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-zinc-100">
              {creatorName}
            </span>
            <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-black">
              Subscribe
            </span>
          </div>

          {pinnedComment && (
            <div className="mt-3 rounded-xl bg-zinc-900/90 px-3 py-2.5">
              <p className="text-[9.5px] font-semibold uppercase tracking-wide text-zinc-500">
                Comments · 128
              </p>
              <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-zinc-300">
                {trimToWord(pinnedComment, 96)}
                {pinnedComment.length > 96 ? "…" : ""}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function YouTubePreview({
  title,
  overlayText,
  colorMood,
  conceptName,
  creatorName,
  format,
  seed = 0,
  pinnedComment,
}: YouTubePreviewProps) {
  const [mode, setMode] = useState<PreviewMode>("desktop");
  const isShort = format === "YouTube Short / Teaser";

  const mobileView = truncateTitle(title, MOBILE_TITLE_LIMIT);
  const desktopView = truncateTitle(title, DESKTOP_TITLE_LIMIT);
  const status = titleLengthStatus(title.length);

  const note =
    status === "good"
      ? `Fits mobile & desktop · ${title.length}/60 chars`
      : status === "warn"
        ? `${title.length} chars · mobile hides ${mobileView.hidden} char${mobileView.hidden === 1 ? "" : "s"} (60-char limit); fits desktop`
        : `${title.length} chars · mobile hides ${mobileView.hidden}, desktop hides ${desktopView.hidden} chars`;

  const modes: Array<{ id: PreviewMode; label: string; icon: typeof Monitor }> = [
    { id: "desktop", label: "Desktop", icon: Monitor },
    { id: "mobile", label: "Mobile", icon: Smartphone },
  ];

  return (
    <section
      aria-label="Live YouTube preview"
      className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d10]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <h3 className="whitespace-nowrap text-[12.5px] font-semibold tracking-tight text-zinc-100">
            Live YouTube Preview
          </h3>
        </div>
        <div
          role="tablist"
          aria-label="Preview device"
          className="flex rounded-lg border border-zinc-800 bg-[#09090b] p-0.5"
        >
          {modes.map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={cn(
                  "flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                  active
                    ? "bg-zinc-800 text-zinc-100 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="dot-grid flex min-h-[300px] items-center justify-center bg-[#08080a] px-4 py-5">
        <div key={mode} className="contents">
          {mode === "desktop" ? (
            <DesktopMock
              title={title}
              overlayText={overlayText}
              colorMood={colorMood}
              creatorName={creatorName}
              format={format}
              seed={seed}
              isShort={isShort}
            />
          ) : (
            <MobileMock
              title={title}
              overlayText={overlayText}
              colorMood={colorMood}
              creatorName={creatorName}
              format={format}
              seed={seed}
              isShort={isShort}
              pinnedComment={pinnedComment}
            />
          )}
        </div>
      </div>

      <footer className="space-y-1.5 border-t border-zinc-800/80 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-[11px] text-zinc-500">
            Thumbnail overlay:{" "}
            <span className="font-medium text-zinc-200">“{overlayText}”</span>
            {conceptName ? <span className="text-zinc-500"> · {conceptName}</span> : null}
          </p>
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-medium",
              LENGTH_BADGE_CLASSES[status],
            )}
          >
            {title.length} chars
          </span>
        </div>
        <p
          className={cn(
            "text-[11px] leading-relaxed",
            status === "good" ? "text-emerald-300/80" : status === "warn" ? "text-amber-300/90" : "text-red-300/90",
          )}
        >
          {note}
        </p>
      </footer>
    </section>
  );
}
