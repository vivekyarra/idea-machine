import type { ReleaseFormat, ToneVibe } from "./schema";

export interface StudioExample {
  id: string;
  label: string;
  shortName: string;
  blurb: string;
  topic: string;
  format: ReleaseFormat;
  tone: ToneVibe;
  creatorName: string;
  audienceNotes: string;
}

export const STUDIO_EXAMPLES: StudioExample[] = [
  {
    id: "neon-rain",
    label: "Neon Rain — Cyberpunk Lo-Fi Music Video",
    shortName: "Neon Rain",
    blurb: "Cyberpunk lo-fi music video following a courier through rain-slicked Tokyo at 3AM.",
    topic:
      "Neon Rain — a cyberpunk lo-fi music video following a lone courier riding through rain-slicked Tokyo backstreets at 3AM, neon reflections in puddles, a melancholic saxophone hook, and a synth melody that swells as the city slowly wakes up.",
    format: "Music Video",
    tone: "Cinematic & Atmospheric",
    creatorName: "The Moon Devs",
    audienceNotes:
      "Late-night study listeners, lofi hip-hop heads, cyberpunk anime fans, synthwave playlist regulars.",
  },
  {
    id: "last-signal",
    label: "Last Signal — 3-Minute AI Sci-Fi Short Film",
    shortName: "Last Signal",
    blurb: "A deep-space radio operator receives a warning from her own ship, 40 years in the future.",
    topic:
      "Last Signal — a 3-minute AI sci-fi short film about a deep-space radio operator who receives a transmission from her own ship, 40 years in the future, warning her not to launch. A quiet, tense story about fate, silence, and the messages we send to ourselves.",
    format: "AI Short Film",
    tone: "High-Curiosity / Viral",
    creatorName: "The Moon Devs",
    audienceNotes:
      "Sci-fi short film fans, AI filmmakers, fans of Blade Runner, Arrival and dusty analog-future aesthetics.",
  },
  {
    id: "ai-film-48h",
    label: "How We Directed an AI Film in 48 Hours — BTS",
    shortName: "48-Hour AI Film",
    blurb: "A candid behind-the-scenes breakdown of a 48-hour AI film sprint, tool by tool.",
    topic:
      "How We Directed an AI Film in 48 Hours — a behind-the-scenes breakdown of The Moon Devs' 48-hour AI film sprint: storyboarding with LLMs, keeping character consistency across shots, a music-first editing workflow, and the three tools that saved the deadline.",
    format: "Behind the Scenes",
    tone: "Raw & Emotional",
    creatorName: "The Moon Devs",
    audienceNotes:
      "Aspiring AI filmmakers, indie creators, YouTube film nerds, and anyone curious how AI films actually get finished.",
  },
];

/** Convert an example into a clean generation request. */
export function exampleToRequest(example: StudioExample) {
  return {
    topic: example.topic,
    format: example.format,
    tone: example.tone,
    creatorName: example.creatorName,
    audienceNotes: example.audienceNotes,
  };
}
