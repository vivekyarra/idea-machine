import { GoogleGenAI, Type, type Schema } from "@google/genai";
import Groq from "groq-sdk";
import { z } from "zod";
import { buildDemoKit } from "./demo";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
import { LaunchKitSchema, type GenerateRequest, type LaunchKit } from "./schema";

export type ProviderName = "gemini" | "groq" | "demo";

export interface GenerateLaunchKitResult {
  data: LaunchKit;
  provider: ProviderName;
  demoMode: boolean;
}

export class AIGenerationError extends Error {
  /** Safe, user-facing message (no secrets, no stack traces). */
  readonly publicMessage: string;

  constructor(message: string, publicMessage?: string) {
    super(message);
    this.name = "AIGenerationError";
    this.publicMessage =
      publicMessage ??
      "The AI provider could not produce a launch kit right now. Please try again in a moment.";
  }
}


const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-2.5-flash",
];
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

/** Gemini structured-output schema mirroring LaunchKitSchema so the model cannot omit fields. */
const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    titles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          angle: {
            type: Type.STRING,
            enum: ["Curiosity Gap", "Cinematic", "Emotional", "Search/SEO", "Direct"],
          },
          ctrScore: { type: Type.INTEGER },
          rationale: { type: Type.STRING },
        },
        required: ["title", "angle", "ctrScore", "rationale"],
        propertyOrdering: ["title", "angle", "ctrScore", "rationale"],
      },
    },
    description: {
      type: Type.OBJECT,
      properties: {
        aboveFoldHook: { type: Type.STRING },
        body: { type: Type.STRING },
        chapters: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING },
              label: { type: Type.STRING },
            },
            required: ["time", "label"],
            propertyOrdering: ["time", "label"],
          },
        },
        creditsTemplate: { type: Type.STRING },
      },
      required: ["aboveFoldHook", "body", "chapters", "creditsTemplate"],
      propertyOrdering: ["aboveFoldHook", "body", "chapters", "creditsTemplate"],
    },
    topHashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
    seoTags: { type: Type.ARRAY, items: { type: Type.STRING } },
    thumbnailConcepts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          conceptName: { type: Type.STRING },
          overlayText: { type: Type.STRING },
          visualComposition: { type: Type.STRING },
          aiImagePrompt: { type: Type.STRING },
          colorMood: { type: Type.STRING },
        },
        required: ["conceptName", "overlayText", "visualComposition", "aiImagePrompt", "colorMood"],
        propertyOrdering: [
          "conceptName",
          "overlayText",
          "visualComposition",
          "aiImagePrompt",
          "colorMood",
        ],
      },
    },
    pinnedComment: { type: Type.STRING },
    communityPost: { type: Type.STRING },
  },
  required: [
    "titles",
    "description",
    "topHashtags",
    "seoTags",
    "thumbnailConcepts",
    "pinnedComment",
    "communityPost",
  ],
  propertyOrdering: [
    "titles",
    "description",
    "topHashtags",
    "seoTags",
    "thumbnailConcepts",
    "pinnedComment",
    "communityPost",
  ],
};

/**
 * Ordered Gemini model candidates. Google retires models for new API keys over time
 * (e.g. gemini-2.5-flash now returns 404 for freshly created keys), so we try the
 * preferred/configured model first and fall back through known-good models.
 */
function getGeminiModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const models = configured ? [configured, ...DEFAULT_GEMINI_MODELS] : DEFAULT_GEMINI_MODELS;
  return Array.from(new Set(models));
}

/**
 * Ordered, de-duplicated list of Gemini API keys.
 * Primary: GEMINI_API_KEY → backup: GEMINI_API_KEY_2 → any extra comma-separated
 * keys in GEMINI_API_KEYS. The first key is always tried first; later keys are
 * activated automatically when an earlier key is invalid, rate-limited, or out of quota.
 */
export function getGeminiApiKeys(): string[] {
  const keys: string[] = [];
  const primary = process.env.GEMINI_API_KEY?.trim();
  const backup = process.env.GEMINI_API_KEY_2?.trim();
  if (primary) keys.push(primary);
  if (backup) keys.push(backup);

  const extras = process.env.GEMINI_API_KEYS;
  if (extras) {
    for (const part of extras.split(",")) {
      const key = part.trim();
      if (key) keys.push(key);
    }
  }

  return Array.from(new Set(keys));
}

