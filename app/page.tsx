"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, History, Moon } from "lucide-react";
import { DescriptionPanel } from "@/components/DescriptionPanel";
import { ExportBar, SampleTag } from "@/components/ExportBar";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { DEFAULT_FORM_STATE, InputPanel, type StudioFormState } from "@/components/InputPanel";
import { LOADING_STEPS, LoadingState } from "@/components/LoadingState";
import { ThumbnailLab } from "@/components/ThumbnailLab";
import { TitleList } from "@/components/TitleList";
import { YouTubePreview } from "@/components/YouTubePreview";
import { copyText } from "@/lib/clipboard";
import { buildDemoKit } from "@/lib/demo";
import { STUDIO_EXAMPLES, exampleToRequest, type StudioExample } from "@/lib/examples";
import {
  HISTORY_LIMIT,
  HISTORY_STORAGE_KEY,
  parseHistoryEntries,
  type HistoryEntry,
} from "@/lib/history";
import { LaunchKitSchema, type GenerateRequest, type LaunchKit } from "@/lib/schema";
import { cn } from "@/lib/utils";

type ActiveTab = "titles" | "description" | "thumbnails";

interface ResultMeta {
  provider: string;
  demoMode: boolean;
  generatedAt: string;
  request: GenerateRequest;
}

const TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: "titles", label: "Titles & Preview" },
  { id: "description", label: "Description & SEO" },
  { id: "thumbnails", label: "Thumbnail Lab" },
];

/**
 * Sample kit rendered in the workspace before the first generation, so the
 * product itself is visible immediately. Replaced by the live result on generate.
 */
