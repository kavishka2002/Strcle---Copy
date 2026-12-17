import type { StickerDesign, StickerTemplate, TextElement } from "@/types";
import { createSubjectDesign } from "../lib/design";
import { isEnglishCardSubject, subjectNameForLanguage } from "../lib/subject-labels";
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
  { id: "island", label: "Island Adventures" },
  { id: "sunset", label: "Sunset Readers" },
  { id: "subject-first", label: "Subject at the top" },
  { id: "classic", label: "Classic" }
] as const;
export type SubjectCardLayout = typeof subjectCardLayouts[number]["id"];
export const featuredSubjectCardIds = subjectCardSubjects.filter(subject => subject.id !== "civics").map(subject => subject.id);

const subjectKey = (name: string) => name.normalize("NFC").trim().toLowerCase();
const primarySubjects = [...schoolSubjectGroups.primary, ...schoolSubjectGroups["primary-books"], ...subjectPresets["1-5"]];

type CardMedium = "Sinhala" | "English" | "Tamil";

export function subjectCardLabel(subject: SubjectOption, medium: CardMedium = "Sinhala") {
  if (medium !== "Sinhala") return subjectNameForLanguage(subject, medium);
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

export function resolveSubjectEntries(values: string[], options: SubjectOption[]) {
  const known = new Map<string, SubjectCardOption>();
  for (const item of getSubjectCardCatalog(options)) {
    for (const label of [item.en, item.si, subjectCardLabel(item, "Tamil")]) {
      const key = subjectKey(label);
      if (key && !known.has(key)) known.set(key, item);
    }
  }
  const additions: SubjectOption[] = [];
  const selected = new Map<string, SubjectCardOption>();
  for (const value of values) {
    const name = value.trim().normalize("NFC");
    if (!name) continue;
    const key = subjectKey(name);
    let item = known.get(key);
    if (!item) {
      const option = { en: name, si: name };
      item = getSubjectCardCatalog([option]).find(entry => subjectKey(entry.en) === key);
      if (!item) continue;
      known.set(key, item);
      additions.push(option);
    }
    selected.set(item.id, item);
  }
  return { additions, selected: [...selected.values()] };
}

export function getPrimarySubjectCardIds(catalog: readonly SubjectCardOption[], additional: readonly SubjectOption[] = []) {
  const primaryOptions = [...primarySubjects, ...additional];
  const names = new Set(primaryOptions.map(subject => subjectKey(subject.en.trim() || subject.si)));
  const labels = new Set(primaryOptions.map(subject => subjectKey(subjectCardLabel(subject))));
  return catalog.filter(subject => names.has(subjectKey(subject.en)) || labels.has(subjectKey(subjectCardLabel(subject))))
    .map(subject => subject.id);
}

export const subjectCardAssetUrls: Record<string, string> = Object.fromEntries(
  subjectCardSubjects.flatMap(({ id }) => ["card", "emblem", "colourful", "subject-first", "island", "sunset"].map(part => {
    const key = `subject-card-${id}-${part}`;
    if (part === "island" || part === "sunset") return [key, `/stickers/subject-cards/${part}.svg`];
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

const storyFields = {
  subject: { x: 50, y: 18, width: 78, height: 28, fontSize: 48 },
  name: { x: 50, y: 75, width: 80, height: 10, fontSize: 26 },
  grade: { x: 50, y: 84, width: 78, height: 7, fontSize: 18 },
  school: { x: 50, y: 92, width: 78, height: 7, fontSize: 18 }
};

export const subjectCardTemplates: StickerTemplate[] = subjectCardSubjects.flatMap(({ id, en, color }) => subjectCardLayouts.map(({ id: layout, label }) => {
  const assetId = `subject-card-${id}`;
  const templateId = layout === "classic" ? assetId : `${assetId}-${layout}`;
  const story = layout === "island" || layout === "sunset";
  const layoutFields = story ? storyFields : layout === "subject-first" ? upperSubjectLayouts : fieldLayouts;
  const texts: TextElement[] = (Object.keys(layoutFields) as Array<keyof typeof fieldLayouts>).map(field => ({
    id: `${templateId}-${field}`, field, ...layoutFields[field], text: "", visible: true,
    fontFamily: "Nunito", sinhalaFontFamily: "Noto Sans Sinhala", bold: true,
    fontWeight: field === "name" || field === "subject" ? 700 : 600,
    color: field === "subject" ? "#ffffff" : "#15243f", align: "center",
    wrap: field === "subject", rotation: 0, lineHeight: 1.15, letterSpacing: 0,
    ...(story && field === "subject" ? {
      color: layout === "island" ? "#0064dc" : "#ec305d", gradientEnd: layout === "island" ? "#bb19ae" : "#6425bb",
      outlineColor: "#ffffff", shadowColor: "#403076", fillTextBox: true, rainbowTitle: true
    } : {})
  }));
  return {
    id: templateId, name: layout === "classic" ? en : `${en} · ${label}`, kind: "sticker", labelMode: "full", layout: "centered",
    widthMm: story ? 64 : 90, heightMm: story ? 80 : 55, background: "#fffefa", backgroundAssetId: layout === "classic" ? `${assetId}-card` : templateId,
    borderColor: color, accent: color, borderStyle: "solid", borderWidth: 0.9, radius: 12,
    decoration: "", favourite: false, createdAt: 0, updatedAt: 0, texts,
    images: story
      ? [{ id: `${templateId}-image`, assetId: `${assetId}-emblem`, x: layout === "island" ? 76 : 24, y: 52, width: 36, rotation: layout === "island" ? 7 : -7 }]
      : [{ id: `${templateId}-image`, assetId: `${assetId}-emblem`, x: 15.5, y: layout === "subject-first" ? 61 : 76, width: layout === "classic" ? 25 : 27, rotation: 0 }]
  };
}));

const templatesById = new Map(subjectCardTemplates.map(template => [template.id, template]));

export function subjectCardTemplate(subject: SubjectCardOption, layout: SubjectCardLayout) {
  const base = `subject-card-${subject.artworkId}`;
  return templatesById.get(layout === "classic" ? base : `${base}-${layout}`)!;
}

export function createSubjectCardCollection(
  selected: readonly string[],
  localDetails: { name: string; grade: string; school: string },
  english: { name: string; grade: string; school: string },
  catalog = getSubjectCardCatalog(),
  layout: SubjectCardLayout = "classic",
  medium: CardMedium = "Sinhala",
  layouts: Readonly<Record<string, SubjectCardLayout>> = {},
  englishIds?: ReadonlySet<string>
): StickerDesign {
  const ids = new Set(selected);
  const entries = catalog.filter(subject => ids.has(subject.id))
    .map(subject => ({
      subject: englishIds?.has(subject.id) ? subject.en
        : englishIds && medium === "Sinhala" ? subject.si.trim() || subject.en : subjectCardLabel(subject, medium),
      english: englishIds?.has(subject.id), template: subjectCardTemplate(subject, layouts[subject.id] ?? layout)
    }));
  const first = entries[0];
  if (!first) throw new RangeError("Select at least one subject.");
  const base = { ...first.template, id: "subject-card-collection" };
  const details = medium === "English" ? english : localDetails;
  const design = createSubjectDesign(
    details.name || english.name, details, entries.map(item => item.subject), base, medium,
    medium === "Sinhala" || englishIds?.size ? english : undefined,
    englishIds ? entries.filter(entry => entry.english).map(entry => entry.subject) : undefined
  );
  return {
    ...design,
    independentSubjectText: true,
    texts: design.texts.map(text => text.field === "school"
      ? { ...text, visible: Boolean(details.school.trim() || (design.englishCardSchool ?? "").trim()) } : text),
    printSubjectStyles: entries.map(({ subject, template }) => ({ subject, templateId: template.id })),
    printSubjectCopies: entries.map(({ subject }) => ({ subject, copies: 1 }))
  };
}
