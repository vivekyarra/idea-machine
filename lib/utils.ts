export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const MOBILE_TITLE_LIMIT = 60;
export const DESKTOP_TITLE_LIMIT = 70;
export const HASHTAG_DISPLAY_LIMIT = 3;

export type LengthStatus = "good" | "warn" | "bad";

/** Green ≤ 60, Amber 61–70, Red > 70. */
export function titleLengthStatus(length: number): LengthStatus {
  if (length <= MOBILE_TITLE_LIMIT) return "good";
  if (length <= DESKTOP_TITLE_LIMIT) return "warn";
  return "bad";
}

export const LENGTH_BADGE_CLASSES: Record<LengthStatus, string> = {
  good: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  warn: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  bad: "border-red-500/25 bg-red-500/10 text-red-300",
};

export type ScoreStatus = "high" | "mid" | "low";

export function ctrScoreStatus(score: number): ScoreStatus {
  if (score >= 85) return "high";
  if (score >= 75) return "mid";
  return "low";
}

export const SCORE_BADGE_CLASSES: Record<ScoreStatus, string> = {
  high: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  mid: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  low: "border-amber-500/25 bg-amber-500/10 text-amber-300",
};

export const SCORE_BAR_CLASSES: Record<ScoreStatus, string> = {
  high: "bg-emerald-400",
  mid: "bg-indigo-400",
  low: "bg-amber-400",
};

export interface TruncationResult {
  text: string;
  truncated: boolean;
  hidden: number;
}

/** Simulate YouTube's title truncation at a character budget, appending "…". */
export function truncateTitle(title: string, limit: number): TruncationResult {
  const clean = title.trim();
  if (clean.length <= limit) return { text: clean, truncated: false, hidden: 0 };
  const slice = clean.slice(0, Math.max(1, limit - 1)).trimEnd();
  const text = `${slice}…`;
  return { text, truncated: true, hidden: Math.max(0, clean.length - slice.length) };
}

/** First letters of the significant words in a creator name, e.g. "The Moon Devs" → "MD". */
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => !["the", "of", "and", "a", "an"].includes(w.toLowerCase()));
  const source = words.length > 0 ? words : name.trim().split(/\s+/).filter(Boolean);
  const initials = source
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  return initials || "MD";
}

export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, now - then);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Trim a string to a maximum length without cutting a word in half (adds no ellipsis). */
export function trimToWord(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > maxLength * 0.5 ? cut.slice(0, lastSpace) : cut;
  return trimmed.replace(/[\s,;:.—–-]+$/g, "");
}

export const PROVIDER_LABELS: Record<string, string> = {
  gemini: "Google Gemini",
  groq: "Groq · Llama 3.3 70B",
  demo: "Demo Mode",
};

export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}