const SAMPLE_REQUEST: GenerateRequest = exampleToRequest(STUDIO_EXAMPLES[0]);
const SAMPLE_KIT: LaunchKit = LaunchKitSchema.parse(buildDemoKit(SAMPLE_REQUEST));

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function HomePage() {
  const [form, setForm] = useState<StudioFormState>(DEFAULT_FORM_STATE);
  const [result, setResult] = useState<LaunchKit | null>(null);
  const [meta, setMeta] = useState<ResultMeta | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("titles");
  const [selectedTitle, setSelectedTitle] = useState(0);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const loadingRef = useRef(false);
  const workspaceRef = useRef<HTMLElement | null>(null);

  /* ---------------------------------- Toast --------------------------------- */

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now() + Math.random(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  /* -------------------------------- Clipboard ------------------------------- */

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      const ok = await copyText(text);
      notify(ok ? `${label} copied` : "Copy failed — select the text and copy manually");
    },
    [notify],
  );

  /* ------------------------------ Loading steps ----------------------------- */

  useEffect(() => {
    if (!loading) return;
    setLoadingStep(0);
    const interval = window.setInterval(() => {
      setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1));
    }, 1150);
    return () => window.clearInterval(interval);
  }, [loading]);

  /* --------------------------------- History -------------------------------- */

  useEffect(() => {
    try {
      setHistory(parseHistoryEntries(window.localStorage.getItem(HISTORY_STORAGE_KEY)));
    } catch {
      // localStorage unavailable (private mode / blocked) — history simply stays empty.
    }
    setHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(history.slice(0, HISTORY_LIMIT)),
      );
    } catch {
      // Quota exceeded or storage blocked — ignore, history stays in memory for this session.
    }
  }, [history, historyLoaded]);

  /* --------------------------------- Generate -------------------------------- */

  const scrollToWorkspace = useCallback(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    // Only scroll when the workspace header isn't comfortably in view (e.g. after
    // scrolling down to the Generate button, or on mobile stacked layouts).
    const rect = workspace.getBoundingClientRect();
    const comfortablyVisible = rect.top >= 48 && rect.top <= window.innerHeight * 0.55;
    if (!comfortablyVisible) {
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const generate = useCallback(
    async (override?: StudioFormState) => {
      if (loadingRef.current) return;

      const source = override ?? form;
      const topic = source.topic.trim();
      if (topic.length < 5) {
        setError("Describe your song or film in at least 5 characters.");
        return;
      }

      const payload: GenerateRequest = {
        topic: topic.slice(0, 1000),
        format: source.format,
        tone: source.tone,
        creatorName: source.creatorName.trim().slice(0, 80) || "The Moon Devs",
        audienceNotes: source.audienceNotes.trim().slice(0, 300),
      };

      loadingRef.current = true;
      setLoading(true);
      setError(null);
      setLoadingStep(0);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        let json: unknown = null;
        try {
          json = await response.json();
        } catch {
          json = null;
        }
        const body = (json ?? {}) as {
          data?: unknown;
          provider?: string;
          demoMode?: boolean;
          error?: string;
        };

        if (!response.ok) {
          setError(
            typeof body.error === "string" && body.error.trim()
              ? body.error
              : `Generation failed (HTTP ${response.status}). Please try again.`,
          );
          return;
        }

        const parsedKit = LaunchKitSchema.safeParse(body.data);
        if (!parsedKit.success) {
          setError("The server returned an unexpected launch kit. Please try again.");
          return;
        }

        const kit = parsedKit.data;
        const provider = typeof body.provider === "string" ? body.provider : "demo";
        const demoMode = Boolean(body.demoMode);
        const generatedAt = new Date().toISOString();

        setResult(kit);
        setMeta({ provider, demoMode, generatedAt, request: payload });
        setSelectedTitle(0);
        setSelectedThumb(0);
        setActiveTab("titles");
        setError(null);

        const entry: HistoryEntry = {
          id: makeId(),
          createdAt: generatedAt,
          request: payload,
          data: kit,
          provider,
          demoMode,
        };
        setHistory((previous) => [entry, ...previous].slice(0, HISTORY_LIMIT));

        notify(demoMode ? "Demo kit ready — add an API key for live generation" : "Launch kit ready");
        scrollToWorkspace();
      } catch {
        setError("Network error — check your connection and try again.");
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [form, notify, scrollToWorkspace],
  );

  const handleExample = useCallback(
    (example: StudioExample) => {
      const request = exampleToRequest(example);
      const nextForm: StudioFormState = {
        topic: request.topic,
        format: request.format,
        tone: request.tone,
        creatorName: request.creatorName,
        audienceNotes: request.audienceNotes,
      };
      setForm(nextForm);
      void generate(nextForm);
    },
    [generate],
  );

  /* ----------------------------- Keyboard shortcut --------------------------- */

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        if (historyOpen) return;
        event.preventDefault();
        void generate();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [generate, historyOpen]);

  /* ------------------------------ History actions ---------------------------- */

  const closeHistory = useCallback(() => setHistoryOpen(false), []);

  const handleSelectHistory = useCallback(
    (entry: HistoryEntry) => {
      setResult(entry.data);
      setMeta({
        provider: entry.provider,
        demoMode: entry.demoMode,
        generatedAt: entry.createdAt,
        request: entry.request,
      });
      setForm({
        topic: entry.request.topic,
        format: entry.request.format,
        tone: entry.request.tone,
        creatorName: entry.request.creatorName || "The Moon Devs",
        audienceNotes: entry.request.audienceNotes || "",
      });
      setSelectedTitle(0);
      setSelectedThumb(0);
      setActiveTab("titles");
      setError(null);
      setHistoryOpen(false);
      notify("Saved kit opened");
      scrollToWorkspace();
    },
    [notify, scrollToWorkspace],
  );

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((previous) => previous.filter((entry) => entry.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    notify("History cleared");
  }, [notify]);

  /* --------------------------------- Derived --------------------------------- */

  const hasLiveResult = Boolean(result && meta);
  // Before the first generation the workspace shows a real, populated sample kit.
  const workspaceKit = result ?? SAMPLE_KIT;
  const workspaceRequest = meta?.request ?? SAMPLE_REQUEST;
  const selectedTitleOption =
    workspaceKit.titles[Math.min(Math.max(selectedTitle, 0), workspaceKit.titles.length - 1)];
  const selectedConcept =
    workspaceKit.thumbnailConcepts[
      Math.min(Math.max(selectedThumb, 0), workspaceKit.thumbnailConcepts.length - 1)
    ];

  /* ---------------------------------- Render --------------------------------- */

  return (
    <div className="relative min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-[#09090B]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-indigo-500">
              <Moon className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
            </span>
            <span className="text-[14px] font-semibold tracking-tight text-zinc-50">MoonDeck</span>
            <span className="hidden h-3.5 w-px bg-zinc-800 sm:block" aria-hidden="true" />
            <span className="hidden truncate text-[12px] text-zinc-500 sm:inline">The Moon Devs</span>
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label={`Open recent generations (${history.length} saved)`}
            className="-mr-1 inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-[12.5px] font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">History</span>
            <span className="font-mono text-[11px] text-zinc-500">{history.length}</span>
          </button>
        </div>
      </header>

      {/* Workspace */}
      <main className="mx-auto grid max-w-[1500px] grid-cols-1 items-start gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(340px,35fr)_minmax(0,65fr)] lg:gap-5 lg:py-5">
        {/* Left: input */}
        <div className="min-w-0">
          <InputPanel
            form={form}
            onChange={(patch) => {
              setForm((previous) => ({ ...previous, ...patch }));
              if (error) setError(null);
            }}
            onGenerate={() => void generate()}
            onExample={handleExample}
            loading={loading}
            error={error}
            onDismissError={() => setError(null)}
          />
        </div>

        {/* Right: output workspace */}
        <section
          ref={workspaceRef}
          aria-label="Output workspace"
          className="flex min-h-[560px] scroll-mt-16 flex-col overflow-hidden rounded-xl border border-zinc-800/80 bg-[#111114] lg:min-h-[calc(100vh-92px)]"
        >
          {/* Toolbar: tabs + actions */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-zinc-800/70 px-2.5 py-2 sm:px-3">
            <div
              role="tablist"
              aria-label="Workspace sections"
              className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
            >
              {TABS.map(({ id, label }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    id={`tab-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${id}`}
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-[12px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 sm:px-2.5 sm:text-[12.5px]",
                      active
                        ? "bg-zinc-800/80 text-zinc-50"
                        : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {loading ? null : hasLiveResult && result && meta ? (
              <ExportBar
                kit={result}
                request={meta.request}
                provider={meta.provider}
                demoMode={meta.demoMode}
                generatedAt={meta.generatedAt}
                selectedTitleIndex={selectedTitle}
                selectedThumbIndex={selectedThumb}
                onCopy={handleCopy}
                onNotify={notify}
              />
            ) : (
              <SampleTag />
            )}
          </div>

          {loading ? (
            <LoadingState step={loadingStep} />
          ) : (
            <>
              {hasLiveResult && meta?.demoMode && (
                <div
                  role="status"
                  className="flex items-center gap-2 border-b border-amber-500/15 bg-amber-500/[0.05] px-4 py-2 text-[11.5px] text-amber-200/90"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
                  <p>
                    <span className="font-semibold text-amber-100">Demo Mode</span> — Add
                    GEMINI_API_KEY or GROQ_API_KEY in .env.local for live generation
                  </p>
                </div>
              )}

              <div
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                className="flex-1 p-4 sm:p-5"
              >
                {activeTab === "titles" && selectedTitleOption && selectedConcept && (
                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="min-w-0 animate-fade-up">
                      <TitleList
                        titles={workspaceKit.titles}
                        selectedIndex={selectedTitle}
                        onSelect={setSelectedTitle}
                        onCopy={handleCopy}
                      />
                    </div>
                    <div className="min-w-0 animate-fade-up xl:sticky xl:top-[68px]">
                      <YouTubePreview
                        title={selectedTitleOption.title}
                        overlayText={selectedConcept.overlayText}
                        colorMood={selectedConcept.colorMood}
                        conceptName={selectedConcept.conceptName}
                        creatorName={workspaceRequest.creatorName || "The Moon Devs"}
                        format={workspaceRequest.format}
                        seed={selectedThumb}
                        pinnedComment={workspaceKit.pinnedComment}
                      />
                    </div>
                  </div>
                )}

                {activeTab === "description" && (
                  <div className="animate-fade-up">
                    <DescriptionPanel kit={workspaceKit} onCopy={handleCopy} />
                  </div>
                )}

                {activeTab === "thumbnails" && (
                  <div className="animate-fade-up">
                    <ThumbnailLab
                      kit={workspaceKit}
                      selectedIndex={selectedThumb}
                      onSelect={setSelectedThumb}
                      onCopy={handleCopy}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={closeHistory}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
        onClear={handleClearHistory}
      />

      {/* Toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4"
        >
          <div className="animate-toast-in flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/95 px-3.5 py-2 text-[12px] font-medium text-zinc-100 shadow-2xl backdrop-blur-xl">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span className="min-w-0">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
