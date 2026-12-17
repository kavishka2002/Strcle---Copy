import type { CSSProperties } from "react";
import type { TextElement } from "@/types";

export function stickerFill(start: string, end?: string): string {
  return end && /^#[0-9a-f]{6}$/i.test(end) && /^#[0-9a-f]{6}$/i.test(start)
    ? `linear-gradient(105deg, ${start}, ${end})`
    : start;
}

export const titleStops = ["#ff4800", "#49a500", "#8433ba", "#ec176d", "#009aa7"];

export function stickerTextPaint(text: Pick<TextElement, "color" | "gradientEnd" | "outlineColor" | "shadowColor" | "rainbowTitle">): CSSProperties {
  const fill = text.rainbowTitle && text.gradientEnd
    ? `linear-gradient(90deg, ${[text.color, ...titleStops, text.gradientEnd].join(", ")})`
    : stickerFill(text.color, text.gradientEnd);
  return {
    color: text.color,
    ...(fill === text.color ? {} : { backgroundImage: fill, backgroundClip: "text", WebkitTextFillColor: "transparent" }),
    ...(text.outlineColor ? { WebkitTextStroke: `0.075em ${text.outlineColor}`, paintOrder: "stroke fill" } : {}),
    ...(text.shadowColor ? { textShadow: `0.075em 0.09em 0.08em ${text.shadowColor}` } : {})
  };
}
