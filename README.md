# MoonDeck — Studio Idea Machine

Describe a song or short film. MoonDeck returns a publish-ready YouTube launch kit: **5 scored titles, a description with chapters and credits, hashtags and SEO tags, 3 thumbnail concepts with AI image prompts, a pinned comment and a community post.**

Built for an AI film and music studio (assignment option 2: *Idea machine*).

**Live:** https://idea-machine-silk.vercel.app

![MoonDeck — titles and live preview](docs/screenshots/titles-preview.png)

## About

MoonDeck is a small internal tool for an AI film and music studio. Packaging a release (title, description, tags, thumbnail) is repetitive and easy to get wrong, so MoonDeck turns a one-paragraph premise into a complete YouTube launch kit in seconds. The workspace opens with a populated sample kit — no empty state — so you can explore every output before generating your own. Built by [Vivek Yarra](https://github.com/vivekyarra) as part of an internship assignment, with Claude Code as a pair-programmer.

**Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Zod, Gemini API (Groq fallback), Vercel.

## Features

- **Titles with a live YouTube preview.** One title per angle (curiosity, cinematic, emotional, SEO, direct), with length badges, a CTR score, and a Desktop/Mobile (and Shorts) mockup that shows exactly where the title gets truncated.
- **Description and SEO.** Above-the-fold hook, synopsis, timestamped chapters, credits, hashtags, and YouTube Studio tags with a 500-character budget meter. Each block copies on its own.
- **Thumbnail Lab.** Three concepts with a live CSS-rendered thumbnail and a Midjourney/Flux-ready prompt (`--ar 16:9` or `9:16` for Shorts).
- **Export.** Copy everything for YouTube, or download Markdown or JSON.
- **History.** Last 10 kits kept in `localStorage`, one click to reopen, nothing leaves the browser.
- **One-click examples.** Three studio presets (Neon Rain, Last Signal, 48-Hour AI Film) fill the form and generate immediately.
- **Never breaks.** Gemini (multi-key and model failover) → Groq → built-in Demo Mode. Output is validated with Zod, with one repair retry.

| Description & SEO | Thumbnail Lab |
|---|---|
| ![Description](docs/screenshots/description-seo.png) | ![Thumbnails](docs/screenshots/thumbnail-lab.png) |

## Run locally

Requires Node 18.18+.

```bash
npm install
cp .env.example .env.local   # optional: add a free key
npm run dev
```

Open http://localhost:3000 — the workspace opens with a sample launch kit. Edit the topic and press **Generate launch kit** (or `Cmd/Ctrl + Enter`), or click **Neon Rain**, **Last Signal**, or **48-Hour AI Film** under *Try*. With no API key it runs in Demo Mode.

| Variable | Notes |
|---|---|
| `GEMINI_API_KEY` | Free key from [Google AI Studio](https://aistudio.google.com/apikey). Primary provider. |
| `GEMINI_API_KEY_2` / `GEMINI_API_KEYS` | Optional backup keys, used automatically on quota or invalid-key errors. |
| `GROQ_API_KEY` | Optional fallback ([Groq Console](https://console.groq.com/keys)). |
| `GEMINI_MODEL`, `GROQ_MODEL` | Optional model overrides. |
| `RATE_LIMIT_MAX` | Generations per hour per IP (default 20). |

Keys are used server-side only and are never sent to the browser.

## API

`POST /api/generate` with `{ topic, format, tone, creatorName?, audienceNotes? }` returns `{ data: LaunchKit, provider, demoMode }`. Returns `400` for invalid input, `429` when rate-limited, and `502` when all providers fail. Schemas are in [`lib/schema.ts`](lib/schema.ts).

## Structure

```text
app/api/generate/   API route: rate limit → validate → AI → re-validate
app/                Workspace page (sample kit, tabs, toolbar, export, history) and layout
components/         InputPanel, TitleList, YouTubePreview, DescriptionPanel, ThumbnailLab, ThumbnailArt, ExportBar, LoadingState, HistoryDrawer
lib/                schema, prompt, ai (provider chain), demo, rate-limit, export, history, examples, clipboard, utils
```

## How I built it

I used Claude Code to scaffold and iterate on a Next.js 15 / TypeScript / Tailwind app, with Gemini (structured JSON output) as the model and Vercel for hosting. The choice that mattered most was treating the model output as untrusted: a strict Zod schema, a repair retry, and provider fallbacks mean a studio can rely on it. The live truncation preview came from asking what a YouTube creator actually checks before publishing a title.

**Next:** upload straight to YouTube via the Data API, render real thumbnails with an image model, feed back real CTR from YouTube Analytics to tune scoring, and a shared team library with a persistent rate limiter.

## Deploy

Import the repo in Vercel (Next.js is auto-detected), add `GEMINI_API_KEY` (and optional backups) as environment variables, and deploy. CI (lint, typecheck, build) runs on every PR via GitHub Actions.
