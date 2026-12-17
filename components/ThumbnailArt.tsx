import { getMoodPalette } from "@/lib/mood";
import { cn } from "@/lib/utils";

interface ThumbnailArtProps {
  overlayText: string;
  colorMood: string;
  /** Varies the decorative framing between concepts. */
  seed?: number;
  className?: string;
  compact?: boolean;
}

/**
 * Stylised, purely-CSS cinematic thumbnail art: atmospheric gradient, planet arc,
 * light streaks, scanlines, film grain, vignette + the selected concept's bold overlay text.
 */
export function ThumbnailArt({ overlayText, colorMood, seed = 0, className, compact = false }: ThumbnailArtProps) {
  const palette = getMoodPalette(colorMood, seed);
  const text = (overlayText || "").trim().toUpperCase() || "FIRST LOOK";
  const len = text.length;
  const factor = len <= 10 ? 13 : len <= 16 ? 10.5 : len <= 24 ? 8.2 : 6.6;
  const variant = ((seed % 3) + 3) % 3;

  const planetStyle =
    variant === 0
      ? { width: "62%", aspectRatio: "1 / 1", right: "-18%", top: "-26%" }
      : variant === 1
        ? { width: "54%", aspectRatio: "1 / 1", left: "-16%", top: "-18%" }
        : { width: "70%", aspectRatio: "1 / 1", right: "6%", top: "-40%" };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate h-full w-full overflow-hidden [container-type:inline-size]",
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.via} 52%, ${palette.to} 100%)`,
      }}
    >
      {/* atmospheric glows */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 85% at ${22 + variant * 18}% 10%, ${palette.glowA}, transparent 58%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(95% 75% at ${84 - variant * 12}% 90%, ${palette.glowB}, transparent 62%)`,
        }}
      />

      {/* planet / moon arc */}
      <div
        className="absolute rounded-full border"
        style={{
          ...planetStyle,
          borderColor: `${palette.accent}33`,
          background: `radial-gradient(circle at 35% 35%, ${palette.accent}55, transparent 62%)`,
          boxShadow: `0 0 60px ${palette.glowA}`,
        }}
      />

      {/* horizon glow + line */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{ background: `linear-gradient(to top, ${palette.from} 0%, transparent 100%)` }}
      />
      <div
        className="absolute inset-x-0 bottom-[30%] h-px opacity-50"
        style={{ background: `linear-gradient(to right, transparent, ${palette.accent}, transparent)` }}
      />

      {/* light streaks */}
      <div
        className="absolute left-[8%] top-[22%] h-[2px] w-[26%] rotate-[-18deg] opacity-40 blur-[1px]"
        style={{ background: `linear-gradient(to right, transparent, ${palette.accent})` }}
      />
      {!compact && (
        <div
          className="absolute bottom-[18%] right-[10%] h-[2px] w-[22%] rotate-[-18deg] opacity-30 blur-[1px]"
          style={{ background: `linear-gradient(to left, transparent, ${palette.accent})` }}
        />
      )}

      {/* scanlines, grain, vignette */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div className="film-grain absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(0,0,0,0.64)_100%)]" />

      {/* subtle inner edge */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/10" />

      {/* bold overlay text */}
      <div className="absolute inset-0 flex items-center justify-center p-[8%]">
        <span
          className="block max-w-full text-center font-black uppercase text-white"
          style={{
            fontSize: `clamp(0.72rem, ${factor}cqw, 3rem)`,
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
            textShadow: `0 2px 18px rgba(0,0,0,0.85), 0 1px 2px rgba(0,0,0,0.95), 0 0 36px ${palette.glowB}`,
            overflowWrap: "break-word",
            textWrap: "balance",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
