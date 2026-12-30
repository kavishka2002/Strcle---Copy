import type { StickerDesign } from "@/types";
import { titleStops } from "./sticker-paint";
import { resolvedFontWeight, textFontStack } from "./font-catalog";
import { visibleStickerTexts, getDisplayText, getStickerTextFit } from "./text-layout";

const CSS_PIXELS_PER_MM = 96 / 25.4;
const EXPORT_PIXELS_PER_MM = 300 / 25.4;

function cover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  ctx.drawImage(image, (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
    sourceWidth, sourceHeight, x, y, width, height);
}

async function loadImage(id: string, urls: Record<string, string>) {
  if (!urls[id]) throw new Error("Add the missing sticker artwork before exporting.");
  const image = new Image();
  image.src = urls[id];
  try { await image.decode(); }
  catch { throw new Error("One of the sticker images could not be loaded."); }
  return image;
}

function wrapLines(ctx: CanvasRenderingContext2D, value: string, width: number): string[] {
  const clusters = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return value.split(/\r\n|\r|\n/).flatMap(paragraph => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.trim().split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const { segment } of clusters.segment(word)) {
        if (line && ctx.measureText(line + segment).width > width) {
          lines.push(line);
          line = "";
        }
        line += segment;
      }
    }
    lines.push(line);
    return lines;
  });
}

function fill(ctx: CanvasRenderingContext2D, start: string, end: string | undefined, width: number, height: number, rainbow = false) {
  if (!end || !/^#[0-9a-f]{6}$/i.test(start) || !/^#[0-9a-f]{6}$/i.test(end)) return start;
  const gradient = ctx.createLinearGradient(-width / 2, rainbow ? 0 : -height / 4, width / 2, rainbow ? 0 : height / 4);
  gradient.addColorStop(0, start);
  if (rainbow) titleStops.forEach((color, index) => gradient.addColorStop((index + 1) / (titleStops.length + 1), color));
  gradient.addColorStop(1, end);
  return gradient;
}

export async function renderStickerPng(design: StickerDesign, urls: Record<string, string>): Promise<Blob> {
  const [background, images] = await Promise.all([
    design.backgroundAssetId ? loadImage(design.backgroundAssetId, urls) : undefined,
    Promise.all(design.images.map(image => loadImage(image.assetId, urls)))
  ]);
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(design.widthMm * EXPORT_PIXELS_PER_MM);
  canvas.height = Math.round(design.heightMm * EXPORT_PIXELS_PER_MM);
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) throw new Error("This sticker size cannot be exported.");
  const width = design.widthMm * CSS_PIXELS_PER_MM;
  const height = design.heightMm * CSS_PIXELS_PER_MM;
  ctx.scale(canvas.width / width, canvas.height / height);
  const radius = Math.min(width / 2, height / 2, Math.max(0, design.radius));
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, radius);
  ctx.clip();
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.fillStyle = fill(ctx, design.background, design.backgroundGradientEnd, width, height);
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.restore();
  const border = design.borderWidth * CSS_PIXELS_PER_MM;
  if (background) {
    if (design.labelMode === "subject" || design.stretchBackground) {
      ctx.drawImage(background, border, border, width - border * 2, height - border * 2);
    } else {
      cover(ctx, background, border, border, width - border * 2, height - border * 2);
    }
  }
  if (border > 0 || design.innerBorder) {
    ctx.strokeStyle = design.borderColor;
    if (border > 0) {
      ctx.lineWidth = border;
      ctx.setLineDash(design.borderStyle === "dashed" ? [border * 3, border * 2] : design.borderStyle === "dotted" ? [1, border * 2] : []);
      ctx.beginPath();
      ctx.roundRect(border / 2, border / 2, width - border, height - border, Math.max(0, radius - border / 2));
      ctx.stroke();
    }
    if (design.innerBorder && width > 10 && height > 10) {
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(5, 5, width - 10, height - 10, Math.max(0, radius - 5));
      ctx.stroke();
    }
  }

  design.images.forEach((layer, index) => {
    const image = images[index];
    const imageWidth = Math.min(width * layer.width / 100, layer.shape === "full"
      ? height * image.naturalWidth / image.naturalHeight : Infinity);
    const imageHeight = imageWidth * image.naturalHeight / image.naturalWidth;
    ctx.save();
    ctx.translate(width * layer.x / 100, height * layer.y / 100);
    ctx.rotate(layer.rotation * Math.PI / 180);
    if (layer.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, imageWidth / 2, 0, 2 * Math.PI);
      ctx.clip();
      cover(ctx, image, -imageWidth / 2, -imageWidth / 2, imageWidth, imageWidth);
    } else ctx.drawImage(image, -imageWidth / 2, -imageHeight / 2, imageWidth, imageHeight);
    ctx.restore();
  });

  const area = design.writingAreas?.[design.templateId];
  if (area) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(width * area.left / 100, height * area.top / 100, width * area.width / 100, height * area.height / 100);
  }
  for (const text of visibleStickerTexts(design)) {
    const { fontSize } = getStickerTextFit(text, design);
    const boxWidth = width * text.width / 100;
    const boxHeight = height * (text.height ?? 20) / 100;
    const lineHeight = fontSize * text.lineHeight;
    const value = getDisplayText(text);
    const font = `${resolvedFontWeight(text)} ${fontSize}px ${textFontStack(text.fontFamily, text.sinhalaFontFamily)}`;
    await document.fonts.load(font, value);
    ctx.save();
    ctx.translate(width * text.x / 100, height * text.y / 100);
    ctx.rotate(text.rotation * Math.PI / 180);
    ctx.beginPath();
    ctx.rect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);
    ctx.clip();
    ctx.font = font;
    ctx.textAlign = text.align;
    ctx.textBaseline = "middle";
    ctx.letterSpacing = `${text.letterSpacing}px`;
    ctx.fillStyle = fill(ctx, text.color, text.gradientEnd, boxWidth, boxHeight, text.rainbowTitle);
    const lines = text.wrap === false ? [value] : wrapLines(ctx, value, boxWidth);
    const x = text.align === "left" ? -boxWidth / 2 : text.align === "right" ? boxWidth / 2 : 0;
    lines.forEach((line, index) => {
      const y = (index - (lines.length - 1) / 2) * lineHeight;
      if (text.outlineColor) {
        ctx.strokeStyle = text.outlineColor;
        ctx.lineWidth = fontSize * 0.075;
        ctx.lineJoin = "round";
        ctx.strokeText(line, x, y);
      }
      if (text.shadowColor) {
        ctx.shadowColor = text.shadowColor;
        ctx.shadowBlur = fontSize * 0.08;
        ctx.shadowOffsetX = fontSize * 0.075;
        ctx.shadowOffsetY = fontSize * 0.09;
      }
      ctx.fillText(line, x, y);
      ctx.shadowColor = "transparent";
    });
    ctx.restore();
  }

  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error("The browser could not encode the sticker PNG.")), "image/png"));
}

export async function downloadStickerPng(design: StickerDesign, urls: Record<string, string>) {
  const blob = await renderStickerPng(design, urls);
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${design.name.replace(/[<>:"/\\|?*]/g, "-") || "sticker"}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