/**
 * Extract a JSON value from raw model text.
 * Handles accidental markdown fences, prose wrappers, and trailing commas.
 */
export function extractJson(raw: string): unknown {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("Empty model response");
  }

  let text = raw.replace(/^\uFEFF/, "").trim();

  // Strip a fenced block if the entire response is fenced.
  const fullFence = text.match(/^```(?:json|JSON)?\s*([\s\S]*?)\s*```$/);
  if (fullFence) {
    text = fullFence[1].trim();
  } else {
    // Remove a leading fence and/or a trailing fence around prose.
    text = text
      .replace(/^```(?:json|JSON)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();
  }

  const tryParse = (candidate: string): unknown | undefined => {
    try {
      return JSON.parse(candidate);
    } catch {
      try {
        // Remove trailing commas before } or ] (common LLM slip).
        return JSON.parse(candidate.replace(/,\s*([}\]])/g, "$1"));
      } catch {
        return undefined;
      }
    }
  };

  const direct = tryParse(text);
  if (direct !== undefined) return direct;

  // Fall back to the outermost braces.
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) {
    const sliced = tryParse(text.slice(start, end + 1));
    if (sliced !== undefined) return sliced;
  }

  throw new Error("Model response did not contain valid JSON");
}

/** Conservative clean-up of common LLM slips before strict Zod validation. */
function normalizeCandidate(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const candidate = { ...(value as Record<string, unknown>) };

  if (Array.isArray(candidate.topHashtags)) {
    candidate.topHashtags = candidate.topHashtags
      .filter((tag): tag is string => typeof tag === "string")
      .map((tag) => {
        const compact = tag.trim().replace(/^#+/, "").replace(/\s+/g, "");
        return compact ? `#${compact}` : "";
      })
      .filter(Boolean);
  }

  if (Array.isArray(candidate.seoTags)) {
    candidate.seoTags = candidate.seoTags
      .filter((tag): tag is string => typeof tag === "string")
      .map((tag) => tag.trim().replace(/^#+/, "").replace(/\s+/g, " "))
      .filter(Boolean);
  }

  if (candidate.description && typeof candidate.description === "object" && !Array.isArray(candidate.description)) {
    const desc = { ...(candidate.description as Record<string, unknown>) };
    if (Array.isArray(desc.chapters)) {
      desc.chapters = desc.chapters
        .filter((chapter): chapter is Record<string, unknown> => !!chapter && typeof chapter === "object")
        .map((chapter) => ({
          time: typeof chapter.time === "string" ? chapter.time.trim() : chapter.time,
          label: typeof chapter.label === "string" ? chapter.label.trim() : chapter.label,
        }));
    }
    candidate.description = desc;
  }

  if (Array.isArray(candidate.titles)) {
    candidate.titles = candidate.titles
      .filter((title): title is Record<string, unknown> => !!title && typeof title === "object")
      .map((title) => ({
        ...title,
        title: typeof title.title === "string" ? title.title.trim() : title.title,
        rationale: typeof title.rationale === "string" ? title.rationale.trim() : title.rationale,
      }));
  }

  if (Array.isArray(candidate.thumbnailConcepts)) {
    candidate.thumbnailConcepts = candidate.thumbnailConcepts
      .filter((concept): concept is Record<string, unknown> => !!concept && typeof concept === "object")
      .map((concept) => ({
        ...concept,
        overlayText:
          typeof concept.overlayText === "string"
            ? concept.overlayText.replace(/^["'“”]+|["'“”]+$/g, "").trim()
            : concept.overlayText,
      }));
  }

  return candidate;
}

function describeIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 6)
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}

/** Parse + validate a raw model response against LaunchKitSchema. */
export function parseLaunchKit(raw: string): LaunchKit {
  const json = extractJson(raw);
  const normalized = normalizeCandidate(json);
  const parsed = LaunchKitSchema.safeParse(normalized);
  if (!parsed.success) {
    throw new Error(`Launch kit failed schema validation — ${describeIssues(parsed.error)}`);
  }
  return parsed.data;
}

function buildRepairPrompt(baseUserPrompt: string, previousError: string): string {
  return `${baseUserPrompt}\n\nIMPORTANT: Your previous answer was rejected (${previousError}). Return ONLY a corrected, complete, valid JSON object that satisfies every rule.`;
}

/** Calls a provider and validates output; retries once with a repair hint if needed. */
async function generateWithRetry(
  req: GenerateRequest,
  call: (userPrompt: string) => Promise<string>,
): Promise<LaunchKit> {
  const basePrompt = buildUserPrompt(req);
  let firstError = "";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const prompt = attempt === 0 ? basePrompt : buildRepairPrompt(basePrompt, firstError);
    const raw = await call(prompt);
    try {
      return parseLaunchKit(raw);
    } catch (error) {
      firstError = error instanceof Error ? error.message : "invalid response";
      if (attempt === 1) throw error;
    }
  }

  throw new Error("Unreachable");
}

