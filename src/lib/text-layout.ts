import type { StickerDesign, TextElement } from "@/types";

import { resolvedFontWeight, textFontStack } from "./font-catalog";

const MIN_FONT_SIZE = 5;
const PX_PER_MM = 96 / 25.4;

function glyphWidth(character: string): number {
  if (/\s/.test(character)) return 0.3;
  if (/[\u0b80-\u0bff\u0d80-\u0dff]/.test(character)) return 0.82;
  return 0.56;
}

function lineWidths(content: string, maxWidth: number, measure: (line: string) => number): number[] {
  const lines: number[] = [];
  let line = "";
  for (const word of content.trim().split(/\s+/)) {
    const combined = line ? `${line} ${word}` : word;
    if (measure(combined) <= maxWidth) {
      line = combined;
      continue;
    }
    if (line) lines.push(measure(line));
    line = "";
    for (const character of word) {
      if (line && measure(line + character) > maxWidth) {
        lines.push(measure(line));
        line = "";
      }
      line += character;
    }
  }
  lines.push(measure(line));
  return lines;
}

export function getDisplayText(text: TextElement): string {
  const label = (text.field === "custom" ? text.customLabel : text.prefix)?.trim();
  const value = text.text || text.placeholder || "";
  return label ? `${label}: ${value}` : value;
}

export function getFittedFontSize(
  text: TextElement,
  stickerWidthMm: number,
  stickerHeightMm: number,
  measureText?: (line: string, fontSize: number) => number
): { fontSize: number; fits: boolean } {
  const content = getDisplayText(text);
  const widthMm = stickerWidthMm * text.width / 100;
  const heightMm = stickerHeightMm * (text.height ?? 20) / 100;
  const availableWidth = widthMm * PX_PER_MM;
  const availableHeight = heightMm * PX_PER_MM;
  const heightLimit = availableHeight / Math.max(0.1, text.lineHeight);
  const requestedSize = text.fillTextBox ? Math.floor(heightLimit * 2) / 2 : text.fontSize;
  const maxFontSize = Math.max(MIN_FONT_SIZE, requestedSize);
  const minFontSize = Math.min(MIN_FONT_SIZE, maxFontSize);

  const fitsAtSize = (fontSize: number) => {
    const measure = (line: string) => (measureText?.(line, fontSize)
      ?? [...line].reduce((width, character) => width + glyphWidth(character) * fontSize, 0))
      + [...line].length * text.letterSpacing;
    const widths = text.wrap === false ? [measure(content)] : lineWidths(content, availableWidth, measure);
    return widths.every(width => width <= availableWidth) && widths.length * fontSize * text.lineHeight <= availableHeight;
  };

  if (text.manualFontSize && !text.fillTextBox) {
    return { fontSize: text.fontSize, fits: fitsAtSize(text.fontSize) };
  }

  for (let fontSize = maxFontSize; fontSize >= minFontSize; fontSize -= 0.5) {
    if (fitsAtSize(fontSize)) return { fontSize, fits: true };
  }

  return { fontSize: minFontSize, fits: false };
}

let measuringContext: CanvasRenderingContext2D | null | undefined;

export function getStickerTextFit(
  text: TextElement,
  sticker: Pick<StickerDesign, "widthMm" | "heightMm" | "borderWidth">
) {
  if (measuringContext === undefined && typeof document !== "undefined") {
    measuringContext = document.createElement("canvas").getContext("2d");
  }
  const context = measuringContext;
  const fontFamily = textFontStack(text.fontFamily, text.sinhalaFontFamily);
  const weight = resolvedFontWeight(text);
  const border = sticker.borderWidth * 2;
  return getFittedFontSize(text, sticker.widthMm - border, sticker.heightMm - border,
    context ? (line, size) => {
      const font = `${weight} ${size}px ${fontFamily}`;
      if (context.font !== font) context.font = font;
      return context.measureText(line).width;
    } : undefined);
}
