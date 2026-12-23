import { scholarSubjects } from "./scholar-subjects";
import type { DesignImage, LanguageMode, StickerDesign, StickerTemplate, TextElement } from "@/types";
import { createSubjectDesign } from "../lib/design";
import { subjectNameForLanguage } from "../lib/subject-labels";
import catalog from "./premium-reference-catalog.json";
import artworkData from "./premium-reference-artwork.json";

export const PREMIUM_REFERENCE_COLLECTION = "Premium Reference Designs";

type LabelMode = NonNullable<StickerTemplate["labelMode"]>;
type Panel = { x: number; width: number; top: number; bottom: number };
type PhotoFrame = Pick<DesignImage, "x" | "y" | "width">;
type Portrait = { panel: Panel; photo?: PhotoFrame; order?: string[]; rows?: number[]; widthMm?: number };
type Artwork = { id: string; file: string; width: number; height: number; transparent: boolean; panel: Panel | null };
const artwork: { backgrounds: Artwork[]; characters: (Artwork & { name: string })[] } = artworkData;

const rightPlaque: Panel = { x: 69.5, width: 48, top: 58, bottom: 93 };
const centerPanel: Panel = { x: 52, width: 55, top: 33, bottom: 70 };
const bottomPlaque: Panel = { x: 50, width: 67, top: 65, bottom: 93 };
const vehiclePlaque: Panel = { x: 50, width: 67, top: 73, bottom: 94 };
const leftPanel: Panel = { x: 34, width: 49, top: 28, bottom: 75 };
const fullOrder = ["name", "school", "grade", "subject"];
const subjectNames = ["බුද්ධාගම", "සිංහල", "ගණිතය", "විද්‍යාව", "ඉතිහාසය", "English"];
const englishSubjectNames = ["Buddhism", "Sinhala", "Mathematics", "Science", "History", "English"];
const colors = { name: "#9f1854", school: "#184778", grade: "#24613b", subject: "#4e247e", custom: "#30456a" };
const englishLabels: Partial<Record<TextElement["field"], string>> = { name: "Name", school: "School", grade: "Grade", subject: "Subject" };
const sinhalaLabels: Partial<Record<TextElement["field"], string>> = { name: "නම", school: "පාසල", grade: "ශ්‍රේණිය", subject: "විෂය" };

const portraitLayouts: Record<string, Portrait> = {
  "character-frames-01": { panel: { x: 50, width: 61, top: 45, bottom: 83 }, widthMm: 62 },
  "character-frames-02": { panel: { x: 36, width: 42, top: 22, bottom: 75 }, photo: { x: 56, y: 85, width: 14 }, order: ["school", "name", "grade", "subject"] },
  "character-frames-03": { panel: { x: 73, width: 42, top: 24, bottom: 82 }, order: ["name", "grade", "school", "subject"] },
  "character-frames-04": { panel: { x: 72, width: 42, top: 17, bottom: 86 }, rows: [24, 47, 69, 81], order: ["name", "grade", "school", "subject"] },
  "character-frames-05": { panel: { x: 73, width: 42, top: 26, bottom: 70 }, photo: { x: 26, y: 43, width: 42 }, order: ["name", "grade", "Roll number", "subject", "school"] },
  "character-frames-06": { panel: { x: 71, width: 43, top: 25, bottom: 80 }, order: ["name", "Age", "Address", "school", "grade", "subject"] },
  "character-frames-07": { panel: { x: 73, width: 42, top: 22, bottom: 83 }, order: ["name", "grade", "subject", "school"] },
  "character-frames-08": { panel: { x: 65, width: 44, top: 31, bottom: 73 } },
  "wide-frames-01": { panel: { x: 58, width: 55, top: 24, bottom: 66 } },
  "wide-frames-02": { panel: { x: 50, width: 49, top: 27, bottom: 70 } },
  "wide-frames-03": { panel: { x: 50, width: 54, top: 20, bottom: 81 } },
  "wide-frames-04": { panel: { x: 53, width: 52, top: 22, bottom: 78 } },
  "wide-frames-05": { panel: leftPanel },
  "wide-frames-06": { panel: centerPanel },
  "wide-frames-07": { panel: leftPanel },
  "wide-frames-08": { panel: { x: 50, width: 55, top: 31, bottom: 73 } },
  "wide-frames-09": { panel: { x: 50, width: 53, top: 28, bottom: 72 } }
};

