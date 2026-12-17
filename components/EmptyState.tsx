"use client";

import {
  ArrowRight,
  Hash,
  Image as ImageIcon,
  MonitorSmartphone,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";
import { STUDIO_EXAMPLES, type StudioExample } from "@/lib/examples";

interface EmptyStateProps {
  onExample: (example: StudioExample) => void;
  loading: boolean;
}

const FEATURES: Array<{ icon: LucideIcon; label: string }> = [
  { icon: Type, label: "5 scored titles" },
  { icon: MonitorSmartphone, label: "Live truncation preview" },
  { icon: ImageIcon, label: "3 AI thumbnail prompts" },
  { icon: Hash, label: "Chapters + SEO tags" },
];

export function EmptyState({ onExample, loading }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center sm:px-8 sm:py-16">
      <div className="relative mb-6">
        <div className="absolute -inset-8 rounded-full bg-indigo-500/20 blur-3xl" aria-hidden="true" />
        <div className="relative grid h-16 w-16 place-items-center rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/25 to-violet-500/10 shadow-2xl">
          <Sparkles className="h-7 w-7 text-indigo-300" />
        </div>
      </div>

      <h2 className="text-balance text-xl font-semibold tracking-tight text-zinc-50 sm:text-2xl">
        Your launch kit lands here
      </h2>
      <p className="mt-2.5 max-w-lg text-balance text-[13.5px] leading-relaxed text-zinc-400">
        Describe a song or short film premise, pick a release format and vibe, and MoonDeck returns a
        complete YouTube package — scored titles, a live truncation preview, SEO copy, and AI thumbnail
        prompts — in seconds.
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {FEATURES.map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 px-2.5 py-1 text-[11px] font-medium text-zinc-400"
          >
            <Icon className="h-3 w-3 text-indigo-400" />
            {label}
          </span>
        ))}
      </div>

      <div className="mt-9 w-full max-w-md">
        <div className="mb-3 flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
            Or start with a studio example
          </span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        <div className="space-y-2">
          {STUDIO_EXAMPLES.map((example, index) => (
            <button
              key={example.id}
              type="button"
              onClick={() => onExample(example)}
              disabled={loading}
              className="group flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-[#0d0d10] px-3.5 py-3 text-left transition hover:border-indigo-500/40 hover:bg-indigo-500/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-zinc-800 bg-zinc-900 font-mono text-[11px] text-zinc-400 transition group-hover:border-indigo-500/30 group-hover:text-indigo-300">
                0{index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium leading-snug text-zinc-100">
                  {example.label}
                </span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-zinc-500">
                  {example.blurb}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-indigo-300" />
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-zinc-600">
          One click generates the full kit — no typing needed.
        </p>
      </div>
    </div>
  );
}
