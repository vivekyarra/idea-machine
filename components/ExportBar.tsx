"use client";

import { Check, ClipboardCopy, FileJson, FileText } from "lucide-react";
import { downloadFile } from "@/lib/clipboard";
import {
  JSON_FILENAME,
  MARKDOWN_FILENAME,
  buildJsonExport,
  buildMarkdownBrief,
  buildYouTubeKitText,
  type ExportMeta,
} from "@/lib/export";
import type { GenerateRequest, LaunchKit } from "@/lib/schema";
import { cn, providerLabel } from "@/lib/utils";

interface ExportBarProps {
  kit: LaunchKit;
  request: GenerateRequest;
  provider: string;
  demoMode: boolean;
  generatedAt: string;
  selectedTitleIndex: number;
  selectedThumbIndex: number;
  onCopy: (text: string, label: string) => void;
  onNotify: (message: string) => void;
}

const GHOST_BUTTON =
  "inline-flex h-7 items-center gap-1.5 rounded-md border border-zinc-800 px-2 text-[11.5px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-800/70 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

export function ExportBar({
  kit,
  request,
  provider,
  demoMode,
  generatedAt,
  selectedTitleIndex,
  selectedThumbIndex,
  onCopy,
  onNotify,
}: ExportBarProps) {
  const meta: ExportMeta = {
    request,
    provider,
    demoMode,
    generatedAt,
    selectedTitleIndex,
    selectedThumbIndex,
  };

  const handleCopyAll = () => {
    onCopy(buildYouTubeKitText(kit, selectedTitleIndex), "YouTube kit");
  };

  const handleMarkdown = () => {
    downloadFile(MARKDOWN_FILENAME, buildMarkdownBrief(kit, meta), "text/markdown");
    onNotify(`${MARKDOWN_FILENAME} downloaded`);
  };

  const handleJson = () => {
    downloadFile(JSON_FILENAME, buildJsonExport(kit, meta), "application/json");
    onNotify(`${JSON_FILENAME} downloaded`);
  };

  return (
    <div className="flex items-center gap-1.5">
      <span
        title={demoMode ? "Demo Mode — no API key configured" : `Generated with ${providerLabel(provider)}`}
        className="mr-1.5 hidden items-center gap-1.5 text-[11px] font-medium text-zinc-500 sm:inline-flex"
      >
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-full", demoMode ? "bg-amber-400" : "bg-emerald-400")}
        />
        {providerLabel(provider)}
      </span>

      <button
        type="button"
        onClick={handleCopyAll}
        title="Copy full YouTube kit"
        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 text-[11.5px] font-semibold text-zinc-900 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] active:scale-[0.98]"
      >
        <ClipboardCopy className="h-3.5 w-3.5" />
        Copy all
      </button>
      <button
        type="button"
        onClick={handleMarkdown}
        title="Download Markdown brief"
        aria-label="Download Markdown brief (.md)"
        className={GHOST_BUTTON}
      >
        <FileText className="h-3.5 w-3.5" />
        .md
      </button>
      <button
        type="button"
        onClick={handleJson}
        title="Download JSON"
        aria-label="Download JSON (.json)"
        className={GHOST_BUTTON}
      >
        <FileJson className="h-3.5 w-3.5" />
        .json
      </button>
    </div>
  );
}

/** Static label shown in the toolbar while the sample kit is on screen. */
export function SampleTag() {
  return (
    <span className="inline-flex items-center gap-1.5 pr-1 text-[11px] font-medium text-zinc-500">
      <Check className="h-3 w-3 text-indigo-400" aria-hidden="true" />
      Sample output
    </span>
  );
}
