import { NextResponse, type NextRequest } from "next/server";
import { AIGenerationError, generateLaunchKit } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { GenerateRequestSchema, LaunchKitSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

function rateLimitHeaders(limit: number, remaining: number, resetAt: number): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(Math.ceil(resetAt / 1000)),
  };
}

export async function POST(request: NextRequest) {
  // 1. Enforce the per-IP rate limit first (protects both validation and AI spend).
  const rate = checkRateLimit(getClientIp(request));
  const limitHeaders = rateLimitHeaders(rate.limit, rate.remaining, rate.resetAt);

  if (!rate.allowed) {
    const minutes = Math.max(1, Math.ceil(rate.retryAfterSeconds / 60));
    return NextResponse.json(
      {
        error: `Studio limit reached — ${rate.limit} generations per hour. Please try again in about ${minutes} minute${
          minutes === 1 ? "" : "s"
        }.`,
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { ...limitHeaders, "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  // 2. Parse + strictly validate the request body.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: limitHeaders });
  }

  const parsed = GenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.join(".") || "(root)",
      message: issue.message,
    }));
    return NextResponse.json(
      {
        error: issues[0]?.message ?? "Invalid request payload.",
        issues,
      },
      { status: 400, headers: limitHeaders },
    );
  }

  const normalized = {
    ...parsed.data,
    topic: parsed.data.topic.trim(),
    creatorName: parsed.data.creatorName?.trim() || "The Moon Devs",
    audienceNotes: parsed.data.audienceNotes?.trim() ?? "",
  };

  // 3. Generate via Gemini → Groq → Demo Mode, then re-validate the result.
  try {
    const result = await generateLaunchKit(normalized);
    const validated = LaunchKitSchema.safeParse(result.data);
    if (!validated.success) {
      console.error("[/api/generate] LaunchKit validation failed:", validated.error.issues);
      return NextResponse.json(
        { error: "The AI returned an unexpected format. Please try again." },
        { status: 502, headers: limitHeaders },
      );
    }

    return NextResponse.json(
      {
        data: validated.data,
        provider: result.provider,
        demoMode: result.demoMode,
      },
      { status: 200, headers: limitHeaders },
    );
  } catch (error) {
    console.error("[/api/generate] generation failed:", error);
    const message =
      error instanceof AIGenerationError
        ? error.publicMessage
        : "Generation failed unexpectedly. Please try again in a moment.";
    return NextResponse.json({ error: message }, { status: 502, headers: limitHeaders });
  }
}
