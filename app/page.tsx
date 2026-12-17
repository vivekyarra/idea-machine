"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  FileText,
  FlaskConical,
  History,
  Image as ImageIcon,
  Moon,
  Type,
} from "lucide-react";
import { DescriptionPanel } from "@/components/DescriptionPanel";
import { EmptyState } from "@/components/EmptyState";
import { ExportBar } from "@/components/ExportBar";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { DEFAULT_FORM_STATE, InputPanel, type StudioFormState } from "@/components/InputPanel";
import { LOADING_STEPS, LoadingState } from "@/components/LoadingState";
import { ThumbnailLab } from "@/components/ThumbnailLab";
import { TitleList } from "@/components/TitleList";
import { YouTubePreview } from "@/components/YouTubePreview";
import { copyText } from "@/lib/clipboard";
import { exampleToRequest, type StudioExample } from "@/lib/examples";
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

const TABS: Array<{ id: ActiveTab; label: string; icon: typeof Type }> = [
  { id: "titles", label: "Titles & Preview", icon: Type },
  { id: "description", label: "Description & SEO", icon: FileText },
  { id: "thumbnails", label: "Thumbnail Lab", icon: ImageIcon },
];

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
      notify(ok ? `${label} copied to clipboard` : "Copy failed — select the text and copy manually");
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
    const comfortablyVisible = rect.top >= 60 && rect.top <= window.innerHeight * 0.55;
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
        setError(
          "Describe your song or film in at least 5 characters so MoonDeck has something to work with.",
        );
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

        notify(
          demoMode
            ? "Demo launch kit ready — add an API key for live generation"
            : "Launch kit ready",
        );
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
      notify("Loaded saved launch kit from history");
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

  const selectedTitleOption = result
    ? result.titles[Math.min(Math.max(selectedTitle, 0), result.titles.length - 1)]
    : null;
  const selectedConcept = result
    ? result.thumbnailConcepts[Math.min(Math.max(selectedThumb, 0), result.thumbnailConcepts.length - 1)]
    : null;
  const hasResult = Boolean(result && meta);

  /* ---------------------------------- Render --------------------------------- */

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Ambient studio backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(99,102,241,0.16),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.028)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_24px_rgba(99,102,241,0.35)]">
              <Moon className="h-4 w-4 text-white" fill="currentColor" strokeWidth={1.5} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-50">MoonDeck</span>
            <span className="hidden text-xs text-zinc-500 sm:inline">The Studio Idea Machine</span>
            <span className="hidden rounded-full border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 text-[10px] font-medium text-zinc-400 md:inline">
              for The Moon Devs
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label={`Open recent generations (${history.length} saved)`}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-[12px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <History className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden sm:inline">History</span>
            <span className="grid min-w-[18px] place-items-center rounded-full bg-zinc-800 px-1.5 py-px font-mono text-[10px] text-zinc-300">
              {history.length}
            </span>
          </button>
        </div>
      </header>

      {/* Workspace grid */}
      <main className="relative z-10 mx-auto grid max-w-[1500px] grid-cols-1 items-start gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(340px,35fr)_minmax(0,65fr)] lg:gap-6 lg:py-6">
        {/* Left: Studio input */}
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
          <p className="mt-3 hidden px-1 text-center text-[11px] leading-relaxed text-zinc-600 lg:block">
            Built for AI film &amp; music studios · Gemini → Groq → Demo fallback · schema-validated
            output
          </p>
        </div>

        {/* Right: Output workspace */}
        <section
          ref={workspaceRef}
          aria-label="Output workspace"
          className="flex min-h-[560px] scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111114] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] lg:min-h-[calc(100vh-100px)]"
        >
          {hasResult && result && meta && !loading ? (
            <>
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

              {meta.demoMode && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 border-b border-indigo-500/20 bg-indigo-500/[0.06] px-4 py-2.5 text-[11.5px] leading-relaxed text-indigo-200/90 sm:px-5"
                >
                  <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-300" />
                  <p>
                    <span className="font-semibold text-indigo-100">Demo Mode</span> — Add
                    GEMINI_API_KEY or GROQ_API_KEY in .env.local for live generation
                  </p>
                </div>
              )}

              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Workspace sections"
                className="flex items-center gap-1 overflow-x-auto border-b border-zinc-800/80 px-3 py-2 sm:px-4"
              >
                {TABS.map(({ id, label, icon: Icon }) => {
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
                        "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-[12px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
                        active
                          ? "border-zinc-700/70 bg-zinc-800/80 text-zinc-50 shadow-sm"
                          : "border-transparent text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200",
                      )}
                    >
                      <Icon
                        className={cn("h-3.5 w-3.5", active ? "text-indigo-300" : "text-zinc-500")}
                      />
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
                className="flex-1 p-4 sm:p-5"
              >
                {activeTab === "titles" && selectedTitleOption && selectedConcept && (
                  <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="min-w-0 animate-fade-up">
                      <TitleList
                        titles={result.titles}
                        selectedIndex={selectedTitle}
                        onSelect={setSelectedTitle}
                        onCopy={handleCopy}
                      />
                    </div>
                    <div className="min-w-0 animate-fade-up xl:sticky xl:top-[76px]">
                      <YouTubePreview
                        title={selectedTitleOption.title}
                        overlayText={selectedConcept.overlayText}
                        colorMood={selectedConcept.colorMood}
                        conceptName={selectedConcept.conceptName}
                        creatorName={meta.request.creatorName || "The Moon Devs"}
                        format={meta.request.format}
                        seed={selectedThumb}
                        pinnedComment={result.pinnedComment}
                      />
                    </div>
                  </div>
                )}

                {activeTab === "description" && (
                  <div className="animate-fade-up">
                    <DescriptionPanel kit={result} onCopy={handleCopy} />
                  </div>
                )}

                {activeTab === "thumbnails" && (
                  <div className="animate-fade-up">
                    <ThumbnailLab
                      kit={result}
                      selectedIndex={selectedThumb}
                      onSelect={setSelectedThumb}
                      onCopy={handleCopy}
                    />
                  </div>
                )}
              </div>
            </>
          ) : loading ? (
            <LoadingState step={loadingStep} />
          ) : (
            <EmptyState onExample={handleExample} loading={loading} />
          )}
        </section>
      </main>

      <footer className="relative z-10 mx-auto max-w-[1500px] px-4 pb-6 text-center text-[11px] leading-relaxed text-zinc-600 sm:px-6">
        MoonDeck · The Studio Idea Machine — built for The Moon Devs · Next.js 15 · Gemini / Groq ·
        free-tier stack
      </footer>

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
          <div className="animate-toast-in flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/95 px-4 py-2.5 text-[12.5px] font-medium text-zinc-100 shadow-2xl backdrop-blur-xl">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="min-w-0">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
