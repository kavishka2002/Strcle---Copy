import catalogue from "@/data/environment-sheets.json";
import additionalCatalogue from "@/data/additional-picture-sheets.json";
import { createColoringSheet } from "@/lib/coloring-sheets";
import { tamilUi } from "@/lib/tamil-ui";

export type PictureSheetFilter = number | "additional";

export type EnvironmentSheet = {
  id: string;
  grade: number | null;
  page: number;
  lesson: string;
  lessonEnglish: string;
  sinhala: string;
  english: string;
  landscape: boolean;
  image: string;
  thumbnail: string;
  searchText: string;
};

export function normalizeEnvironmentQuery(text: string) {
  return text.normalize("NFC").toLowerCase().replace(/[\u200c\u200d]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

const gradeSheets: EnvironmentSheet[] = catalogue.flatMap(lesson =>
  lesson.sheets.map(sheet => {
    const base = `/environment-sheets/${lesson.grade}/${sheet.page}`;
    return {
      id: `${lesson.grade}-${sheet.page}`,
      grade: lesson.grade,
      page: sheet.page,
      lesson: lesson.sinhala,
      lessonEnglish: lesson.english,
      sinhala: sheet.sinhala,
      english: sheet.english,
      landscape: "landscape" in sheet && sheet.landscape === true,
      image: `${base}.webp`,
      thumbnail: `${base}-preview.webp`,
      searchText: normalizeEnvironmentQuery([
        lesson.sinhala, lesson.english, lesson.aliases, sheet.sinhala, sheet.english,
        sheet.aliases, tamilUi[lesson.english], tamilUi[sheet.english], `Grade ${lesson.grade} ශ්‍රේණිය தரம்`
      ].join(" "))
    };
  })
);

const additionalSheets: EnvironmentSheet[] = additionalCatalogue.flatMap(entry => {
  const metadata = createColoringSheet(entry.file, "", entry.sizeBytes);
  return entry.pages.map(({ key, landscape }, index) => {
    const page = index + 1;
    const title = entry.pages.length > 1 ? `${metadata.sinhalaName} · ${page}` : metadata.sinhalaName;
    const base = `/additional-picture-sheets/${key}`;
    return {
      id: `additional-${key}`,
      grade: null,
      page,
      landscape,
      sinhala: title,
      english: title,
      lesson: "අමතර පින්තූර",
      lessonEnglish: "Additional pictures",
      image: `${base}.webp`,
      thumbnail: `${base}-preview.webp`,
      searchText: normalizeEnvironmentQuery([
        metadata.sinhalaName, ...metadata.keywords, tamilUi[metadata.englishName],
        entry.pages.length > 1 ? page : ""
      ].join(" "))
    };
  });
});

export const environmentSheets = [...gradeSheets, ...additionalSheets];

export function findEnvironmentSheets(query: string, filter: PictureSheetFilter, singlishQuery: string) {
  const variants = [query, singlishQuery].filter(Boolean)
    .map(value => normalizeEnvironmentQuery(value).split(" ").filter(Boolean));
  return environmentSheets.filter(sheet =>
    (filter === 0 || sheet.grade === (filter === "additional" ? null : filter))
    && (!variants.length || variants.some(tokens => tokens.every(token => sheet.searchText.includes(token))))
  );
}
