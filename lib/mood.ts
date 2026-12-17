export interface MoodPalette {
  /** Normalised slug. */
  key: string;
  /** Human-friendly display name. */
  name: string;
  from: string;
  via: string;
  to: string;
  glowA: string;
  glowB: string;
  accent: string;
}

const KNOWN_MOODS: Record<string, MoodPalette> = {
  "deep-indigo": {
    key: "deep-indigo",
    name: "Deep Indigo",
    from: "#070b1f",
    via: "#171a4a",
    to: "#312e81",
    glowA: "rgba(129,140,248,0.60)",
    glowB: "rgba(56,189,248,0.38)",
    accent: "#a5b4fc",
  },
  "amber-noir": {
    key: "amber-noir",
    name: "Amber Noir",
    from: "#160b03",
    via: "#3a1b08",
    to: "#7c350c",
    glowA: "rgba(251,191,36,0.55)",
    glowB: "rgba(249,115,22,0.40)",
    accent: "#fcd34d",
  },
  "crimson-neon": {
    key: "crimson-neon",
    name: "Crimson Neon",
    from: "#1c060f",
    via: "#4c0519",
    to: "#881337",
    glowA: "rgba(244,63,94,0.58)",
    glowB: "rgba(168,85,247,0.45)",
    accent: "#fda4af",
  },
  "emerald-mist": {
    key: "emerald-mist",
    name: "Emerald Mist",
    from: "#02130f",
    via: "#053c31",
    to: "#065f46",
    glowA: "rgba(52,211,153,0.50)",
    glowB: "rgba(45,212,191,0.35)",
    accent: "#6ee7b7",
  },
};

const KEYWORD_MOODS: Array<[RegExp, keyof typeof KNOWN_MOODS]> = [
  [/indigo|violet|purple|electric|midnight|violet-dusk/, "deep-indigo"],
  [/amber|noir|gold|sunset|sepia|rust|ember/, "amber-noir"],
  [/crimson|neon|red|magenta|rose|blood|synth/, "crimson-neon"],
  [/emerald|mist|teal|green|forest|jade|mint/, "emerald-mist"],
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function titleCase(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Resolve any AI-provided colour mood slug into a usable cinematic gradient palette. */
export function getMoodPalette(mood: string, seed = 0): MoodPalette {
  const key = (mood || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (KNOWN_MOODS[key]) return KNOWN_MOODS[key];

  for (const [pattern, target] of KEYWORD_MOODS) {
    if (pattern.test(key)) return KNOWN_MOODS[target];
  }

  // Deterministic generated palette for any unexpected mood string.
  const hue = (hashString(key || `mood-${seed}`) + seed * 47) % 360;
  const hueB = (hue + 55) % 360;
  const readable = key || `mood-${seed + 1}`;
  return {
    key: readable,
    name: titleCase(readable),
    from: `hsl(${hue} 55% 7%)`,
    via: `hsl(${hue} 58% 17%)`,
    to: `hsl(${(hue + 18) % 360} 62% 30%)`,
    glowA: `hsla(${(hue + 24) % 360}, 90%, 68%, 0.55)`,
    glowB: `hsla(${hueB}, 85%, 62%, 0.40)`,
    accent: `hsl(${(hue + 30) % 360} 90% 78%)`,
  };
}
