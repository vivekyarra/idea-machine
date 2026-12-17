import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const LOADING_STEPS = [
  "Analyzing premise...",
  "Crafting CTR hooks...",
  "Designing thumbnail concepts...",
  "Writing chapters & SEO tags...",
] as const;

const TITLE_WIDTHS = ["78%", "64%", "86%", "58%", "72%"];

export function LoadingState({ step }: { step: number }) {
  const activeIndex = Math.min(Math.max(step, 0), LOADING_STEPS.length - 1);

  return (
    <div className="p-4 sm:p-5" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        {/* Titles skeleton */}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-400" />
              <p className="truncate text-[12.5px] font-medium text-zinc-200">
                {LOADING_STEPS[activeIndex]}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10.5px] text-zinc-600">
              {activeIndex + 1}/{LOADING_STEPS.length}
            </span>
          </div>

          <div className="mb-4 flex gap-1" aria-hidden="true">
            {LOADING_STEPS.map((label, index) => (
              <span
                key={label}
                className={cn(
                  "h-0.5 flex-1 rounded-full transition-colors duration-500",
                  index <= activeIndex ? "bg-indigo-500/80" : "bg-zinc-800",
                )}
              />
            ))}
          </div>

          <div className="mb-2.5 flex items-center justify-between">
            <div className="skeleton h-2.5 w-14 rounded" />
            <div className="skeleton h-2.5 w-20 rounded" />
          </div>

          <div className="space-y-2">
            {TITLE_WIDTHS.map((width, index) => (
              <div key={index} className="rounded-xl border border-zinc-800/80 bg-[#0d0d10] p-3">
                <div className="flex items-start gap-3">
                  <div className="skeleton mt-0.5 h-5 w-5 shrink-0 rounded-md" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="skeleton h-3.5 rounded" style={{ width }} />
                    <div className="flex gap-1.5">
                      <div className="skeleton h-3.5 w-14 rounded" />
                      <div className="skeleton h-3.5 w-16 rounded" />
                      <div className="skeleton h-3.5 w-12 rounded" />
                    </div>
                    <div className="skeleton h-2.5 w-4/5 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview skeleton */}
        <div className="hidden w-[340px] shrink-0 overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0d0d10] xl:block">
          <div className="flex items-center justify-between border-b border-zinc-800/70 px-4 py-2.5">
            <div className="skeleton h-2.5 w-20 rounded" />
            <div className="skeleton h-6 w-28 rounded-md" />
          </div>
          <div className="bg-[#0a0a0c] p-5">
            <div className="skeleton aspect-video w-full rounded-lg" />
            <div className="mt-4 flex gap-2.5">
              <div className="skeleton h-8 w-8 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton h-3.5 w-full rounded" />
                <div className="skeleton h-3 w-2/3 rounded" />
                <div className="skeleton h-2.5 w-1/2 rounded" />
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t border-zinc-800/70 px-4 py-3">
            <div className="skeleton h-2.5 w-4/5 rounded" />
            <div className="skeleton h-2.5 w-3/5 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
