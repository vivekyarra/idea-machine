"use client";

import { ClipboardCopy, FileJson, FileText, Layers } from "lucide-react";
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
import { cn, formatTimestamp, providerLabel } from "@/lib/utils";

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

const DARK_BUTTON =
  "inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-[11.5px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60";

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
    <div className="flex flex-col gap-3 border-b border-zinc-800/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
          <Layers className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-semibold leading-tight text-zinc-100">Launch Kit</p>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                demoMode
                  ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 rounded-full", demoMode ? "bg-amber-400" : "bg-emerald-400")}
              />
              {providerLabel(provider)}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
            {request.format} · {request.tone} · {formatTimestamp(generatedAt)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-2 text-[11.5px] font-semibold text-zinc-900 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] active:scale-[0.98]"
        >
          <ClipboardCopy className="h-3.5 w-3.5" />
          Copy All (YouTube Kit)
        </button>
        <button type="button" onClick={handleMarkdown} className={DARK_BUTTON}>
          <FileText className="h-3.5 w-3.5" />
          Download .md
        </button>
        <button type="button" onClick={handleJson} className={DARK_BUTTON}>
          <FileJson className="h-3.5 w-3.5" />
          Download .json
        </button>
      </div>
    </div>
  );
}
