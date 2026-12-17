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
  "Civic Education": "குடியுரிமைக் கல்வி",
  "Aesthetic Education": "அழகியல் கல்வி",
  "Health": "சுகாதாரம்",
  "Music": "சங்கீதம்",
  "Sports and Physical Education": "விளையாட்டும் உடற்கல்வியும்",
  "Environment": "சுற்றாடல்",
  "Environmental Related Activities": "சுற்றாடல் சார்ந்த செயற்பாடுகள்",
  "Hinduism": "இந்து சமயம்",
  "Catholicism": "கத்தோலிக்கம்",
  "Christianity": "கிறிஸ்தவம்",
  "Islam": "இஸ்லாம்",
  "Dancing": "நடனம்",
  "Handicrafts": "கைவேலை",
  "Activities": "செயற்பாடுகள்",
  "Physical Education": "உடற்கல்வி",
  "Spoken English": "பேச்சு ஆங்கிலம்",
  "Second National Language": "இரண்டாம் தேசிய மொழி",
  "Activity Book": "செயற்பாட்டுப் புத்தகம்",
  "Workbook": "பயிற்சிப் புத்தகம்",
  "Exercise Book": "அப்பியாசப் புத்தகம்",
  "Letter Writing": "கடிதம் எழுதுதல்",
  "Handwriting": "கையெழுத்து",
  "Reading": "வாசிப்பு",
  "Writing": "எழுத்து",
  "Language Activities": "மொழிச் செயற்பாடுகள்",
  "Mathematics Activities": "கணிதச் செயற்பாடுகள்",
  "Environmental Activities": "சுற்றாடல் செயற்பாடுகள்",
  "Creative Activities": "ஆக்கச் செயற்பாடுகள்",
  "Play Activities": "விளையாட்டுச் செயற்பாடுகள்",
  "Healthy Habits": "சுகாதாரப் பழக்கங்கள்",
  "Life Skills": "வாழ்க்கைத் திறன்கள்",
  "Stories": "கதைகள்",
  "Colouring": "நிறம் தீட்டுதல்",
  "Patterns": "கோலங்கள்",
  "Numbers": "எண்கள்",
  "Alphabet": "அரிச்சுவடி",
  "English Alphabet": "ஆங்கில அரிச்சுவடி",
  "Sinhala Language and Literature": "சிங்கள மொழியும் இலக்கியமும்",
  "Tamil Language and Literature": "தமிழ் மொழியும் இலக்கியமும்",
  "English Language": "ஆங்கில மொழி",
  "Health and Physical Education": "சுகாதாரமும் உடற்கல்வியும்",
  "Practical and Technical Skills": "செயன்முறைத் தொழில்நுட்பத் திறன்கள்",
  "Life Competencies": "வாழ்க்கைத் தேர்ச்சிகள்",
  "Second Language Sinhala": "இரண்டாம் மொழி சிங்களம்",
  "Second Language Tamil": "இரண்டாம் மொழி தமிழ்",
  "Mother Language and Literature": "தாய்மொழியும் இலக்கியமும்",
  "Social Studies": "சமூகக் கல்வி",
  "Technology for Life": "வாழ்க்கைக்கான தொழில்நுட்பம்",
  "Entrepreneurship and Financial Literacy": "தொழில் முயற்சியும் நிதியறிவும்",
  "Sports": "விளையாட்டு",
  "Social Services": "சமூக சேவைகள்",
  "Clubs and Societies": "கழகங்களும் சங்கங்களும்",
  "Library and Reading": "நூலகமும் வாசிப்பும்",
  "Additional Mathematics": "மேலதிக கணிதம்",
  "Additional Science": "மேலதிக விஞ்ஞானம்",
  "Practical Digital Skills": "செயன்முறை எண்ணிமத் திறன்கள்",
  "Applied Technology": "பிரயோகத் தொழில்நுட்பம்",
  "Literature Appreciation": "இலக்கிய நயம்",
  "Elective Subject": "தெரிவுப் பாடம்",
  "Business and Accounting Studies": "வணிகமும் கணக்கியல் கற்கைகளும்",
  "Entrepreneurship Studies": "தொழில் முயற்சிக் கல்வி",
  "Pali": "பாளி",
  "Sanskrit": "சமஸ்கிருதம்",
  "French": "பிரெஞ்சு",
  "German": "ஜெர்மன்",
  "Hindi": "இந்தி",
  "Japanese": "ஜப்பானிய மொழி",
  "Arabic": "அரபு",
  "Korean": "கொரிய மொழி",
  "Chinese": "சீன மொழி",
  "Russian": "ரஷ்ய மொழி",
  "Oriental Music": "கீழைத்தேய இசை",
  "Western Music": "மேலைத்தேய இசை",
  "Carnatic Music": "கர்நாடக இசை",
  "Indigenous Dancing": "பாரம்பரிய நடனம்",
  "Bharatanatyam": "பரதநாட்டியம்",
  "Drama and Theatre": "நாடகமும் அரங்கியலும்",
  "Appreciation of Sinhala Literary Texts": "சிங்கள இலக்கிய நயம்",
  "Appreciation of English Literary Texts": "ஆங்கில இலக்கிய நயம்",
  "Appreciation of Tamil Literary Texts": "தமிழ் இலக்கிய நயம்",
  "Appreciation of Arabic Literary Texts": "அரபு இலக்கிய நயம்",
  "Agriculture and Food Technology": "விவசாயமும் உணவுத் தொழில்நுட்பமும்",
  "Aquatic Bioresources Technology": "நீர்வாழ் உயிர்வளத் தொழில்நுட்பம்",
  "Arts and Crafts": "கலையும் கைப்பணியும்",
  "Home Economics": "மனைப் பொருளியல்",
  "Communication and Media Studies": "தொடர்பாடலும் ஊடகக் கற்கைகளும்",
  "Design and Construction Technology": "வடிவமைப்பும் நிர்மாணத் தொழில்நுட்பமும்",
  "Design and Mechanical Technology": "வடிவமைப்பும் இயந்திரத் தொழில்நுட்பமும்",
  "Design, Electrical and Electronic Technology": "வடிவமைப்பும் மின் மற்றும் மின்னணுத் தொழில்நுட்பமும்",
  "Electronic Document Preparation and Shorthand": "மின்னணு ஆவணத் தயாரிப்பும் சுருக்கெழுத்தும்",
  "Higher Mathematics": "உயர் கணிதம்",
  "Agricultural Science": "விவசாய விஞ்ஞானம்",
  "Business Statistics": "வணிகப் புள்ளிவிபரவியல்",
  "Engineering Technology (ET)": "பொறியியல் தொழில்நுட்பவியல்",
  "Biosystems Technology (BST)": "உயிர்முறைமைகள் தொழில்நுட்பவியல்",
  "Science for Technology (SFT)": "தொழில்நுட்பவியலுக்கான விஞ்ஞானம்",
  "Political Science": "அரசியல் விஞ்ஞானம்",
  "Sri Lankan History": "இலங்கை வரலாறு",
  "Indian History": "இந்திய வரலாறு",
  "European History": "ஐரோப்பிய வரலாறு",
  "Modern World History": "நவீன உலக வரலாறு",
  "Logic and Scientific Method": "அளவையியலும் விஞ்ஞான முறையும்",
  "Buddhist Civilization": "பௌத்த நாகரிகம்",
  "Hindu Civilization": "இந்து நாகரிகம்",
  "Islamic Civilization": "இஸ்லாமிய நாகரிகம்",
  "Christian Civilization": "கிறிஸ்தவ நாகரிகம்",
  "Greek and Roman Civilization": "கிரேக்க ரோம நாகரிகம்",
  "General English": "பொது ஆங்கிலம்",
  "Common General Test": "பொதுச் சாதாரணப் பரீட்சை",
  "General Information Technology (GIT)": "பொதுத் தகவல் தொழில்நுட்பம்",
  "Note Book": "குறிப்பேடு",
  "Homework": "வீட்டுப்பாடம்",
  "Classwork": "வகுப்புப்பாடம்",
  "Tuition": "தனியார் வகுப்பு",
  "Revision": "மீட்டல்",
  "Past Papers": "கடந்தகால வினாத்தாள்கள்",
  "Model Papers": "மாதிரி வினாத்தாள்கள்",
  "Questions and Answers": "வினா விடைகள்",
  "Projects": "செயற்றிட்டங்கள்",
  "Practicals": "செய்முறைப் பயிற்சிகள்",
  "Assignments": "ஒப்படைகள்",
  "Essays": "கட்டுரைகள்",
  "Grammar": "இலக்கணம்",
  "Vocabulary": "சொற்களஞ்சியம்",
  "Spelling": "சொல்லாக்கம்",
  "Mathematics Exercises": "கணிதப் பயிற்சிகள்",
  "Maps": "வரைபடங்கள்",
  "Diagrams": "விளக்கப்படங்கள்",
  "Computer Studies": "கணினிக் கல்வி",
  "Dhamma School": "அறநெறிப் பாடசாலை",
  "Diary": "நாட்குறிப்பு",
  "Communication Book": "தொடர்பாடல் புத்தகம்",
  "Drawing Book": "சித்திரப் புத்தகம்",
  "Rough Book": "கிறுக்கல் புத்தகம்",
  "Reading Book": "வாசிப்புப் புத்தகம்",
  "Poetry": "கவிதை",
  "Short Notes": "சுருக்கக் குறிப்புகள்",
  "Holiday Work": "விடுமுறைப் பாடம்",
  "Tests": "பரீட்சைகள்",
  "Module 01": "அலகு 01",
  "Module 02": "அலகு 02",
  "Module 03": "அலகு 03",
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
  "Mother Tongue": "தாய்மொழி",
  "Sinhala Grammar": "சிங்கள இலக்கணம்",
  "Sinhala Reading": "சிங்கள வாசிப்பு",
  "Copy Writing": "பார்த்து எழுதுதல்",
  "Handwriting Practice": "கையெழுத்துப் பயிற்சி",
  "Reading Practice": "வாசிப்புப் பயிற்சி",
  "Sinhala Writing": "சிங்கள எழுத்துப் பயிற்சி",
  "English Grammar": "ஆங்கில இலக்கணம்",
  "English Diction": "ஆங்கில உச்சரிப்பு",
  "English Dictation": "ஆங்கிலம் கேட்டு எழுதுதல்",
  "English Dictionary": "ஆங்கில அகராதி",
  "English Spelling": "ஆங்கில எழுத்துக்கூட்டல்",
  "English Reading": "ஆங்கில வாசிப்பு",
  "English Writing": "ஆங்கில எழுத்துப் பயிற்சி",
  "English Vocabulary": "ஆங்கிலச் சொல்வளம்",
  "English Workbook": "ஆங்கிலப் பயிற்சிப் புத்தகம்",
  "English Pupil Book 1-5": "ஆங்கில மாணவர் புத்தகம் 1-5",
  "English Book": "ஆங்கிலப் புத்தகம்",
  "English Textbook": "ஆங்கிலப் பாடப்புத்தகம்"
}));

export function isEnglishCardSubject(subject: string): boolean {
  const label = subject.split(" · ").at(-1)?.trim() ?? subject.trim();
  return /\benglish\b|^(?:dictation|dictionary|diction)$/i.test(label);
}

export function usesEnglishDetails(design: { englishSubjects?: string[] }, subject: string) {
  return design.englishSubjects?.includes(subject) ?? isEnglishCardSubject(subject);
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
  if (language === "English" || isEnglishCardSubject(subject.en)) {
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