/** HTTP status carried by SDK / fetch errors (ApiError exposes `.status`). */
function errorStatus(error: unknown): number | undefined {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

/** Combined lowercase text of an error for loose classification (never logged verbatim without redaction). */
function geminiErrorText(error: unknown): string {
  const parts: string[] = [];
  if (error instanceof Error) parts.push(error.message);
  else parts.push(String(error));
  if (error && typeof error === "object") {
    const record = error as Record<string, unknown>;
    if (record.error !== undefined) {
      try {
        parts.push(typeof record.error === "string" ? record.error : JSON.stringify(record.error));
      } catch {
        /* ignore unserialisable bodies */
      }
    }
    if (record.cause instanceof Error) parts.push(record.cause.message);
  }
  return parts.join(" ").toLowerCase();
}

const KEY_PROBLEM_PATTERN =
  /api[ _-]?key|api_key_invalid|permission[ _-]?denied|unauthenticated|unauthorized|forbidden|resource[ _-]?exhausted|quota|rate[ _-]?limit|too many requests|billing|schema validation|did not contain valid json|empty response|non-retryable exception bad request/;

const MODEL_PROBLEM_PATTERN = /\bnot found\b|unknown model|unsupported model|is not supported for/;

const HARD_KEY_FAILURE_PATTERN =
  /api[ _-]?key[ _-]?(not valid|invalid|expired)|api_key_invalid|permission[ _-]?denied|unauthenticated|unauthorized|forbidden|resource[ _-]?exhausted|quota|rate[ _-]?limit|too many requests|billing|non-retryable exception bad request/;

/**
 * Decide whether a Gemini failure is tied to the key (retry the same model with the
 * next key) or to the model/request itself (skip the remaining keys for this model).
 *
 * Note: when `httpOptions.retryOptions` is set, the SDK's fetch wrapper replaces error
 * responses with status-text messages ("Non-retryable exception Bad Request sending
 * request", "Retryable HTTP Error: Service Unavailable", …), so we recognise both those
 * and the richer ApiError shape (numeric `.status` + JSON body).
 */
export function classifyGeminiFailure(error: unknown): "key" | "model" {
  const status = errorStatus(error);
  const text = geminiErrorText(error);

  // Key problems (invalid/expired key, missing permission, quota/rate limit) first,
  // because an invalid key also arrives as HTTP 400 ("Bad Request" / INVALID_ARGUMENT).
  if (KEY_PROBLEM_PATTERN.test(text)) return "key";

  // Retired / unavailable model or a rejected request shape: other keys won't help.
  if (status === 404 || MODEL_PROBLEM_PATTERN.test(text)) return "model";

  if (status === 401 || status === 403 || status === 429) return "key";
  // A 400 from a valid key usually means the request/model config is rejected
  // (e.g. unsupported thinkingConfig or a retired model name), so skip this model.
  if (status === 400) return "model";

  // 5xx, network errors, and anything unexpected: try the next key (and then the next model).
  return "key";
}

/** True when the key itself is unusable for the rest of this request (invalid or out of quota). */
function isHardKeyFailure(error: unknown): boolean {
  const status = errorStatus(error);
  if (status === 401 || status === 403 || status === 429) return true;
  return HARD_KEY_FAILURE_PATTERN.test(geminiErrorText(error));
}

/** Remove configured key values from any log/error text and cap its length. */
function redactKeys(text: string, keys: string[]): string {
  let safe = text;
  for (const key of keys) {
    if (key && key.length >= 8) safe = safe.split(key).join("[redacted]");
  }
  return safe.length > 600 ? `${safe.slice(0, 600)}…` : safe;
}

/**
 * Try every Gemini model with the primary key first. When a key is invalid,
 * rate-limited, or out of quota, the same model is retried with the next key
 * (key#2, …) automatically; keys that are hard-exhausted are skipped for the
 * remaining models. Model-level failures (404 / invalid request) move on to the
 * next model with the still-usable keys.
 */
async function runGemini(req: GenerateRequest, apiKeys: string[]): Promise<LaunchKit> {
  const failures: string[] = [];
  const exhaustedKeys = new Set<number>();

  for (const model of getGeminiModels()) {
    const candidateKeyIndexes = apiKeys.map((_, index) => index).filter((index) => !exhaustedKeys.has(index));
    if (candidateKeyIndexes.length === 0) break;

    for (const keyIndex of candidateKeyIndexes) {
      const keyLabel = `key#${keyIndex + 1}`;
      try {
        const ai = new GoogleGenAI({
          apiKey: apiKeys[keyIndex],
          // Single attempt per key/model so a rate-limited or failing key yields
          // immediately to the backup key instead of the SDK retrying it 5×.
          httpOptions: { retryOptions: { attempts: 1 } },
        });
        return await generateWithRetry(req, async (userPrompt) => {
          const response = await ai.models.generateContent({
            model,
            contents: userPrompt,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              responseMimeType: "application/json",
              responseSchema: GEMINI_RESPONSE_SCHEMA,
              temperature: 0.9,
              maxOutputTokens: 8192,
            },
          });
          const text = response.text;
          if (!text) throw new Error("Gemini returned an empty response");
          return text;
        });
      } catch (error) {
        const scope = classifyGeminiFailure(error);
        const message = redactKeys(errorMessage(error), apiKeys);
        failures.push(`${model}/${keyLabel} (${scope}): ${message}`);
        console.warn(`[MoonDeck] Gemini ${model} failed with ${keyLabel} (${scope}-level): ${message}`);

        if (scope === "model") {
          // Model unavailable / request rejected — no point trying other keys for it.
          break;
        }
        // Skip a hard-exhausted key (invalid / over quota) for the remaining models,
        // but only when another key is available to take over.
        if (isHardKeyFailure(error) && apiKeys.length > 1) exhaustedKeys.add(keyIndex);
      }
    }
  }

  throw new Error(`All Gemini models failed — ${failures.join(" | ")}`);
}

