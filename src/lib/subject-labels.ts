import { subjectPresets } from "../data/templates";
import type { LanguageMode } from "@/types";

const sinhalaSubjectNames: Record<string, string> = {
  "ගණිතය": "Mathematics",
  "ඉංග්‍රීසි": "English",
  "සිංහල": "Sinhala",
  "දෙමළ": "Tamil",
  "පරිසරය": "Environmental Studies",
  "ආගම": "Religion",
  "චිත්‍ර": "Art",
  "සෞඛ්‍ය හා ශාරීරික අධ්‍යාපනය": "Health & Physical Education",
  "විද්‍යාව": "Science",
  "ඉතිහාසය": "History",
  "භූගෝල විද්‍යාව": "Geography",
  "තොරතුරු හා සන්නිවේදන තාක්ෂණය": "Information & Communication Technology",
  "වාණිජ්‍යය": "Commerce",
  "ජීව විද්‍යාව": "Biology",
  "භෞතික විද්‍යාව": "Physics",
  "රසායන විද්‍යාව": "Chemistry",
  "සංයුක්ත ගණිතය": "Combined Mathematics",
  "ආර්ථික විද්‍යාව": "Economics",
  "ගිණුම්කරණය": "Accounting",
  "ව්‍යාපාර අධ්‍යයනය": "Business Studies",
  "ඉංජිනේරු තාක්ෂණවේදය": "Engineering Technology"
};

const normalize = (value: string) => value.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
const englishSubjectNames = new Map<string, string>();

const tamilSubjectNames = new Map(Object.entries({
  Buddhism: "பௌத்தம்",
  Mathematics: "கணிதம்",
  English: "ஆங்கிலம்",
  Sinhala: "சிங்களம்",
  Tamil: "தமிழ்",
  "Environmental Studies": "சுற்றாடல் கல்வி",
  Religion: "சமயம்",
  Art: "சித்திரம்",
  "Health & Physical Education": "சுகாதாரமும் உடற்கல்வியும்",
  Dictation: "சொல்லெழுத்து",
  "Essay Writing": "கட்டுரை எழுதுதல்",
  "Creative Sentence Writing": "ஆக்க வாக்கியங்கள் எழுதுதல்",
  "Five-Ruled Book": "ஐந்து கோட்டுப் புத்தகம்",
  Science: "விஞ்ஞானம்",
  History: "வரலாறு",
  Geography: "புவியியல்",
  ICT: "தகவல் தொடர்பாடல் தொழில்நுட்பம்",
  Commerce: "வணிகம்",
  Biology: "உயிரியல்",
  Physics: "பௌதிகவியல்",
  Chemistry: "இரசாயனவியல்",
  "Combined Mathematics": "இணைந்த கணிதம்",
  Economics: "பொருளியல்",
  Accounting: "கணக்கியல்",
  "Business Studies": "வணிகக் கல்வி",
  "Information & Communication Technology": "தகவல் மற்றும் தொடர்பாடல் தொழில்நுட்பம்",
  "Engineering Technology": "பொறியியல் தொழில்நுட்பம்",
  "English Workbook": "ஆங்கிலப் பயிற்சிப் புத்தகம்",
  "English Pupil Book 1-5": "ஆங்கில மாணவர் புத்தகம் 1-5",
  "English Book": "ஆங்கிலப் புத்தகம்",
  "English Textbook": "ஆங்கிலப் பாடப்புத்தகம்"
}));

export function isEnglishCardSubject(subject: string): boolean {
  const label = subject.split(" · ").at(-1)?.trim() ?? subject.trim();
  return /^english(?:\s|$)/i.test(label);
}

for (const subject of Object.values(subjectPresets).flat()) {
  const englishName = /[\u0D80-\u0DFF]/.test(subject.en) ? subject.si : subject.en;
  if (!/[\u0D80-\u0DFF]/.test(englishName)) {
    englishSubjectNames.set(normalize(subject.en), englishName);
    englishSubjectNames.set(normalize(subject.si), englishName);
  }
}

for (const [sinhalaName, englishName] of Object.entries(sinhalaSubjectNames)) {
  englishSubjectNames.set(normalize(sinhalaName), englishName);
}

export function englishSubjectName(subject: { en: string; si: string }): string {
  for (const name of [subject.en, subject.si]) {
    const normalized = normalize(name);
    if (!normalized) continue;
    const translated = englishSubjectNames.get(normalized);
    if (translated) return translated;
    if (!/[\u0B80-\u0BFF\u0D80-\u0DFF]/.test(name)) return name.trim();
  }
  return "Custom subject";
}

export function subjectNameForLanguage(subject: { en: string; si: string }, language: LanguageMode): string {
  if (language === "Tamil") {
    return tamilSubjectNames.get(englishSubjectName(subject)) ?? (subject.en.trim() || subject.si.trim());
  }
  if (language === "English" || /^english(?:\s|$)/i.test(subject.en.trim())) {
    return englishSubjectName(subject);
  }
  return subject.si.trim() || englishSubjectName(subject);
}

export function localizeEnteredSubject(value: string, language: LanguageMode): string {
  const name = value.trim();
  if (!name) return "";
  if (language === "English") {
    const tamilEntry = [...tamilSubjectNames].find(([, tamil]) => tamil === name);
    return englishSubjectNames.get(normalize(name)) ?? tamilEntry?.[0] ?? name;
  }
  if (language === "Tamil") {
    return tamilSubjectNames.get(englishSubjectNames.get(normalize(name)) ?? name) ?? name;
  }
  return name;
}