const referenceAssets = new Map(artwork.backgrounds.map(item => [item.id, item]));
const assetId = (id: string) => `premium-reference-${id}`;

export const premiumReferenceAssetUrls: Record<string, string> = Object.fromEntries([
  ...artwork.backgrounds.map(item => [assetId(item.id), `/stickers/backgrounds/${item.file}`]),
  ...artwork.characters.map(item => [assetId(item.id), `/stickers/characters/${item.file}`])
]);
export const premiumReferenceCharacters = artwork.characters.map(item => ({ id: assetId(item.id), name: item.name }));
export const premiumReferenceBackgrounds = catalog
  .filter(item => referenceAssets.has(item.id))
  .map(item => ({ id: assetId(item.id), name: item.name, category: item.category }));
export const premiumReferenceAlternateBackgrounds = artwork.backgrounds
  .filter(item => item.id === "pink-clouds")
  .map(item => ({ id: assetId(item.id), name: "Cotton Candy Clouds" }));
export const premiumReferenceCategories = [...new Set(premiumReferenceBackgrounds.map(item => item.category))];

const photos = new Map(
  Object.entries(portraitLayouts).flatMap(([id, layout]) => layout.photo ? [[assetId(id), layout.photo] as const] : [])
);

export function getPremiumReferencePhotoFrame(backgroundAssetId?: string): PhotoFrame | undefined {
  return backgroundAssetId ? photos.get(backgroundAssetId) : undefined;
}

function makeTemplate(item: typeof catalog[number], mode: LabelMode, suffix = ""): StickerTemplate {
  const art = referenceAssets.get(item.id)!;
  const layout = portraitLayouts[item.id];
  const badge = item.group === "subjects";
  const panel = art.panel ?? layout?.panel ?? (badge ? bottomPlaque : item.group === "vehicles" ? vehiclePlaque : rightPlaque);
  const widthMm = layout?.widthMm ?? (badge ? 63 : item.group === "vehicles" ? 74 : 90);
  const order = badge ? ["subject"] : layout?.order ?? (
    item.group === "storybook" ? ["name", "subject", "grade", "school"]
      : item.group === "vehicles" ? ["name", "school", "subject", "grade"] : fullOrder
  );
  const shownFields = mode === "name" ? ["name"] : mode === "subject" ? ["subject"] : order;
  const allFields = [...new Set([...fullOrder, ...order])];
  const rowHeight = Math.min((panel.bottom - panel.top) / shownFields.length, 23);
  const templateId = `${assetId(item.id)}${suffix}`;
  const texts: TextElement[] = allFields.map(key => {
    const field = fullOrder.includes(key) ? key as keyof typeof colors : "custom";
    const row = shownFields.indexOf(key);
    const y = shownFields.length === 1 ? (panel.top + panel.bottom) / 2
      : layout?.rows?.[row] ?? panel.top + (Math.max(0, row) + 0.5) * rowHeight;
    return {
      id: `${templateId}-${key}`, field, ...(field === "custom" ? { customLabel: key } : {}),
      prefix: mode === "full" ? (item.group === "vehicles" && suffix !== "-english" ? sinhalaLabels : englishLabels)[field] : undefined,
      text: "", visible: row >= 0, fontFamily: "Nunito", sinhalaFontFamily: "Noto Sans Sinhala",
      fontSize: shownFields.length === 1 ? 28 : field === "name" || field === "subject" ? 15 : 13,
      fontWeight: field === "name" || field === "subject" ? 700 : 600,
      color: badge ? "#18255b" : colors[field], bold: field === "name" || field === "subject",
      x: panel.x, y, width: panel.width, height: shownFields.length === 1 ? Math.min(panel.bottom - panel.top, 25)
        : layout?.rows ? Math.min(rowHeight, 10) : rowHeight,
      align: "center", wrap: true, rotation: 0, lineHeight: 1.22, letterSpacing: 0,
      ...(badge ? { outlineColor: "#ffffff", shadowColor: "#9b87c0" } : {})
    };
  });
  return {
    id: templateId, name: item.name + (suffix === "-name" ? " · Name Only" : suffix === "-subject" ? " · Subject Only" : suffix === "-english" ? " · English Fields" : ""),
    kind: "sticker", labelMode: mode, layout: "split", widthMm, heightMm: Math.round(widthMm * art.height / art.width * 10) / 10,
    background: art.transparent ? "transparent" : "#ffffff", backgroundAssetId: assetId(item.id), borderColor: "#ffffff",
    borderStyle: "solid", borderWidth: 0, radius: 0, decoration: "", accent: colors.subject,
    showCutline: false, favourite: false, createdAt: 0, updatedAt: 0, images: [], texts
  };
}

