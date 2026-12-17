import type { GenerateRequest, LaunchKit } from "./schema";
import { providerLabel } from "./utils";

export interface ExportMeta {
  request: GenerateRequest;
  provider: string;
  demoMode: boolean;
  generatedAt: string;
  selectedTitleIndex: number;
  selectedThumbIndex: number;
}

export const MARKDOWN_FILENAME = "moondeck-launch-kit.md";
export const JSON_FILENAME = "moondeck-launch-kit.json";

/** Full copy-paste YouTube description: hook, body, chapters, credits. */
export function buildFullDescription(kit: LaunchKit): string {
  const { aboveFoldHook, body, chapters, creditsTemplate } = kit.description;
  const chapterBlock = chapters.map((c) => `${c.time} ${c.label}`).join("\n");
  return [aboveFoldHook.trim(), "", body.trim(), "", "Chapters", chapterBlock, "", creditsTemplate.trim()]
    .join("\n")
    .replace(/\n{4,}/g, "\n\n\n");
}

export function buildChaptersText(kit: LaunchKit): string {
  return kit.description.chapters.map((c) => `${c.time} ${c.label}`).join("\n");
}

export function buildHashtagsLine(kit: LaunchKit): string {
  return kit.topHashtags.join(" ");
}

export function buildSeoTagsLine(kit: LaunchKit): string {
  return kit.seoTags.join(", ");
}

export function getSelectedTitle(kit: LaunchKit, index: number): string {
  return (kit.titles[index] ?? kit.titles[0])?.title ?? "";
}

export function getSelectedConcept(kit: LaunchKit, index: number) {
  return kit.thumbnailConcepts[index] ?? kit.thumbnailConcepts[0];
}

/** Clean text kit for pasting straight into YouTube Studio. */
export function buildYouTubeKitText(kit: LaunchKit, selectedTitleIndex: number): string {
  const title = getSelectedTitle(kit, selectedTitleIndex);
  const sections: Array<[string, string]> = [
    ["TITLE", title],
    ["DESCRIPTION", buildFullDescription(kit)],
    ["HASHTAGS", buildHashtagsLine(kit)],
    ["YOUTUBE STUDIO TAGS", buildSeoTagsLine(kit)],
    ["PINNED COMMENT", kit.pinnedComment.trim()],
  ];
  return sections.map(([label, value]) => `${label}\n${value}`).join("\n\n");
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function fenced(value: string, lang = "text"): string {
  const safe = value.replace(/```/g, "``\u200b`");
  return `\`\`\`${lang}\n${safe}\n\`\`\``;
}

/** Formatted Markdown launch brief. */
export function buildMarkdownBrief(kit: LaunchKit, meta: ExportMeta): string {
  const title = getSelectedTitle(kit, meta.selectedTitleIndex);
  const concept = getSelectedConcept(kit, meta.selectedThumbIndex);
  const { request } = meta;
  const generated = new Date(meta.generatedAt);
  const providerText = meta.demoMode ? "Demo Mode (no API key)" : providerLabel(meta.provider);

  const lines: string[] = [];

  lines.push(`# MoonDeck Launch Kit — ${escapeTableCell(title)}`);
  lines.push("");
  lines.push("> Generated with **MoonDeck**, the studio idea machine by The Moon Devs.");
  lines.push(">");
  lines.push(`> **Format:** ${request.format} · **Tone:** ${request.tone} · **Creator:** ${request.creatorName}`);
  lines.push(
    `> **Provider:** ${providerText} · **Generated:** ${
      Number.isNaN(generated.getTime()) ? meta.generatedAt : generated.toISOString()
    }`,
  );
  lines.push("");
  lines.push("## Selected Title");
  lines.push("");
  lines.push(`**${title}**`);
  lines.push("");
  const selectedTitle = getSelectedTitle(kit, meta.selectedTitleIndex);
  lines.push(
    `- Length: ${selectedTitle.length} characters (${selectedTitle.length <= 60 ? "fits mobile" : "truncates on mobile"})`,
  );
  lines.push("");

  lines.push("## Title Options");
  lines.push("");
  lines.push("| # | Title | Angle | Chars | CTR | Why it works |");
  lines.push("|---|-------|-------|-------|-----|--------------|");
  kit.titles.forEach((t, i) => {
    const marker = i === meta.selectedTitleIndex ? "★ " : "";
    lines.push(
      `| ${i + 1} | ${marker}${escapeTableCell(t.title)} | ${escapeTableCell(t.angle)} | ${t.title.length} | ${
        t.ctrScore
      }/100 | ${escapeTableCell(t.rationale)} |`,
    );
  });
  lines.push("");

  lines.push("## Description (copy-paste ready)");
  lines.push("");
  lines.push(fenced(buildFullDescription(kit)));
  lines.push("");

  lines.push("## Chapters");
  lines.push("");
  lines.push(fenced(buildChaptersText(kit)));
  lines.push("");

  lines.push("## Hashtags (above title)");
  lines.push("");
  lines.push(buildHashtagsLine(kit));
  lines.push("");

  lines.push("## YouTube Studio Tags");
  lines.push("");
  lines.push(fenced(buildSeoTagsLine(kit)));
  lines.push("");

  lines.push("## Thumbnail Concepts");
  lines.push("");
  kit.thumbnailConcepts.forEach((c, i) => {
    const marker = i === meta.selectedThumbIndex ? " (selected for preview)" : "";
    lines.push(`### ${i + 1}. ${c.conceptName}${marker}`);
    lines.push("");
    lines.push(`- **Overlay text:** \`${c.overlayText}\``);
    lines.push(`- **Colour mood:** \`${c.colorMood}\``);
    lines.push(`- **Composition:** ${c.visualComposition}`);
    lines.push("");
    lines.push(fenced(c.aiImagePrompt));
    lines.push("");
  });

  lines.push("## Pinned Comment");
  lines.push("");
  lines.push(kit.pinnedComment);
  lines.push("");
  lines.push("## Community Post Teaser");
  lines.push("");
  lines.push(kit.communityPost);
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("### Brief");
  lines.push("");
  lines.push(`- **Premise:** ${request.topic.replace(/\r?\n/g, " ").trim()}`);
  lines.push(`- **Audience notes:** ${request.audienceNotes.trim() || "—"}`);
  lines.push(`- **Previewed thumbnail:** ${concept.conceptName} — “${concept.overlayText}”`);
  lines.push("");
  lines.push("_Built with MoonDeck — the studio idea machine._");
  lines.push("");

  return lines.join("\n");
}

/** Raw structured JSON: LaunchKit at the top level, plus a meta block. */
export function buildJsonExport(kit: LaunchKit, meta: ExportMeta): string {
  return JSON.stringify(
    {
      ...kit,
      meta: {
        app: "MoonDeck",
        studio: "The Moon Devs",
        generatedAt: meta.generatedAt,
        provider: meta.provider,
        demoMode: meta.demoMode,
        request: meta.request,
        selectedTitleIndex: meta.selectedTitleIndex,
        selectedThumbnailIndex: meta.selectedThumbIndex,
      },
    },
    null,
    2,
  );
}
