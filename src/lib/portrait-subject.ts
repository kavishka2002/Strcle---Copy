import { getSubjectCardCatalog, subjectCardLabel, subjectCardSubjects } from "../data/subject-card-templates";

export const portraitCatalog = getSubjectCardCatalog();
const byId = new Map(portraitCatalog.map(item => [item.id, item]));
const palettes = { mathematics: 1, sinhala: 6, english: 2, science: 3, history: 15, civics: 5,
  aesthetic: 11, health: 13, buddhism: 4, geography: 9, ict: 7, music: 8, sports: 12 };

export type PortraitGradeFormat = "full" | "dash" | "compact" | "grade" | "manual";

export function portraitGrade(grade: string, division: string, custom: string, localized: string, format: PortraitGradeFormat = "full") {
  if (format === "manual") return custom.trim() || localized;
  const suffix = (division === "custom" ? custom : division).trim();
  if (format === "grade" || !suffix) return localized;
  return format === "compact" ? grade + "-" + suffix : localized + (format === "dash" ? " - " : " ") + suffix;
}

export const classNames = {
  rose: {si:"රෝස", en:"Rose", ta:"ரோஜா"},
  lotus: {si:"නෙළුම්", en:"Lotus", ta:"தாமரை"},
  jasmine: {si:"සමන්පිච්ච", en:"Jasmine", ta:"மல்லிகை"},
};
type ClassText = Record<"si" | "en" | "ta", string>;

export function portraitGradeLines(grade:string, division:string, format:PortraitGradeFormat, names:ClassText, manual:ClassText) {
  const preset = Object.values(classNames).find(entry => Object.values(entry).some(name =>
    Object.values(names).some(value => value.trim().toLowerCase() === name.toLowerCase())));
  const line = (lang:keyof ClassText, localized:string) => {
    const custom = format === "manual" ? manual[lang] : names[lang].trim() || preset?.[lang] || "";
    return portraitGrade(grade, division, custom, localized, format);
  };
  return {si:line("si",grade+" ශ්‍රේණිය"), en:line("en","Grade "+grade), ta:line("ta","தரம் "+grade)};
}

export function portraitSubject(id: string, name: string, auto: boolean, inBanner: boolean, title: string, grade: string, gradeBelow = false) {
  const text = name.trim();
  const heading = title.trim() || (inBanner && text) || (gradeBelow ? "" : grade);
  const gradeOnTop = heading === grade;
  const omitSubject = id === "none" || Boolean(text && heading === text);
  const item = id === "custom" && text ? portraitCatalog.find(entry =>
    [entry.en, entry.si, subjectCardLabel(entry, "Tamil")].some(label => label.toLowerCase() === text.toLowerCase())) : byId.get(id);
  const index = auto && item ? subjectCardSubjects.findIndex(entry => entry.id === item.artworkId) : -1;
  const artwork = subjectCardSubjects[index];
  return { heading, gradeOnTop, omitSubject, index, color: artwork?.color, theme: artwork && palettes[artwork.id] };
}
