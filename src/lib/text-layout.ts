import { stickerRowsFor } from "./printing";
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
  return content.split(/\r\n|\r|\n/).flatMap(paragraph => {
    const lines: number[] = [];
    let line = "";
    for (const word of paragraph.trim().split(/\s+/).filter(Boolean)) {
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
    lines.push(line ? measure(line) : 0);
    return lines;
  });
}

export function cardRowKey(text: TextElement) {
  return text.field === "custom" ? text.id : text.field;
}

export type StickerExtraDetail = {
  id: string;
  label: string;
  value: string;
  source: "phone" | "extra";
  index: number;
};

/** Stable rows for phone numbers and optional details rendered below the main fields. */
export function stickerExtraDetails(design: StickerDesign): StickerExtraDetail[] {
  const entries: Array<Omit<StickerExtraDetail, "id">> = [
    { label: "T.P. No.", value: design.phoneNumber ?? "", source: "phone", index: -1 },
    ...(design.extraDetails ?? []).map((item, index) => ({
      label: item.label,
      value: item.value,
      source: "extra" as const,
      index
    }))
  ];
  return entries
    .filter(item => item.value.trim())
    .map((item, index) => ({ ...item, id: `detail-${index}` }));
}

export function visibleStickerTexts(design: StickerDesign) {
  let area = design.writingAreas?.[design.templateId];
  const subject = design.previewedSubject ?? design.texts.find(t => t.field === "subject" && t.visible)?.text ?? "";
  const overrides = stickerRowsFor(design, subject);
  const fields = design.texts.filter(t => {
    const patch = overrides?.[cardRowKey(t)];
    return (patch?.visible ?? t.visible) && (t.text.trim() || patch?.text?.trim() || t.placeholder);
  });
  const blank = !subject && design.labelMode === "full" && !design.fillableMode && design.kind === "sticker"
    && design.texts.some(t => t.field === "subject");
  const slots = design.texts.filter(t => t.field !== "custom" && (
    t.visible || t.field === "subject" || (t.field === "school" && design.omitSchoolWithoutSubject)
  ));
  const reserved = blank ? slots.filter(t => !fields.includes(t)).length : 0;
  const extra = stickerExtraDetails(design);
  if (area || extra.length) fields.sort((a, b) => a.y - b.y || a.x - b.x);
  if (extra.length) {
    const base: TextElement = fields[0] ?? design.texts[0] ?? {
      id: "detail", field: "custom", text: "", visible: true, fontFamily: "Inter", fontSize: 16,
      x: 50, y: 50, width: 90, height: 80, rotation: 0, lineHeight: 1.15, letterSpacing: 0,
      align: "center", color: "#000000", bold: false
    };
    // Share the template's existing text bounds, leaving the artwork visible.
    if (!area) {
      const rows = blank ? [...fields, ...slots] : fields.length ? fields : [base];
      const left = Math.max(3, Math.min(...rows.map(t => t.x - t.width / 2)));
      const right = Math.min(97, Math.max(...rows.map(t => t.x + t.width / 2)));
      const top = Math.max(4, Math.min(...rows.map(t => t.y - (t.height ?? 20) / 2)));
      const bottom = Math.min(96, Math.max(...rows.map(t => t.y + (t.height ?? 20) / 2)));
      area = design.templateId === "bw-school-fill-in"
        ? { left: 4, top: 5, width: 92, height: 90 }
        : { left, top, width: right - left, height: bottom - top };
    }
    extra.forEach(({ id, label, value }) => fields.push({
      ...base, field: "custom", id, customLabel: design.hideCaptions ? "" : label.trim(),
      visible: true, text: value.trim(), placeholder: undefined, rotation: 0, bold: false, wrap: true
    }));
  }
  // Close gaps left by omitted rows without enlarging the remaining text.
  const ordered = [...fields].sort((a, b) => a.y - b.y);
  const top = Math.min(...slots.map(t => t.y - (t.height ?? 20) / 2));
  const bottom = Math.max(...slots.map(t => t.y + (t.height ?? 20) / 2));
  const balance = blank && !area && !fields.some(t => t.field === "custom")
    && slots.every(t => Math.abs(t.x - slots[0].x) < 12) && bottom > top;
  return fields.map((field, index) => {
    const text = design.hideCaptions && field.field !== "custom" ? { ...field, prefix: "" } : field;
    if (!area) {
      if (balance) return { ...text, y: (top + bottom) / 2 + (ordered.indexOf(field) - (fields.length - 1) / 2) * (bottom - top) / fields.length };
      return text;
    }
    const row = area.height * 0.92 / fields.length;
    return {
      ...text, x: area.left + area.width / 2,
      y: area.top + area.height * 0.04 + row * (index + 0.5),
      width: area.width * 0.94, height: area.height * 0.92 / (fields.length + reserved), fillTextBox: true, manualFontSize: false
    };
  }).map(text => {
    const patch = overrides?.[cardRowKey(text)];
    const fitted = text.field === "subject" ? { ...text, manualFontSize: false } : text;
    if (!patch) return fitted;
    return { ...fitted, ...patch, ...(patch.fontSize === undefined ? {} : { manualFontSize: true, fillTextBox: false }) };
  });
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
  const maxFontSize = Math.max(text.field === "subject" ? 2 : MIN_FONT_SIZE, requestedSize);
  const minFontSize = text.field === "subject" && !text.manualFontSize ? 2 : MIN_FONT_SIZE;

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
