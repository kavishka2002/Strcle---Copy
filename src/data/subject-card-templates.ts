import type { StickerDesign, StickerTemplate, TextElement } from "@/types";
import { createSubjectDesign } from "../lib/design";
import { isEnglishCardSubject } from "../lib/subject-labels";
import type { SubjectOption } from "../lib/subject-presets";
import { schoolSubjectGroups } from "./school-subjects";
import { subjectPresets } from "./templates";

export const subjectCardSubjects = [
  { id: "mathematics", en: "Mathematics", si: "ගණිතය", color: "#1558a2" },
  { id: "sinhala", en: "Sinhala", si: "සිංහල", color: "#b61e40" },
  { id: "english", en: "English", si: "ඉංග්‍රීසි", color: "#087554" },
  { id: "science", en: "Science", si: "විද්‍යාව", color: "#613a9f" },
  { id: "history", en: "History", si: "ඉතිහාසය", color: "#895021" },
  { id: "civics", en: "Civic Education", si: "පුරවැසි අධ්‍යාපනය", color: "#087586" },
  { id: "aesthetic", en: "Aesthetic Education", si: "රසාස්වාදය", color: "#a92e72" },
  { id: "health", en: "Health", si: "සෞඛ්‍යය", color: "#15557b" },
  { id: "buddhism", en: "Buddhism", si: "බුද්ධ ධර්මය", color: "#a84416" },
  { id: "geography", en: "Geography", si: "භූගෝල විද්‍යාව", color: "#087586" },
  { id: "ict", en: "Information & Communication Technology", si: "තොරතුරු හා සන්නිවේදන තාක්ෂණය", color: "#124b9c" },
  { id: "music", en: "Music", si: "සංගීතය", color: "#925900" },
  { id: "sports", en: "Sports and Physical Education", si: "ක්‍රීඩා සහ ශාරීරික අධ්‍යාපනය", color: "#6125a2" }
] as const;
type ArtworkId = typeof subjectCardSubjects[number]["id"];
export type SubjectCardOption = SubjectOption & { id: string; artworkId: ArtworkId };
export const subjectCardLayouts = [
  { id: "colourful", label: "Colourful" },
  { id: "subject-first", label: "Subject at the top" },
  { id: "classic", label: "Classic" }
] as const;
export type SubjectCardLayout = typeof subjectCardLayouts[number]["id"];
export const featuredSubjectCardIds = subjectCardSubjects.filter(subject => subject.id !== "civics").map(subject => subject.id);

const subjectKey = (name: string) => name.normalize("NFC").trim().toLowerCase();
const primarySubjects = [...schoolSubjectGroups.primary, ...schoolSubjectGroups["primary-books"], ...subjectPresets["1-5"]];

export function subjectCardLabel(subject: SubjectOption) {
  return isEnglishCardSubject(subject.en) ? subject.en : subject.si.trim() || subject.en;
}

export function getSubjectCardCatalog(additional: readonly SubjectOption[] = []): SubjectCardOption[] {
  const byName = new Map<string, SubjectCardOption>();
  const labels = new Set<string>();
  for (const option of [...subjectCardSubjects, ...additional, ...Object.values(schoolSubjectGroups).flat(), ...Object.values(subjectPresets).flat()]) {
    const name = subjectKey(option.en.trim() || option.si);
    if (!name) continue;
    const label = subjectKey(subjectCardLabel(option));
    if (byName.has(name) || labels.has(label)) continue;
    const artworkId: ArtworkId = "id" in option ? option.id
      : /ict|technology|comput|digital/.test(name) ? "ict"
        : /sports|physical|fitness/.test(name) ? "sports"
          : /health|nutrition/.test(name) ? "health"
            : /math|number|account/.test(name) ? "mathematics"
              : /environment|geograph|agricultur|nature/.test(name) ? "geography"
                : /science|biology|chemistry|physics/.test(name) ? "science"
                  : /civic|commerce|business|economics/.test(name) ? "civics"
                    : /history|culture/.test(name) ? "history"
                      : /religion|buddh/.test(name) ? "buddhism"
                        : /music|singing/.test(name) ? "music"
                          : /art|craft|danc|drama/.test(name) ? "aesthetic"
                            : isEnglishCardSubject(option.en) ? "english" : "sinhala";
    byName.set(name, { en: option.en.trim() || option.si.trim(), si: option.si, artworkId, id: "id" in option ? option.id : `catalog:${name}` });
    labels.add(label);
  }
  return [...byName.values()];
}

