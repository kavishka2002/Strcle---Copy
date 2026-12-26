import type { SinhalaFontFamily, StickerTemplate, TextElement } from "@/types";

/**
 * Blank, caption-free starting points for people who want to make their own
 * sticker design.  The four editable fields are intentionally empty and do
 * not contain baked labels, so users can decide what belongs on the sticker.
 */
const customText = (
  id: string,
  field: TextElement["field"],
  y: number,
  options: Partial<TextElement> = {}
): TextElement => ({
  id: `${id}-${field}`,
  field,
  text: "",
  visible: true,
  fontFamily: "Inter",
  sinhalaFontFamily: "Noto Sans Sinhala" as SinhalaFontFamily,
  fontSize: field === "name" ? 24 : field === "school" ? 13 : 15,
  height: field === "name" ? 20 : 16,
  wrap: true,
  color: "#24445b",
  bold: field === "name" || field === "subject",
  align: "center",
  x: 50,
  y,
  width: 74,
  rotation: 0,
  lineHeight: 1.12,
  letterSpacing: 0,
  ...options
});

const worksheetFields = (id: string, textColor: string, secondaryColor: string, portrait = false): TextElement[] => portrait
  ? [
      customText(id, "name", 68, { color: textColor, fontSize: 8, height: 8, width: 21, x: 42 }),
      customText(id, "school", 74, { color: secondaryColor, fontSize: 5.5, height: 7, width: 22, x: 42 }),
      customText(id, "grade", 80, { color: textColor, fontSize: 5.5, height: 7, width: 22, x: 42 }),
      customText(id, "subject", 86, { color: textColor, fontSize: 6, height: 7, width: 22, x: 42 })
    ]
  : [
      customText(id, "name", 24, { color: textColor, fontSize: 21, width: 56 }),
      customText(id, "school", 35, { color: secondaryColor, fontSize: 12, width: 60 }),
      customText(id, "grade", 47, { color: textColor, fontSize: 14, width: 45 }),
      customText(id, "subject", 59, { color: textColor, fontSize: 15, width: 58 })
    ];

const schoolCrestFields = (id: string): TextElement[] => [
  customText(id, "name", 28, {
    color: "#70131d",
    fontFamily: "Playfair Display",
    fontSize: 18,
    height: 17,
    width: 68,
    x: 59,
    bold: true,
    wrap: false
  }),
  customText(id, "school", 9, {
    color: "#fffaf0",
    fontFamily: "Playfair Display",
    fontSize: 8.5,
    height: 10,
    width: 73,
    x: 59,
    bold: true,
    wrap: false
  }),
  customText(id, "grade", 36, {
    color: "#70131d",
    fontSize: 11,
    height: 10,
    width: 66,
    x: 59,
    wrap: false
  }),
  customText(id, "subject", 43, {
    color: "#70131d",
    fontSize: 12,
    height: 11,
    width: 66,
    x: 59,
    bold: true,
    wrap: false
  })
];

const makeTemplate = (
  id: string,
  name: string,
  background: string,
  backgroundGradientEnd: string,
  borderColor: string,
  accent: string,
  textColor: string,
  secondaryColor: string,
  widthMm: number,
  heightMm: number,
  decoration: string,
  radius: number
): StickerTemplate => ({
  id,
  name,
  kind: "sticker",
  widthMm,
  heightMm,
  background,
  backgroundGradientEnd,
  borderColor,
  accent,
  borderStyle: "solid",
  borderWidth: 1.2,
  innerBorder: true,
  showCutline: false,
  radius,
  layout: "centered",
  decoration,
  labelMode: "full",
  texts: worksheetFields(id, textColor, secondaryColor, id === "custom-design-worksheet"),
  favourite: false,
  createdAt: 0,
  updatedAt: 0
});

export const customDesignTemplates: StickerTemplate[] = [
  makeTemplate(
    "custom-design-worksheet",
    "Custom Design · School Worksheet",
    "#fffef9",
    "#f5fbff",
    "#86a873",
    "#438ac7",
    "#234b78",
    "#5e8b64",
    100,
    140,
    "collection-custom-design-worksheet",
    3
  ),
  makeTemplate(
    "custom-design-sky-frame",
    "Custom Design · Sky Frame",
    "#f5fbff",
    "#e7f4ff",
    "#4c99d4",
    "#2169a8",
    "#1d4c79",
    "#4c7ca6",
    90,
    55,
    "collection-custom-design-frame",
    10
  ),
  makeTemplate(
    "custom-design-pastel-frame",
    "Custom Design · Pastel Frame",
    "#fff9fc",
    "#fff0f7",
    "#d78caf",
    "#bd5d8d",
    "#7b365f",
    "#a65a7f",
    90,
    55,
    "collection-custom-design-frame",
    12
  ),
  makeTemplate(
    "custom-design-mint-frame",
    "Custom Design · Mint Frame",
    "#fbfff8",
    "#eaf8ee",
    "#7cae8b",
    "#3f8b66",
    "#285e47",
    "#5a8e6b",
    90,
    55,
    "collection-custom-design-frame",
    12
  ),
  {
    ...makeTemplate(
      "custom-design-school-crest",
      "Custom Design · Maroon & Gold School Crest",
      "#fffdf8",
      "#fff8ec",
      "#70131d",
      "#d5a32b",
      "#70131d",
      "#70131d",
      100,
      55,
      "collection-school-maroon-gold",
      5
    ),
    texts: schoolCrestFields("custom-design-school-crest")
  }
];

export const customDesignTemplateIds = new Set(customDesignTemplates.map(template => template.id));
