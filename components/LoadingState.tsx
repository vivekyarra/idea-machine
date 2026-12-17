import { Check, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const LOADING_STEPS = [
  "Analyzing premise...",
  "Crafting CTR hooks...",
  "Designing thumbnail concepts...",
  "Writing chapters & SEO tags...",
] as const;

const TITLE_WIDTHS = ["86%", "72%", "90%", "66%", "80%"];

export function LoadingState({ step }: { step: number }) {
  const activeIndex = Math.min(Math.max(step, 0), LOADING_STEPS.length - 1);

  return (
    <div className="p-4 sm:p-5" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        {/* Left: status + title skeletons */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.06] px-4 py-4">
            <div className="flex items-center gap-2.5">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-300" />
              <p className="text-[13px] font-semibold tracking-tight text-indigo-100">
                Building your launch kit
              </p>
            </div>
            <ul className="mt-3 space-y-1.5">
              {LOADING_STEPS.map((label, index) => {
                const done = index < activeIndex;
                const active = index === activeIndex;
                return (
                  <li
                    key={label}
                    className={cn(
                      "flex items-center gap-2 text-[12px] transition-colors",
                      done
                        ? "text-emerald-300/80"
                        : active
                          ? "font-medium text-indigo-100"
                          : "text-zinc-500",
                    )}
                  >
                    {done ? (
                      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />
                    ) : active ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0 opacity-60" />
                    )}
                    {label}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-2.5">
            {TITLE_WIDTHS.map((width, index) => (
              <div
                key={index}
                className="rounded-xl border border-zinc-800 bg-[#0d0d10] p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="skeleton h-6 w-6 shrink-0 rounded-md" />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="skeleton h-4 rounded-md" style={{ width }} />
                    <div className="flex gap-1.5">
                      <div className="skeleton h-4 w-16 rounded-full" />
                      <div className="skeleton h-4 w-20 rounded-full" />
                      <div className="skeleton h-4 w-20 rounded-full" />
                    </div>
                    <div className="skeleton h-3 w-full rounded-md" />
                    <div className="skeleton h-3 w-3/5 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: preview skeleton */}
        <div className="hidden w-[340px] shrink-0 overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d10] xl:block">
          <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3.5">
            <div className="skeleton h-3.5 w-32 rounded-md" />
            <div className="skeleton h-6 w-28 rounded-lg" />
          </div>
          <div className="dot-grid bg-[#08080a] p-5">
            <div className="skeleton aspect-video w-full rounded-xl" />
            <div className="mt-4 flex gap-2.5">
              <div className="skeleton h-8 w-8 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton h-3.5 w-full rounded-md" />
                <div className="skeleton h-3 w-2/3 rounded-md" />
                <div className="skeleton h-2.5 w-1/2 rounded-md" />
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t border-zinc-800/80 px-4 py-3.5">
            <div className="skeleton h-3 w-4/5 rounded-md" />
            <div className="skeleton h-3 w-3/5 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
