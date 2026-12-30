import type { AssetCategory, DesignImage, StickerTemplate, TextElement } from "@/types";
import entries from "./user-picture-template-config.json";

const assetFolder = "user-template-art";
const idPrefix = "user-picture-";

type UserPictureEntry = {
  id: string;
  name: string;
  source: string;
  category: AssetCategory;
  featured?: boolean;
};

type Palette = { paper: string; border: string; accent: string; secondary: string };

const palettes: Record<AssetCategory, Palette[]> = {
  Sports: [
    { paper: "#f4f7fb", border: "#263b5b", accent: "#102542", secondary: "#e84c3d" },
    { paper: "#fff7ef", border: "#e76f2e", accent: "#382519", secondary: "#f1b84b" },
    { paper: "#f1f8f4", border: "#36796c", accent: "#173d37", secondary: "#7dbb70" },
    { paper: "#f4f3fa", border: "#60508b", accent: "#2a2346", secondary: "#a68be0" },
    { paper: "#fff8e8", border: "#ba8424", accent: "#3c2a10", secondary: "#f2c44e" }
  ],
  Custom: [
    { paper: "#fff7e6", border: "#c4522b", accent: "#3c2021", secondary: "#f3b13f" },
    { paper: "#f1f6ff", border: "#436db4", accent: "#1c315b", secondary: "#57a7df" },
    { paper: "#fff1ed", border: "#a9433d", accent: "#472323", secondary: "#eab05d" },
    { paper: "#f1f8ed", border: "#447c49", accent: "#203b28", secondary: "#d9a63e" }
  ],
  Cartoon: [
    { paper: "#fff1f7", border: "#d34f91", accent: "#522242", secondary: "#8a61ca" },
    { paper: "#f1f4ff", border: "#566eb4", accent: "#1d2d63", secondary: "#e44d50" },
    { paper: "#fff5e9", border: "#d58037", accent: "#55301e", secondary: "#f0c14a" },
    { paper: "#eff9f8", border: "#418c91", accent: "#1e4b55", secondary: "#e66a80" }
  ],
  Animals: [
    { paper: "#fff4e9", border: "#b47b55", accent: "#51372a", secondary: "#e3b477" },
    { paper: "#f5f8f3", border: "#80966f", accent: "#3c4b37", secondary: "#d1a78b" },
    { paper: "#f4f6fb", border: "#7889a5", accent: "#35445e", secondary: "#d7a6a9" }
  ],
  Flowers: [{ paper: "#fff4f8", border: "#d382a0", accent: "#63334d", secondary: "#edb5cc" }],
  Nature: [{ paper: "#f2f8ee", border: "#7d9d65", accent: "#36533c", secondary: "#d8ae67" }],
  School: [{ paper: "#f1f6ff", border: "#6380b1", accent: "#2d3e5d", secondary: "#e2aa56" }],
  Space: [{ paper: "#f2f0ff", border: "#7461ae", accent: "#342657", secondary: "#b5a1ec" }]
};

const typedEntries = entries as UserPictureEntry[];

export const userPictureAssets = typedEntries.map(entry => ({
  id: `${idPrefix}${entry.id}`,
  name: entry.name,
  file: `${entry.id}.${entry.source.split(".").pop()?.toLowerCase() ?? "jpg"}`,
  folder: assetFolder,
  category: entry.category,
  source: entry.source
}));

function makeText(templateId: string, field: TextElement["field"], y: number, fontSize: number, height: number, color: string): TextElement {
  return {
    id: `${templateId}-${field}`,
    field,
    text: "",
    visible: true,
    fontFamily: "Nunito",
    sinhalaFontFamily: "Noto Sans Sinhala",
    fontSize,
    color,
    bold: field === "name" || field === "subject",
    align: "center",
    x: 71,
    y,
    width: 49,
    height,
    wrap: true,
    rotation: 0,
    lineHeight: 1.12,
    letterSpacing: 0
  };
}

const generatedUserPictureTemplates: StickerTemplate[] = typedEntries.map((entry, index) => {
  const templateId = `${idPrefix}${entry.id}`;
  const paletteSet = palettes[entry.category];
  const palette = paletteSet[index % paletteSet.length];
  const assetId = `${idPrefix}${entry.id}`;
  const image: DesignImage = {
    id: `${templateId}-art`,
    assetId,
    x: 24,
    y: 50,
    width: 44,
    rotation: 0
  };
  return {
    id: templateId,
    name: entry.name,
    kind: "sticker",
    widthMm: 90,
    heightMm: 55,
    background: palette.paper,
    borderColor: palette.border,
    accent: palette.accent,
    borderStyle: "solid",
    radius: 13,
    borderWidth: 1.2,
    innerBorder: true,
    showCutline: false,
    layout: "split",
    decoration: "collection-user-photo-sticker",
    images: [image],
    texts: [
      makeText(templateId, "name", 22, 18, 15, palette.accent),
      makeText(templateId, "school", 42, 11.5, 13, palette.accent),
      makeText(templateId, "grade", 61, 10, 12, palette.accent),
      makeText(templateId, "subject", 79, 12, 13, palette.accent)
    ],
    favourite: !!entry.featured,
    createdAt: 0,
    updatedAt: 0
  };
});

const rumiDreamPopTemplateId = `${idPrefix}rumi-dream-pop`;
const rumiDreamPopTemplate: StickerTemplate = {
  id: rumiDreamPopTemplateId,
  name: "Rumi Dream Pop",
  kind: "sticker",
  widthMm: 90,
  heightMm: 55,
  background: "#f8f1ff",
  backgroundGradientEnd: "#ffe8f5",
  borderColor: "#9250ad",
  accent: "#542969",
  borderStyle: "solid",
  radius: 14,
  borderWidth: 1.5,
  innerBorder: true,
  showCutline: false,
  layout: "split",
  decoration: "collection-user-photo-sticker",
  images: [{ id: `${rumiDreamPopTemplateId}-art`, assetId: `${idPrefix}rumi-spotlight`, x: 24, y: 50, width: 44, rotation: 0 }],
  texts: [
    makeText(rumiDreamPopTemplateId, "name", 22, 19, 16, "#542969"),
    makeText(rumiDreamPopTemplateId, "school", 42, 11.5, 13, "#542969"),
    makeText(rumiDreamPopTemplateId, "grade", 61, 10.5, 12, "#542969"),
    makeText(rumiDreamPopTemplateId, "subject", 80, 12.5, 14, "#542969")
  ],
  favourite: true,
  createdAt: 0,
  updatedAt: 0
};

export const userPictureTemplates: StickerTemplate[] = [...generatedUserPictureTemplates, rumiDreamPopTemplate];
export const userPictureTemplateIds = new Set(userPictureTemplates.map(template => template.id));
