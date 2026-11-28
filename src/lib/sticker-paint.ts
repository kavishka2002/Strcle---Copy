import type { CSSProperties } from "react";
import type { TextElement } from "@/types";

export function stickerFill(start: string, end?: string): string {
  return end && /^#[0-9a-f]{6}$/i.test(end) && /^#[0-9a-f]{6}$/i.test(start)
    ? `linear-gradient(105deg, ${start}, ${end})`
    : start;
}

export function stickerTextPaint(text: Pick<TextElement, "color" | "gradientEnd">): CSSProperties {
  const fill = stickerFill(text.color, text.gradientEnd);
  return fill === text.color ? { color: text.color } : {
    color: text.color,
    backgroundImage: fill,
    backgroundClip: "text",
    WebkitTextFillColor: "transparent"
  };
}
