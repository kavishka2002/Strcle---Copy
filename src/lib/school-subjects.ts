import { subjectCardLabel, subjectCardSubjects } from "../data/subject-card-templates";
import { portraitText } from "./sinhala";
import { isEnglishCardSubject } from "./subject-labels";
import { schoolLabel, type SchoolLabel, type SchoolText } from "./school-label";
import type { SubjectCardOption } from "../data/subject-card-templates";

export const schoolMedium = { si: "Sinhala", en: "English", ta: "Tamil" } as const;

export function switchSchoolMedium(d: SchoolLabel, medium: keyof typeof schoolMedium, ready=true) {
  const current = d.medium ?? "si";
  const from = schoolLabel(current);
  const to = schoolLabel(medium);
  const text:SchoolText = {school:d.school,subtitle:d.subtitle,captions:d.captions,values:d.values,typing:d.typing};
  const translations = {...d.translations, [current]:text};
  const next = translations[medium];
  const translated = (value:string) => ready && medium==="en" ? portraitText(value,"english") : value;
  return { medium, translations, typing:next?.typing ?? "direct",
    school: next?.school ?? (d.school === from.school ? to.school : translated(d.school)),
    subtitle: next?.subtitle ?? (d.subtitle === from.subtitle ? to.subtitle : translated(d.subtitle)),
    captions: d.captions.map((value,i) => next?.captions[i] ?? to.captions[from.captions.indexOf(value)] ?? translated(value)),
    values: d.values.map((value,i)=>next?.values[i] ?? translated(value)) };
}

export function reorderSchoolFields(d:SchoolLabel,order:number[]) {
  const translations = {...d.translations};
  for (const lang of Object.keys(translations) as (keyof typeof schoolMedium)[]) {
    const text = translations[lang];
    if (text) translations[lang] = {...text,captions:order.map(i=>text.captions[i]??d.captions[i]),values:order.map(i=>text.values[i]??d.values[i])};
  }
  const positions:NonNullable<SchoolLabel["positions"]> = {};
  for(const [key,pos] of Object.entries(d.positions??{})) {
    if(!/^\d+$/.test(key)) positions[key]=pos;
    else if(order.includes(+key)) positions[String(order.indexOf(+key))]=pos;
  }
  return {positions,translations,subjectRow:order.indexOf(d.subjectRow??2),
    captions:order.map(i=>d.captions[i]),values:order.map(i=>d.values[i])};
}

export function schoolCardLanguage(d:SchoolLabel,entry:NonNullable<SchoolLabel["batch"]>[number],subject?:SubjectCardOption) {
  if (!d.mixed) return d.medium??"si";
  return entry.medium ?? (isEnglishCardSubject(subject?.en??entry.custom??"") ? "en" : "si");
}

export function schoolCards(d: SchoolLabel, catalog: SubjectCardOption[], copies: number, ready=true) {
  function localized(medium:keyof typeof schoolMedium) {
    const data = medium===d.medium ? d : {...d,...switchSchoolMedium(d,medium,ready)};
    const convert = (value:string)=>portraitText(value,ready ? data.typing??"direct" : "direct");
    const defaults = schoolLabel(medium);
    return {...data,medium,school:data.school===defaults.school?data.school:convert(data.school),
      subtitle:data.subtitle===defaults.subtitle?data.subtitle:convert(data.subtitle), values:data.values.map(convert)};
  }
  if (!d.batch?.length) return Array.from({length:copies},(_,i)=>localized(d.mixed ? i%2?"en":"si" : d.medium??"si"));
  return d.batch.flatMap(entry => {
    const item = catalog.find(subject => subject.id === entry.id);
    const medium=schoolCardLanguage(d,entry,item);
    const base=localized(medium);
    const color = item && d.subjectColors ? subjectCardSubjects.find(art => art.id === item.artworkId)?.color : undefined;
    const card = { ...base, captions:[...base.captions], values:[...base.values] };
    if (color) { card.primary = color; card.borderColor = color; }
    const row = d.subjectRow ?? 2;
    if (entry.id === "empty") card.values.fill("");
    else if (entry.id === "none") {
      if (row >= 0) { card.captions.splice(row, 1); card.values.splice(row, 1); }
      card.subjectRow = -1;
      card.rowKeys = base.captions.map((_,i)=>i).filter(i=>i!==row);
    } else if (row >= 0) {
      card.values[row] = item ? subjectCardLabel(item, schoolMedium[medium]) : portraitText(entry.custom ?? "",ready ? base.typing??"direct" : "direct");
    }
    return Array<SchoolLabel>(entry.copies).fill(card);
  });
}
