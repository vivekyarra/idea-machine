"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Aperture,
  ArrowUpRight,
  AudioLines,
  ChevronDown,
  Clapperboard,
  Film,
  FlaskConical,
  Heart,
  Loader2,
  Smartphone,
  Sparkles,
  Wand2,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { STUDIO_EXAMPLES, type StudioExample } from "@/lib/examples";
import { RELEASE_FORMATS, TONE_VIBES, type ReleaseFormat, type ToneVibe } from "@/lib/schema";
import { cn } from "@/lib/utils";

export interface StudioFormState {
  topic: string;
  format: ReleaseFormat;
  tone: ToneVibe;
  creatorName: string;
  audienceNotes: string;
}

export const DEFAULT_FORM_STATE: StudioFormState = {
  topic: "",
  format: "AI Short Film",
  tone: "Cinematic & Atmospheric",
  creatorName: "The Moon Devs",
  audienceNotes: "",
};

const FORMAT_ICONS: Record<ReleaseFormat, LucideIcon> = {
  "AI Short Film": Film,
  "Music Video": Clapperboard,
  "Official Audio / Visualizer": AudioLines,
  "Behind the Scenes": Aperture,
  "YouTube Short / Teaser": Smartphone,
};

const TONE_ICONS: Record<ToneVibe, LucideIcon> = {
  "Cinematic & Atmospheric": Sparkles,
  "High-Curiosity / Viral": Zap,
  "Raw & Emotional": Heart,
  "Experimental / Avant-Garde": FlaskConical,
};

interface InputPanelProps {
  form: StudioFormState;
  onChange: (patch: Partial<StudioFormState>) => void;
  onGenerate: () => void;
  onExample: (example: StudioExample) => void;
  loading: boolean;
  error: string | null;
  onDismissError: () => void;
}

