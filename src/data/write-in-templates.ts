import type { LanguageMode, StickerDesign, StickerTemplate, TextElement } from "@/types";
import { createDesign } from "../lib/design";

const themes = [
  { id: "blue-scholar", name: "Blue Scholar", ink: "#0755af" },
  { id: "pink-notebook", name: "Pink Notebook", ink: "#b82970" },
  { id: "purple-reader", name: "Purple Reader", ink: "#6834a6" },
  { id: "sunny-schoolgirl", name: "Sunny Schoolgirl", ink: "#a45704" },
  { id: "skate-club", name: "Skate Club", ink: "#297b31" },
  { id: "robot-buddy", name: "Robot Buddy", ink: "#117985" },
  { id: "space-pilot", name: "Space Pilot", ink: "#3e328b" },
  { id: "rainbow-kitten", name: "Rainbow Kitten", ink: "#a7358b" },
  { id: "little-elephant", name: "Little Elephant", ink: "#087c88" }
];

export const writeInAssetUrls = Object.fromEntries(themes.flatMap(({ id }) => ["frame", "mascot"].map(part =>
  [`write-in-${id}-${part}`, `/stickers/write-in/${id}-${part}.webp`]
)));

const writeInFields = ["name", "grade", "school", "subject"] as const;
type WriteInField = typeof writeInFields[number];
export type WriteInDetails = Record<WriteInField, string>;
export const emptyWriteInDetails: WriteInDetails = { name: "", grade: "", school: "", subject: "" };
export type FillableMode = "blank" | "filled";

export const writeInTemplates: StickerTemplate[] = themes.map(({ id, name, ink }) => ({
  id: `write-in-${id}`, name, kind: "sticker", labelMode: "full", widthMm: 88, heightMm: 54,
  background: "#ffffff", backgroundAssetId: `write-in-${id}-frame`,
  borderColor: ink, accent: ink, borderStyle: "solid", borderWidth: 0, radius: 14,
  layout: "split", decoration: "", favourite: false, createdAt: 0, updatedAt: 0,
  images: [{ id: `write-in-${id}-mascot`, assetId: `write-in-${id}-mascot`, x: 22, y: 54, width: 41, rotation: 0 }],
  texts: writeInFields.map((field, index): TextElement => ({
    id: `write-in-${id}-${field}`, field, text: "", visible: true, fontFamily: "Nunito",
    sinhalaFontFamily: "Noto Sans Sinhala", bold: true, fontSize: 18, color: "#182747",
    align: "left", wrap: false, x: 69, y: 25 + index * 16.5, width: 45, height: 15,
    rotation: 0, lineHeight: 1.16, letterSpacing: 0
  }))
}));

const captions: Record<LanguageMode, WriteInDetails> = {
  English: { name: "Name", grade: "Grade", school: "School", subject: "Subject" },
  Sinhala: { name: "නම", grade: "ශ්‍රේණිය", school: "පාසල", subject: "විෂය" },
  "Sinhala + English": { name: "නම", grade: "ශ්‍රේණිය", school: "පාසල", subject: "විෂය" },
  Tamil: { name: "பெயர்", grade: "தரம்", school: "பள்ளி", subject: "பாடம்" }
};

export function createFillableSticker(
  template: StickerTemplate,
  language: LanguageMode,
  mode: FillableMode,
  details: WriteInDetails,
  includeSubject: boolean,
  customDetails: Record<string, string> = {}
): StickerDesign {
  const source = template.texts?.length === 0 ? { ...template, texts: undefined } : template;
  const design = createDesign(mode === "filled" ? details.name.trim() || template.name : template.name, details, source, language);
  const isNewTemplate = writeInTemplates.some(item => item.id === template.id);
  const customFields = template.texts?.filter(field => field.field === "custom") ?? [];
  let customIndex = 0;
  const texts = design.texts.map(field => {
    const { field: key } = field;
    if (key === "custom") {
      const definition = customFields[customIndex++];
      const text = mode === "filled" ? customDetails[definition?.id ?? ""]?.trim() ?? "" : "";
      return { ...field, text, visible: definition?.visible !== false && (mode === "blank" || Boolean(text)),
        placeholder: mode === "blank" ? "........................" : undefined, wrap: false };
    }
    const visible = template.labelMode === "name" ? key === "name"
      : template.labelMode === "subject" ? key === "subject"
        : (key !== "subject" || includeSubject) && template.texts?.find(item => item.field === key)?.visible !== false;
    const text = mode === "filled" ? details[key].trim() : "";
    return {
      ...field, text, visible: visible && (mode === "blank" || Boolean(text)), wrap: false,
      ...(isNewTemplate && !includeSubject ? { y: 28 + writeInFields.indexOf(key) * 21 } : {}),
      prefix: captions[language][key],
      placeholder: mode === "blank" ? "........................" : undefined
    };
  });
  return { ...design, texts, fillableMode: mode };
}
