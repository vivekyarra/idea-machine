import type {
  GenerateRequest,
  LaunchKit,
  ReleaseFormat,
  ThumbnailConcept,
  TitleAngle,
  TitleOption,
} from "./schema";
import { hashtagFromCreator } from "./prompt";
import { trimToWord } from "./utils";

const SMALL_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "but",
  "or",
  "nor",
  "for",
  "of",
  "in",
  "on",
  "at",
  "to",
  "from",
  "by",
  "with",
  "as",
  "is",
]);

function titleCase(input: string): string {
  return input
    .replace(/["“”]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word, index) => {
      if (index > 0 && SMALL_WORDS.has(word.toLowerCase())) return word.toLowerCase();
      if (word.length > 1 && word === word.toUpperCase() && /[A-Z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function stripTrailingPunctuation(value: string): string {
  return value.replace(/[\s,;:.—–!?"“”]+$/g, "").trim();
}

function splitTopic(topic: string) {
  const clean = topic.replace(/\s+/g, " ").trim();
  const sepMatch = clean.match(/^(.{2,64}?)\s*(?:—|–|--|\s-\s|:\s|\|\s)\s*(.+)$/);
  let name: string | null = null;
  let rest = clean;
  if (sepMatch) {
    name = stripTrailingPunctuation(sepMatch[1]);
    rest = sepMatch[2].trim();
  }
  let subject = rest;
  const aboutMatch = rest.match(/\b(?:about|following|where|who|that)\s+(.+)$/i);
  if (aboutMatch) subject = aboutMatch[1];
  subject = subject
    .replace(/^(?:a|an|the)\s+/i, "")
    .replace(/[.!?]+$/g, "")
    .trim();
  return { clean, name, rest, subject };
}

const TONE_COPY: Record<
  GenerateRequest["tone"],
  { adj: string; feeling: string; tag: string; paletteWords: string }
> = {
  "Cinematic & Atmospheric": {
    adj: "cinematic",
    feeling: "wide-screen atmosphere, patient pacing, and a world you can almost breathe",
    tag: "cinematic",
    paletteWords: "deep teal and cold indigo with warm practical highlights",
  },
  "High-Curiosity / Viral": {
    adj: "high-tension",
    feeling: "a puzzle you can't scroll past and a payoff that rewards staying to the end",
    tag: "high curiosity",
    paletteWords: "electric indigo, hot magenta and hard white rim light",
  },
  "Raw & Emotional": {
    adj: "raw",
    feeling: "quiet, honest emotion and the details that linger after the screen goes dark",
    tag: "emotional story",
    paletteWords: "muted amber, soft dust and faded midnight blue",
  },
  "Experimental / Avant-Garde": {
    adj: "experimental",
    feeling: "strange, hypnotic imagery and sound that refuses to sit in one genre",
    tag: "experimental film",
    paletteWords: "acid lime, ultraviolet and fractured silver",
  },
};

const FORMAT_COPY: Record<
  ReleaseFormat,
  { label: string; lower: string; promise: string; tags: string[] }
> = {
  "AI Short Film": {
    label: "AI Short Film",
    lower: "AI short film",
    promise: "a complete short story told in a handful of unforgettable frames",
    tags: ["ai short film", "ai sci-fi short film", "short film", "ai film", "ai storytelling"],
  },
  "Music Video": {
    label: "Music Video",
    lower: "music video",
    promise: "a visual world built bar-for-bar around the track",
    tags: ["ai music video", "music video", "synthwave", "lofi music", "cinematic music video"],
  },
  "Official Audio / Visualizer": {
    label: "Official Audio / Visualizer",
    lower: "official audio visualizer",
    promise: "a continuous mood piece made to be played loud with the lights low",
    tags: ["official audio", "music visualizer", "visualizer", "ambient music", "lofi music"],
  },
  "Behind the Scenes": {
    label: "Behind the Scenes",
    lower: "behind-the-scenes breakdown",
    promise: "the real pipeline, the messy middle, and the calls that saved the deadline",
    tags: ["behind the scenes", "ai filmmaking", "ai workflow", "filmmaking process", "ai tools"],
  },
  "YouTube Short / Teaser": {
    label: "YouTube Short / Teaser",
    lower: "vertical teaser",
    promise: "one hook, one turn, and a final beat that makes the rewatch irresistible",
    tags: ["shorts", "ai short film", "teaser", "ai film", "cinematic short"],
  },
};

const RATIONALES: Record<TitleAngle, string> = {
  "Curiosity Gap":
    "Opens an unresolved loop that only the release can close, so the click becomes the payoff.",
  Cinematic: "Leads with mood and craft — it reads like a film, not a video, and attracts the right viewer.",
  Emotional: "Names the feeling first and invites viewers who want the story to stay with them.",
  "Search/SEO": "Uses the exact words people search for, stacking durable search traffic on top of browse.",
  Direct: "Clear on format and creator — zero friction for fans and regulars who already trust the studio.",
};

function buildTitles(format: ReleaseFormat, short: string, creator: string): TitleOption[] {
  const creatorShort = trimToWord(creator, 20);

  const raw: Record<ReleaseFormat, Array<[TitleAngle, string]>> = {
    "AI Short Film": [
      ["Curiosity Gap", `${short}: The Ending Nobody Saw Coming`],
      ["Cinematic", `${short} | A Cinematic AI Short Film`],
      ["Emotional", `What We Lost in ${short}`],
      ["Search/SEO", `${short} — Full AI Short Film`],
      ["Direct", `${short} — An AI Short Film by ${creatorShort}`],
    ],
    "Music Video": [
      ["Curiosity Gap", `${short} — The Night It All Came Apart`],
      ["Cinematic", `${short} | Official Cinematic Music Video`],
      ["Emotional", `Every Frame of ${short} Hurts`],
      ["Search/SEO", `${short} | AI Music Video`],
      ["Direct", `${short} — New Music Video by ${creatorShort}`],
    ],
    "Official Audio / Visualizer": [
      ["Curiosity Gap", `${short}: A Song for the Quiet Hours`],
      ["Cinematic", `${short} — Official Visualizer`],
      ["Emotional", `Let ${short} Take You Somewhere Else`],
      ["Search/SEO", `${short} | Official Audio`],
      ["Direct", `${short} — New Visualizer by ${creatorShort}`],
    ],
    "Behind the Scenes": [
      ["Curiosity Gap", `The Mistake That Saved ${short}`],
      ["Cinematic", `How We Made ${short} in 48 Hours`],
      ["Emotional", `Everything ${short} Cost Us to Make`],
      ["Search/SEO", `Behind the Scenes of ${short} | AI Film`],
      ["Direct", `${short} — Full BTS Breakdown by ${creatorShort}`],
    ],
    "YouTube Short / Teaser": [
      ["Curiosity Gap", `${short} — Wait for the Last Second`],
      ["Cinematic", `${short} | Cinematic AI Teaser`],
      ["Emotional", `The Moment in ${short} Nobody Noticed`],
      ["Search/SEO", `${short} | AI Short Film #shorts`],
      ["Direct", `${short} — New Teaser by ${creatorShort}`],
    ],
  };

  const scores = [92, 88, 86, 84, 82];
  return raw[format].map(([angle, title], index) => ({
    title: title.replace(/\s+/g, " ").trim(),
    angle,
    ctrScore: scores[index] ?? 84,
    rationale: RATIONALES[angle],
  }));
}

function buildChapters(format: ReleaseFormat) {
  switch (format) {
    case "AI Short Film":
      return [
        { time: "0:00", label: "Cold Open" },
        { time: "0:18", label: "The Signal" },
        { time: "0:52", label: "The Turn" },
        { time: "1:36", label: "The Choice" },
        { time: "2:24", label: "Final Frame" },
      ];
    case "Music Video":
      return [
        { time: "0:00", label: "Intro" },
        { time: "0:22", label: "Verse 1" },
        { time: "0:58", label: "Hook" },
        { time: "1:41", label: "Verse 2" },
        { time: "2:12", label: "Bridge" },
        { time: "2:48", label: "Final Hook" },
      ];
    case "Official Audio / Visualizer":
      return [
        { time: "0:00", label: "Intro" },
        { time: "0:30", label: "Verse 1" },
        { time: "1:05", label: "Hook" },
        { time: "1:48", label: "Verse 2" },
        { time: "2:20", label: "Bridge" },
        { time: "2:58", label: "Outro" },
      ];
    case "Behind the Scenes":
      return [
        { time: "0:00", label: "The Idea" },
        { time: "1:12", label: "Storyboards" },
        { time: "2:35", label: "AI Generation" },
        { time: "4:10", label: "Sound & Score" },
        { time: "5:26", label: "The Edit" },
        { time: "6:40", label: "What We'd Change" },
      ];
    case "YouTube Short / Teaser":
      return [
        { time: "0:00", label: "Hook" },
        { time: "0:08", label: "The Turn" },
        { time: "0:24", label: "Watch the Full Release" },
      ];
  }
}

function capFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function ensureSentence(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function buildHashtags(short: string, format: ReleaseFormat, creator: string): string[] {
  const topicTagSource = short.replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2);
  const topicTag = `#${topicTagSource.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("") || "NewDrop"}`;
  const formatTagMap: Record<ReleaseFormat, string> = {
    "AI Short Film": "#AIShortFilm",
    "Music Video": "#AIMusicVideo",
    "Official Audio / Visualizer": "#OfficialVisualizer",
    "Behind the Scenes": "#BehindTheScenes",
    "YouTube Short / Teaser": "#Shorts",
  };
  const creatorTag = hashtagFromCreator(creator);
  // Guarantee exactly 3 unique tags even when the topic name collides with the studio/format tag.
  const candidates = [topicTag, formatTagMap[format], creatorTag, "#AIFilm", "#NewDrop", "#MoonDeck"];
  const tags: string[] = [];
  for (const tag of candidates) {
    if (!tags.includes(tag)) tags.push(tag);
    if (tags.length === 3) break;
  }
  return tags;
}

function buildSeoTags(short: string, format: ReleaseFormat, creator: string, tone: GenerateRequest["tone"]): string[] {
  const shortLower = short.toLowerCase();
  const creatorLower = creator.toLowerCase();
  const candidates = [
    shortLower,
    `${shortLower} ${FORMAT_COPY[format].lower}`,
    ...FORMAT_COPY[format].tags,
    "ai generated film",
    "ai filmmaking",
    "ai art",
    "cinematic video",
    "the moon devs",
    creatorLower,
    `${creatorLower} ai`,
    TONE_COPY[tone].tag,
    "new ai film",
    "ai music",
    "storytelling",
  ].map((tag) => tag.replace(/\s+/g, " ").trim().toLowerCase());
  const unique = Array.from(new Set(candidates.filter(Boolean)));
  return unique.slice(0, 15);
}

function buildThumbnails(
  format: ReleaseFormat,
  short: string,
  tone: GenerateRequest["tone"],
): ThumbnailConcept[] {
  const isShort = format === "YouTube Short / Teaser";
  const ar = isShort ? "--ar 9:16" : "--ar 16:9";
  const orientation = isShort ? "vertical 9:16 composition" : "widescreen 16:9 cinematic composition";
  const palette = TONE_COPY[tone].paletteWords;
  const words = short.split(/\s+/).filter(Boolean).slice(0, 3).join(" ");
  const overlayOne = (words || "FIRST LOOK").toUpperCase();
  const overlayTwo = isShort ? "WAIT FOR IT" : "STAY TILL THE END";
  const overlayThree =
    format === "Behind the Scenes"
      ? "HOW IT WAS MADE"
      : format === "Music Video" || format === "Official Audio / Visualizer"
        ? "SOUND ON"
        : isShort
          ? "WATCH NOW"
          : "NO ONE IS COMING";

  return [
    {
      conceptName: "Midnight Horizon",
      overlayText: overlayOne,
      visualComposition:
        "Wide anamorphic establishing frame: the subject small against a vast glowing horizon, one hard rim light, deep shadows and volumetric haze pulling the eye to centre.",
      aiImagePrompt: `Cinematic film still inspired by "${short}": a lone figure dwarfed by a vast glowing horizon, ${orientation}, anamorphic lens flare, single hard rim light, deep crushed shadows, volumetric haze, rich 35mm film grain, colour grade in ${palette}, shot on 35mm anamorphic, hyper-detailed, no text, no watermark --ar ${ar}`,
      colorMood: "deep-indigo",
    },
    {
      conceptName: "The Close-Up",
      overlayText: overlayTwo,
      visualComposition:
        "Tight over-the-shoulder close-up: the subject lit by a single warm practical source, shallow depth of field, the background melting into bokeh and drifting embers.",
      aiImagePrompt: `Intimate cinematic close-up portrait for "${short}": over-the-shoulder framing, face half-lit by a warm practical light, shallow depth of field with creamy bokeh, drifting dust and embers, ${orientation}, 85mm lens, subtle film grain, colour grade in ${palette}, moody and atmospheric, no text, no watermark --ar ${ar}`,
      colorMood: "amber-noir",
    },
    {
      conceptName: "Fractured Neon",
      overlayText: overlayThree,
      visualComposition:
        "Low-angle hero frame: the subject silhouetted against a fractured neon sky, symmetrical composition, leading lines pointing to the title-safe area on one side.",
      aiImagePrompt: `Bold low-angle hero shot for "${short}": silhouetted figure against a fractured neon sky, symmetrical ${orientation}, electric reflections on wet ground, leading lines toward negative space for a title, 24mm lens, high-contrast rim lighting, volumetric glow, colour grade in ${palette}, editorial poster energy, no text, no watermark --ar ${ar}`,
      colorMood: "crimson-neon",
    },
  ];
}

/**
 * Realistic local Demo Mode kit, used only when neither GEMINI_API_KEY nor GROQ_API_KEY is configured.
 * Adapts to the user's premise, format, tone and creator name.
 */
export function buildDemoKit(req: GenerateRequest): LaunchKit {
  const creator = req.creatorName?.trim() || "The Moon Devs";
  const tone = TONE_COPY[req.tone];
  const formatInfo = FORMAT_COPY[req.format];
  const { clean, name, rest, subject } = splitTopic(req.topic);

  const shortRaw = name ? trimToWord(name, 26) : titleCase(trimToWord(subject || clean, 26));
  const short = stripTrailingPunctuation(titleCase(shortRaw)) || "First Signal";

  const titleOptions = buildTitles(req.format, short, creator);
  const chapters = buildChapters(req.format);

  const premiseSentence = ensureSentence(
    capFirst(
      rest && rest !== clean
        ? trimToWord(rest, 260)
        : trimToWord(clean.replace(/^(?:a|an|the)\s+/i, ""), 260),
    ),
  );

  const body = [
    `${short} is a new ${formatInfo.lower} from ${creator}, built around ${tone.feeling}.`,
    premiseSentence,
    `Expect ${formatInfo.promise}. Every frame and every note was shaped in-house by ${creator} — when it ends, tell us which moment stayed with you.`,
    "Lights down, volume up.",
  ].join("\n\n");

  const creditsTemplate = [
    `Directed by — ${creator}`,
    `Music by — ${creator}`,
    `Story by — ${creator} Studio`,
    "AI Pipeline: LLM storyboards • diffusion image-to-video • stem-separated score • DaVinci Resolve grade",
    "Links: Website — add your link • X/Twitter — @yourhandle • Instagram — @yourhandle",
  ].join("\n");

  const hookSentence = ensureSentence(
    trimToWord(`${short} — a ${formatInfo.lower} built around ${tone.feeling}.`, 150),
  );
  const hook =
    hookSentence.length <= 160 ? hookSentence : ensureSentence(`${short}: ${formatInfo.promise}.`);

  return {
    titles: titleOptions,
    description: {
      aboveFoldHook: hook,
      body,
      chapters,
      creditsTemplate,
    },
    topHashtags: buildHashtags(short, req.format, creator),
    seoTags: buildSeoTags(short, req.format, creator, req.tone),
    thumbnailConcepts: buildThumbnails(req.format, short, req.tone),
    pinnedComment: `Which moment stayed with you after the last frame — the quiet opening or that final turn in ${short}? Drop your theory below; we're reading every comment. 🌙`,
    communityPost: `New drop: ${short} is live on the channel. ${trimToWord(premiseSentence, 150)} Watch it tonight with headphones on — and tell us what you noticed on the second watch. 🌙`,
  };
}