const available = catalog.filter(item => referenceAssets.has(item.id));
const groupsWithVariants = new Set<string>();
export const premiumReferenceTemplates = available.flatMap(item => {
  const badge = item.group === "subjects";
  const base = makeTemplate(item, badge ? "subject" : "full");
  const designs = item.group === "vehicles" ? [base, makeTemplate(item, "full", "-english")] : [base];
  if (badge || item.group === "cartoon-full" || groupsWithVariants.has(item.group)) return designs;
  groupsWithVariants.add(item.group);
  return [...designs, makeTemplate(item, "name", "-name"), makeTemplate(item, "subject", "-subject")];
});

export const illustratedSubjectTemplates = premiumReferenceTemplates.filter(template =>
  template.id.startsWith("premium-reference-illustrated-subjects-")
);
export const cartoonSubjectTemplates = premiumReferenceTemplates.filter(template =>
  template.id.startsWith("premium-reference-cartoon-subject-")
);
export const cartoonFullTemplates = premiumReferenceTemplates.filter(template =>
  template.id.startsWith("premium-reference-cartoon-full-")
);
export const premiumReferenceTemplateIds = new Set(premiumReferenceTemplates.map(template => template.id));
export const premiumReferenceCategoryByBackground = new Map(premiumReferenceBackgrounds.map(item => [item.id, item.category]));



export function premiumDefaultSubject(templateId: string, english: boolean): string {
  const scholar = /^scholars-(\d+)$/.exec(templateId);
  if (scholar) return scholarSubjects[Number(scholar[1])-4]?.[english ? 0 : 1] ?? "";
  const match = /^premium-reference-(?:illustrated-)?subjects-(0[1-6])$/.exec(templateId);
  return match ? (english ? englishSubjectNames : subjectNames)[Number(match[1]) - 1] : "";
}

export const subjectPrintSets = [
  { id: "illustrated-subjects", name: "Illustrated subject set", templates: illustratedSubjectTemplates },
  { id: "classic-subjects", name: "Classic subject set", templates: premiumReferenceTemplates.filter(template =>
    /^premium-reference-subjects-0[1-6]$/.test(template.id)
  ) }
];

export function subjectPrintSetLabel(template: StickerTemplate, language: LanguageMode) {
  return subjectNameForLanguage({
    en: premiumDefaultSubject(template.id, true),
    si: premiumDefaultSubject(template.id, false)
  }, language);
}

export function createSubjectPrintSet(set: typeof subjectPrintSets[number], language: LanguageMode): StickerDesign {
  const subjects = set.templates.map(template => subjectPrintSetLabel(template, language));
  const design = createSubjectDesign(set.name, { name: "", school: "", grade: "" }, subjects, set.templates[0], language);
  return {
    ...design,
    subjectPrintSetId: set.id,
    printSubjectCopies: subjects.map(subject => ({ subject, copies: 1 })),
    printSubjectStyles: subjects.map((subject, index) => ({ subject, templateId: set.templates[index].id }))
  };
}
