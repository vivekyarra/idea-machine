import { z } from "zod";

export const ReleaseFormatSchema = z.enum([
  "AI Short Film",
  "Music Video",
  "Official Audio / Visualizer",
  "Behind the Scenes",
  "YouTube Short / Teaser",
]);

export const ToneVibeSchema = z.enum([
  "Cinematic & Atmospheric",
  "High-Curiosity / Viral",
  "Raw & Emotional",
  "Experimental / Avant-Garde",
]);

export const TitleAngleSchema = z.enum([
  "Curiosity Gap",
  "Cinematic",
  "Emotional",
  "Search/SEO",
  "Direct",
]);

export const GenerateRequestSchema = z.object({
  topic: z
    .string()
    .min(5, "Describe your song or film in at least 5 characters")
    .max(1000, "Keep the premise under 1000 characters"),
  format: ReleaseFormatSchema,
  tone: ToneVibeSchema,
  creatorName: z
    .string()
    .max(80, "Keep the creator name under 80 characters")
    .optional()
    .default("The Moon Devs"),
  audienceNotes: z
    .string()
    .max(300, "Keep audience notes under 300 characters")
    .optional()
    .default(""),
});

export const TitleOptionSchema = z.object({
  title: z.string().min(1),
  angle: TitleAngleSchema,
  ctrScore: z.number().min(60).max(99),
  rationale: z.string().min(1),
});

export const ThumbnailConceptSchema = z.object({
  conceptName: z.string().min(1),
  overlayText: z.string().min(1),
  visualComposition: z.string().min(1),
  aiImagePrompt: z.string().min(1),
  colorMood: z.string().min(1), // e.g. "deep-indigo", "amber-noir", "crimson-neon", "emerald-mist"
});

export const ChapterSchema = z.object({
  time: z.string().min(1),
  label: z.string().min(1),
});

export const LaunchKitSchema = z.object({
  titles: z.array(TitleOptionSchema).length(5),
  description: z.object({
    aboveFoldHook: z.string().min(1),
    body: z.string().min(1),
    chapters: z.array(ChapterSchema).min(2).max(10),
    creditsTemplate: z.string().min(1),
  }),
  topHashtags: z.array(z.string()).min(3).max(5),
  seoTags: z.array(z.string()).min(10).max(18),
  thumbnailConcepts: z.array(ThumbnailConceptSchema).length(3),
  pinnedComment: z.string().min(1),
  communityPost: z.string().min(1),
});

export type ReleaseFormat = z.infer<typeof ReleaseFormatSchema>;
export type ToneVibe = z.infer<typeof ToneVibeSchema>;
export type TitleAngle = z.infer<typeof TitleAngleSchema>;
export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;
export type TitleOption = z.infer<typeof TitleOptionSchema>;
export type ThumbnailConcept = z.infer<typeof ThumbnailConceptSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type LaunchKit = z.infer<typeof LaunchKitSchema>;

export const RELEASE_FORMATS = ReleaseFormatSchema.options;
export const TONE_VIBES = ToneVibeSchema.options;
export const TITLE_ANGLES = TitleAngleSchema.options;
