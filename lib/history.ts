import { z } from "zod";
import { GenerateRequestSchema, LaunchKitSchema } from "./schema";

export const HISTORY_STORAGE_KEY = "moondeck:history:v1";
export const HISTORY_LIMIT = 10;

export const HistoryEntrySchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  request: GenerateRequestSchema,
  data: LaunchKitSchema,
  provider: z.string().min(1),
  demoMode: z.boolean(),
});

export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

/** Safely read + validate the last saved history entries from a raw localStorage string. */
export function parseHistoryEntries(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const json: unknown = JSON.parse(raw);
    if (!Array.isArray(json)) return [];
    const entries: HistoryEntry[] = [];
    for (const item of json) {
      const parsed = HistoryEntrySchema.safeParse(item);
      if (parsed.success) {
        entries.push(parsed.data);
        if (entries.length >= HISTORY_LIMIT) break;
      }
    }
    return entries;
  } catch {
    return [];
  }
}

/** Pick the highest-CTR title from a kit for display in the history list. */
export function pickBestTitle(data: HistoryEntry["data"]): string {
  if (!data.titles.length) return "Untitled release";
  return data.titles.reduce((best, current) => (current.ctrScore > best.ctrScore ? current : best), data.titles[0]).title;
}