export function InputPanel({
  form,
  onChange,
  onGenerate,
  onExample,
  loading,
  error,
  onDismissError,
}: InputPanelProps) {
  const [contextOpen, setContextOpen] = useState(false);
  const topicLength = form.topic.length;
  const hasContext = form.creatorName.trim() !== "The Moon Devs" || form.audienceNotes.trim().length > 0;

  return (
    <section
      aria-label="Studio input"
      className="rounded-2xl border border-zinc-800 bg-[#111114] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
    >
      <header className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-semibold tracking-tight text-zinc-100">Studio Input</h2>
        </div>
        <span className="hidden items-center gap-1 text-[11px] text-zinc-500 sm:inline-flex">
          <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            ⌘/Ctrl
          </kbd>
          <span>+</span>
          <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            ↵
          </kbd>
        </span>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onGenerate();
        }}
        className="space-y-5 p-5"
        noValidate
      >
        {/* Example chips */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Try a studio example
            </span>
            <span className="text-[10px] text-zinc-600">1 click · full kit</span>
          </div>
          <div className="space-y-1.5">
            {STUDIO_EXAMPLES.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => onExample(example)}
                disabled={loading}
                className="group flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#0d0d10] px-3 py-2.5 text-left transition hover:border-indigo-500/40 hover:bg-indigo-500/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-medium text-zinc-200 group-hover:text-zinc-50">
                    {example.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-zinc-500">
                    {example.format} · {example.tone}
                  </span>
                </span>
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-zinc-600" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-600 transition group-hover:text-indigo-300" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-zinc-800/70" />

        {/* Topic */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="topic" className="text-[12px] font-semibold text-zinc-200">
              Topic / Premise
            </label>
            <span
              className={cn(
                "font-mono text-[11px]",
                topicLength > 900 ? "text-amber-400" : "text-zinc-500",
              )}
            >
              {topicLength}/1000
            </span>
          </div>
          <textarea
            id="topic"
            name="topic"
            rows={5}
            maxLength={1000}
            value={form.topic}
            onChange={(event) => onChange({ topic: event.target.value })}
            placeholder="e.g. A melancholic synthwave track about an astronaut watching Earth fade from lunar orbit…"
            className="w-full resize-y rounded-xl border border-zinc-800 bg-[#0b0b0e] px-3.5 py-3 text-[13.5px] leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
            aria-describedby="topic-hint"
          />
          <p id="topic-hint" className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
            Describe the song, story, or video idea in a sentence or two. The more specific the world,
            the sharper the packaging.
          </p>
        </div>

        {/* Release format */}
        <fieldset>
          <legend className="mb-2 text-[12px] font-semibold text-zinc-200">Release Format</legend>
          <div className="grid grid-cols-2 gap-1.5">
            {RELEASE_FORMATS.map((format) => {
              const Icon = FORMAT_ICONS[format];
              const active = form.format === format;
              const wide = format === "YouTube Short / Teaser";
              return (
                <button
                  key={format}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ format })}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium leading-tight transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                    wide && "col-span-2",
                    active
                      ? "border-indigo-500/60 bg-indigo-500/10 text-indigo-100 shadow-[0_0_0_1px_rgba(99,102,241,0.22)]"
                      : "border-zinc-800 bg-[#0d0d10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  <Icon
                    className={cn("h-3.5 w-3.5 shrink-0", active ? "text-indigo-300" : "text-zinc-500")}
                  />
                  <span>{format}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tone */}
        <fieldset>
          <legend className="mb-2 text-[12px] font-semibold text-zinc-200">Tone / Vibe</legend>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {TONE_VIBES.map((tone) => {
              const Icon = TONE_ICONS[tone];
              const active = form.tone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ tone })}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium leading-tight transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                    active
                      ? "border-indigo-500/60 bg-indigo-500/10 text-indigo-100 shadow-[0_0_0_1px_rgba(99,102,241,0.22)]"
                      : "border-zinc-800 bg-[#0d0d10] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  <Icon
                    className={cn("h-3.5 w-3.5 shrink-0", active ? "text-indigo-300" : "text-zinc-500")}
                  />
                  <span>{tone}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Studio context (collapsible) */}
        <div className="rounded-xl border border-zinc-800 bg-[#0d0d10]">
          <button
            type="button"
            onClick={() => setContextOpen((open) => !open)}
            aria-expanded={contextOpen}
            aria-controls="studio-context-fields"
            className="flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <span className="flex items-center gap-2 text-[12px] font-semibold text-zinc-300">
              Studio Context
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-wide text-zinc-500">
                Optional
              </span>
              {hasContext && (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-indigo-400"
                  aria-label="Custom studio context set"
                />
              )}
            </span>
            <ChevronDown
              className={cn("h-4 w-4 text-zinc-500 transition-transform", contextOpen && "rotate-180")}
            />
          </button>

          {contextOpen && (
            <div
              id="studio-context-fields"
              className="animate-fade-up space-y-3.5 border-t border-zinc-800/80 px-3.5 pb-3.5 pt-3.5"
            >
              <div>
                <label htmlFor="creatorName" className="mb-1.5 block text-[11.5px] font-medium text-zinc-400">
                  Artist / Director Name
                </label>
                <input
                  id="creatorName"
                  name="creatorName"
                  type="text"
                  maxLength={80}
                  value={form.creatorName}
                  onChange={(event) => onChange({ creatorName: event.target.value })}
                  placeholder="The Moon Devs"
                  className="w-full rounded-lg border border-zinc-800 bg-[#0b0b0e] px-3 py-2 text-[13px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="audienceNotes" className="mb-1.5 block text-[11.5px] font-medium text-zinc-400">
                  Target Audience / Mood Keywords
                </label>
                <textarea
                  id="audienceNotes"
                  name="audienceNotes"
                  rows={2}
                  maxLength={300}
                  value={form.audienceNotes}
                  onChange={(event) => onChange({ audienceNotes: event.target.value })}
                  placeholder="e.g. lofi study listeners, Blade Runner fans, synthwave playlists"
                  className="w-full resize-none rounded-lg border border-zinc-800 bg-[#0b0b0e] px-3 py-2 text-[13px] leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
                />
                <p className="mt-1 text-right font-mono text-[10.5px] text-zinc-600">
                  {form.audienceNotes.length}/300
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="animate-fade-up flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-3.5 py-3 text-[12.5px] leading-relaxed text-red-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="min-w-0 flex-1">{error}</p>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss error"
              className="shrink-0 rounded-md p-0.5 text-red-300/70 transition hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Generate CTA */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="group relative flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-sm font-semibold text-white shadow-[0_10px_34px_-10px_rgba(99,102,241,0.75)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating launch kit…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate Launch Kit</span>
                <span className="absolute right-3.5 hidden items-center gap-1 sm:flex">
                  <kbd className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/80">
                    ⌘/Ctrl
                  </kbd>
                  <kbd className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/80">
                    ↵
                  </kbd>
                </span>
              </>
            )}
          </button>
          <p className="mt-2.5 text-center text-[11px] leading-relaxed text-zinc-500">
            No API key configured? MoonDeck switches to Demo Mode automatically.
          </p>
        </div>
      </form>
    </section>
  );
}