export function getPrimarySubjectCardIds(catalog: readonly SubjectCardOption[], additional: readonly SubjectOption[] = []) {
  const primaryOptions = [...primarySubjects, ...additional];
  const names = new Set(primaryOptions.map(subject => subjectKey(subject.en.trim() || subject.si)));
  const labels = new Set(primaryOptions.map(subject => subjectKey(subjectCardLabel(subject))));
  return catalog.filter(subject => names.has(subjectKey(subject.en)) || labels.has(subjectKey(subjectCardLabel(subject))))
    .map(subject => subject.id);
}

export const subjectCardAssetUrls: Record<string, string> = Object.fromEntries(
  subjectCardSubjects.flatMap(({ id }) => ["card", "emblem", "colourful", "subject-first"].map(part => {
    const key = `subject-card-${id}-${part}`;
    return [key, `/stickers/subject-cards/${id}-${part}.webp`];
  }))
);

const fieldLayouts = {
  name: { x: 50, y: 15, width: 92, height: 24, fontSize: 34 },
  grade: { x: 50, y: 36, width: 88, height: 16, fontSize: 22 },
  school: { x: 50, y: 52, width: 92, height: 16, fontSize: 22 },
  subject: { x: 63, y: 78, width: 62, height: 23, fontSize: 37 }
};

const upperSubjectLayouts = {
  name: { ...fieldLayouts.name, y: 14, fontSize: 31 },
  grade: { ...fieldLayouts.grade, x: 63, y: 61, width: 60 },
  school: { ...fieldLayouts.school, x: 63, y: 75, width: 60 },
  subject: { ...fieldLayouts.subject, y: 38.5, height: 20 }
};

export const subjectCardTemplates: StickerTemplate[] = subjectCardSubjects.flatMap(({ id, en, color }) => subjectCardLayouts.map(({ id: layout, label }) => {
  const assetId = `subject-card-${id}`;
  const templateId = layout === "classic" ? assetId : `${assetId}-${layout}`;
  const layoutFields = layout === "subject-first" ? upperSubjectLayouts : fieldLayouts;
  const texts: TextElement[] = (Object.keys(layoutFields) as Array<keyof typeof fieldLayouts>).map(field => ({
    id: `${templateId}-${field}`, field, ...layoutFields[field], text: "", visible: true,
    fontFamily: "Nunito", sinhalaFontFamily: "Noto Sans Sinhala", bold: true,
    fontWeight: field === "name" || field === "subject" ? 700 : 600,
    color: field === "subject" ? "#ffffff" : "#15243f", align: "center",
    wrap: field === "subject", rotation: 0, lineHeight: 1.15, letterSpacing: 0
  }));
  return {
    id: templateId, name: layout === "classic" ? en : `${en} · ${label}`, kind: "sticker", labelMode: "full", layout: "centered",
    widthMm: 90, heightMm: 55, background: "#fffefa", backgroundAssetId: layout === "classic" ? `${assetId}-card` : templateId,
    borderColor: color, accent: color, borderStyle: "solid", borderWidth: 0.9, radius: 12,
    decoration: "", favourite: false, createdAt: 0, updatedAt: 0, texts,
    images: [{ id: `${templateId}-image`, assetId: `${assetId}-emblem`, x: 15.5, y: layout === "subject-first" ? 61 : 76, width: layout === "classic" ? 25 : 27, rotation: 0 }]
  };
}));

const templatesById = new Map(subjectCardTemplates.map(template => [template.id, template]));

export function subjectCardTemplate(subject: SubjectCardOption, layout: SubjectCardLayout) {
  const base = `subject-card-${subject.artworkId}`;
  return templatesById.get(layout === "classic" ? base : `${base}-${layout}`)!;
}

export function createSubjectCardCollection(
  selected: readonly string[],
  sinhala: { name: string; grade: string; school: string },
  english: { name: string; grade: string; school: string },
  catalog = getSubjectCardCatalog(),
  layout: SubjectCardLayout = "classic"
): StickerDesign {
  const ids = new Set(selected);
  const entries = catalog.filter(subject => ids.has(subject.id))
    .map(subject => ({ subject: subjectCardLabel(subject), template: subjectCardTemplate(subject, layout) }));
  const first = entries[0];
  if (!first) throw new RangeError("Select at least one subject.");
  const base = { ...first.template, id: "subject-card-collection" };
  const design = createSubjectDesign(
    sinhala.name || english.name, sinhala, entries.map(item => item.subject), base, "Sinhala", english
  );
  return {
    ...design,
    independentSubjectText: true,
    texts: design.texts.map(text => text.field === "school"
      ? { ...text, visible: Boolean(sinhala.school.trim() || english.school.trim()) } : text),
    printSubjectStyles: entries.map(({ subject, template }) => ({ subject, templateId: template.id })),
    printSubjectCopies: entries.map(({ subject }) => ({ subject, copies: 1 }))
  };
}
