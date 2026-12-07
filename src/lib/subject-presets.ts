export type SubjectOption = { en: string; si: string };

export const SUBJECT_PRESET_VERSION = 2;

export function addMissingStarterSubjects(
  savedSubjects: SubjectOption[],
  starterSubjects: SubjectOption[]
): SubjectOption[] {
  const key = (subject: SubjectOption) => (subject.en.trim() || subject.si.trim()).normalize("NFC").toLocaleLowerCase();
  const names = new Set(savedSubjects.map(key));
  const missingSubjects = starterSubjects.filter(subject => {
    const name = key(subject);
    if (!name || names.has(name)) return false;
    names.add(name);
    return true;
  });
  return [...savedSubjects, ...missingSubjects];
}
