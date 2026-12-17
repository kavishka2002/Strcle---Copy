import { subjectCardLabel, subjectCardSubjects } from "../data/subject-card-templates";
import { portraitText } from "./sinhala";
import { schoolLabel, type SchoolLabel } from "./school-label";
import type { SubjectCardOption } from "../data/subject-card-templates";

export const schoolMedium = { si: "Sinhala", en: "English", ta: "Tamil" } as const;

export function switchSchoolMedium(d: SchoolLabel, medium: keyof typeof schoolMedium) {
  const from = schoolLabel(d.medium ?? "si");
  const to = schoolLabel(medium);
  return { medium, school: d.school === from.school ? to.school : d.school,
    subtitle: d.subtitle === from.subtitle ? to.subtitle : d.subtitle,
    captions: d.captions.map(text => to.captions[from.captions.indexOf(text)] ?? text) };
}

export function schoolCards(d: SchoolLabel, catalog: SubjectCardOption[], copies: number) {
  const medium = d.medium ?? "si";
  const convert = (value: string) => portraitText(value, d.typing ?? "direct");
  const defaults = schoolLabel(medium);
  const base = { ...d, school:d.school === defaults.school ? d.school : convert(d.school),
    subtitle:d.subtitle === defaults.subtitle ? d.subtitle : convert(d.subtitle),
    values:d.values.map(convert) };
  if (!d.batch?.length) return Array<SchoolLabel>(copies).fill(base);
  return d.batch.flatMap(entry => {
    const item = catalog.find(subject => subject.id === entry.id);
    const color = item && d.subjectColors ? subjectCardSubjects.find(art => art.id === item.artworkId)?.color : undefined;
    const card = { ...base, captions:[...base.captions], values:[...base.values] };
    if (color) { card.primary = color; card.borderColor = color; }
    const row = d.subjectRow ?? 2;
    if (entry.id === "empty") card.values.fill("");
    else if (entry.id === "none") {
      if (row >= 0) { card.captions.splice(row, 1); card.values.splice(row, 1); }
    } else if (row >= 0) {
      card.values[row] = item ? subjectCardLabel(item, schoolMedium[medium]) : convert(entry.custom ?? "");
    }
    return Array<SchoolLabel>(entry.copies).fill(card);
  });
}
