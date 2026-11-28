import type { StickerTemplate, TextElement } from "@/types";
import type { CustomArtworkAsset } from "./custom-art-templates";

const photos = [
  ["web-city", "Web Hero City", "#ecf8ff", "#c2e9ff", "#23659b", 32],
  ["rose-ballroom", "Rose Ballroom", "#fff7fb", "#fbd9eb", "#8b335b", 39],
  ["blue-portrait", "Royal Blue Portrait", "#f0fbff", "#c5eaff", "#1c5781", 39],
  ["galactic-team", "Galactic Team", "#f4fce7", "#c9edb3", "#345621", 39],
  ["storybook-rose", "Storybook Rose", "#fff9eb", "#e1f3ff", "#245487", 39],
  ["green-watch", "Green Watch", "#f8ffde", "#d4f397", "#344b16", 30],
  ["neon-adventure", "Neon Adventure", "#f6ffd6", "#d3f487", "#354c0e", 28],
  ["web-pose", "Web Hero Leap", "#fff0f1", "#d5e9ff", "#682d42", 31],
  ["alien-team", "Alien Team", "#f1ffdf", "#cef281", "#395722", 28],
  ["sunset-fairy", "Sunset Fairy", "#fff3e7", "#e2dafa", "#614485", 28],
  ["web-swing", "Web Hero Swing", "#fff3f1", "#cfe4fd", "#71394c", 32],
  ["crystal-ballroom", "Crystal Ballroom", "#effaff", "#d8ecff", "#31578d", 39],
  ["scarlet-dress", "Scarlet Dress", "#fff4f4", "#fcd5dd", "#86233a", 39],
  ["flower-fairy", "Flower Fairy", "#fff4ff", "#e8d9f7", "#604273", 39],
  ["green-action", "Green Action", "#f4ffd8", "#d9ef9d", "#3a5517", 31],
  ["sapphire-dress", "Sapphire Dress", "#f1f8ff", "#d1e7fd", "#2b5286", 39],
  ["rainy-day", "Rainy Day Friends", "#fff4df", "#d4efe5", "#3c604e", 24],
  ["sparkler-night", "Sparkler Night", "#fff1e5", "#e6def5", "#63476d", 39]
] as const;

const assetId = (id: string) => `sticker-photo-${id}`;

export const photoStickerAssets: CustomArtworkAsset[] = photos.map(([id, name]) => ({
  id: assetId(id), name, file: `${assetId(id)}.jpg`, category: "Cartoon"
}));

const fields = [
  ["name", 23, 22, 23],
  ["school", 44, 11, 16],
  ["grade", 62, 11, 16],
  ["subject", 81, 13, 21]
] as const;

export const photoStickerTemplates: StickerTemplate[] = photos.map(([id, name, background, end, accent, width]) => ({
  id: `photo-sticker-${id}`, name, kind: "sticker", layout: "split", widthMm: 90, heightMm: 45,
  background, backgroundGradientEnd: end, accent, borderColor: accent, borderStyle: "solid",
  borderWidth: 0.55, radius: 9, decoration: "", favourite: false, createdAt: 0, updatedAt: 0,
  images: [{ id: `${id}-art`, assetId: assetId(id), x: 23, y: 50, width, rotation: 0 }],
  texts: fields.map(([field, y, fontSize, height]): TextElement => ({
    id: `${id}-${field}`, field, y, fontSize, height, text: "", color: accent, visible: true, wrap: true,
    fontFamily: "Inter", bold: field === "name" || field === "subject", align: "center",
    x: 72, width: 48, rotation: 0, lineHeight: 1.12, letterSpacing: 0
  }))
}));