async function runGroq(req: GenerateRequest, apiKey: string): Promise<LaunchKit> {
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  return generateWithRetry(req, async (userPrompt) => {
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.9,
      max_tokens: 4096,
    });
    const choice = completion.choices?.[0];
    const content = choice?.message?.content;
    if (!content) throw new Error("Groq returned an empty response");
    if (choice?.finish_reason === "length") throw new Error("Groq response was truncated (max tokens reached)");
    return content;
  });
}

function getConfiguredProviders() {
  const providers: Array<{ name: "gemini"; apiKeys: string[] } | { name: "groq"; apiKey: string }> = [];
  const geminiKeys = getGeminiApiKeys();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (geminiKeys.length > 0) providers.push({ name: "gemini", apiKeys: geminiKeys });
  if (groqKey) providers.push({ name: "groq", apiKey: groqKey });
  return providers;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/**
 * Generate a validated LaunchKit.
 * Provider order: Gemini (GEMINI_API_KEY, then GEMINI_API_KEY_2 / GEMINI_API_KEYS as
 * automatic backup keys) → Groq (if GROQ_API_KEY) → Demo Mode (no keys).
 */
export async function generateLaunchKit(req: GenerateRequest): Promise<GenerateLaunchKitResult> {
  const providers = getConfiguredProviders();

  if (providers.length === 0) {
    const data = LaunchKitSchema.parse(buildDemoKit(req));
    return { data, provider: "demo", demoMode: true };
  }

  const failures: string[] = [];

  for (const provider of providers) {
    try {
      const data =
        provider.name === "gemini"
          ? await runGemini(req, provider.apiKeys)
          : await runGroq(req, provider.apiKey);
      return { data, provider: provider.name, demoMode: false };
    } catch (error) {
      const detail = redactKeys(errorMessage(error), getGeminiApiKeys());
      failures.push(`${provider.name}: ${detail}`);
      console.error(`[MoonDeck] ${provider.name} generation failed:`, detail);
    }
  }

  throw new AIGenerationError(
    `All configured AI providers failed — ${failures.join(" | ")}`,
    "The AI provider didn't return a usable launch kit. Please try again in a moment — if it keeps failing, check your API key and quota.",
  );
}
