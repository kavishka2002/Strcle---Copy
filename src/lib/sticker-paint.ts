import type { CSSProperties } from "react";
import type { TextElement } from "@/types";

export function stickerFill(start: string, end?: string): string {
  return end && /^#[0-9a-f]{6}$/i.test(end) && /^#[0-9a-f]{6}$/i.test(start)
    ? `linear-gradient(105deg, ${start}, ${end})`
    : start;
}

export function stickerTextPaint(text: Pick<TextElement, "color" | "gradientEnd" | "outlineColor" | "shadowColor">): CSSProperties {
  const fill = stickerFill(text.color, text.gradientEnd);
  return {
    color: text.color,
    ...(fill === text.color ? {} : { backgroundImage: fill, backgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ...(text.outlineColor ? { WebkitTextStroke: `0.075em ${text.outlineColor}`, paintOrder: "stroke fill" } : {}),
    ...(text.shadowColor ? { textShadow: `0.075em 0.09em 0.08em ${text.shadowColor}` } : {})
  };
}
