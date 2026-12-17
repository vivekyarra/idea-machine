"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, Loader2, Sparkles, X } from "lucide-react";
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

interface InputPanelProps {
  form: StudioFormState;
  onChange: (patch: Partial<StudioFormState>) => void;
  onGenerate: () => void;
  onExample: (example: StudioExample) => void;
  loading: boolean;
  error: string | null;
  onDismissError: () => void;
}

const FIELD_LABEL = "text-[12px] font-medium text-zinc-300";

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
    <section aria-label="Studio input" className="rounded-xl border border-zinc-800/80 bg-[#111114]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onGenerate();
        }}
        className="space-y-5 p-4 sm:p-5"
        noValidate
      >
        {/* Topic */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="topic" className={FIELD_LABEL}>
              Topic
            </label>
            <span
              className={cn(
                "font-mono text-[11px]",
                topicLength > 900 ? "text-amber-400" : "text-zinc-600",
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
            placeholder="A melancholic synthwave track about an astronaut watching Earth fade from lunar orbit…"
            className="w-full resize-y rounded-lg border border-zinc-800 bg-[#0a0a0c] px-3 py-2.5 text-[13.5px] leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        {/* Format */}
        <fieldset>
          <legend className={cn(FIELD_LABEL, "mb-2")}>Format</legend>
          <div className="flex flex-wrap gap-1.5">
            {RELEASE_FORMATS.map((format) => {
              const active = form.format === format;
              return (
                <button
                  key={format}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ format })}
                  className={cn(
                    "h-7 rounded-full border px-2.5 text-[11.5px] font-medium leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                    active
                      ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-100"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  {format}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tone */}
        <fieldset>
          <legend className={cn(FIELD_LABEL, "mb-2")}>Tone</legend>
          <div className="flex flex-wrap gap-1.5">
            {TONE_VIBES.map((tone) => {
              const active = form.tone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ tone })}
                  className={cn(
                    "h-7 rounded-full border px-2.5 text-[11.5px] font-medium leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                    active
                      ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-100"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  {tone}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Optional studio context */}
        <div className="border-t border-zinc-800/70 pt-4">
          <button
            type="button"
            onClick={() => setContextOpen((open) => !open)}
            aria-expanded={contextOpen}
            aria-controls="studio-context-fields"
            className="flex w-full items-center justify-between rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <span className="flex items-center gap-2 text-[12px] font-medium text-zinc-300">
              Studio context
              {hasContext && (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-indigo-400"
                  aria-label="Custom studio context set"
                />
              )}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-zinc-600">
              Optional
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform", contextOpen && "rotate-180")}
              />
            </span>
          </button>

          {contextOpen && (
            <div
              id="studio-context-fields"
              className="animate-fade-up mt-3.5 space-y-3.5"
            >
              <div>
                <label htmlFor="creatorName" className="mb-1.5 block text-[11.5px] font-medium text-zinc-400">
                  Creator
                </label>
                <input
                  id="creatorName"
                  name="creatorName"
                  type="text"
                  maxLength={80}
                  value={form.creatorName}
                  onChange={(event) => onChange({ creatorName: event.target.value })}
                  placeholder="The Moon Devs"
                  className="w-full rounded-lg border border-zinc-800 bg-[#0a0a0c] px-3 py-2 text-[13px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
              <div>
                <label htmlFor="audienceNotes" className="mb-1.5 block text-[11.5px] font-medium text-zinc-400">
                  Audience notes
                </label>
                <textarea
                  id="audienceNotes"
                  name="audienceNotes"
                  rows={2}
                  maxLength={300}
                  value={form.audienceNotes}
                  onChange={(event) => onChange({ audienceNotes: event.target.value })}
                  placeholder="e.g. lofi study listeners, synthwave playlists"
                  className="w-full resize-none rounded-lg border border-zinc-800 bg-[#0a0a0c] px-3 py-2 text-[13px] leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="animate-fade-up flex items-start gap-2.5 rounded-lg border border-red-500/25 bg-red-500/[0.07] px-3 py-2.5 text-[12.5px] leading-relaxed text-red-200"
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

        {/* Generate */}
        <div className="space-y-3">
          <button
            type="submit"
            disabled={loading}
            className="relative flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-50 px-4 text-[13px] font-semibold text-zinc-950 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>Generate launch kit</span>
              </>
            )}
            <span
              aria-hidden="true"
              className="absolute right-3 hidden items-center gap-1 font-mono text-[10.5px] font-medium text-zinc-500 sm:flex"
            >
              ⌘↵
            </span>
          </button>

          {/* One-click examples */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[11px] text-zinc-600">Try</span>
            {STUDIO_EXAMPLES.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => onExample(example)}
                disabled={loading}
                title={example.label}
                aria-label={`Generate example: ${example.label}`}
                className="h-7 rounded-full border border-zinc-800 px-2.5 text-[11px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {example.shortName}
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
