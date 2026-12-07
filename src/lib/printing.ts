import type { PrintSubjectCopy, StickerDesign, StickerTemplate } from "@/types";
import { createDesign } from "./design";
import { isEnglishCardSubject } from "./subject-labels";

export function getPrintSubjects(design: StickerDesign): string[] {
  if (design.labelMode === "name") return [""];
  const selectedSubjects = design.printSubjects?.map(subject => subject.trim()).filter(Boolean) ?? [];
  if (selectedSubjects.length) return selectedSubjects;

  const subjectText = design.texts.find(text => text.field === "subject")?.text.trim() ?? "";
  if (!subjectText) return [""];
  return subjectText.split(/\s+•\s+/).map(subject => subject.trim()).filter(Boolean);
}

export function getPrintStickerCount(copiesPerSubject: number, subjects: string[]): number {
  if (!Number.isInteger(copiesPerSubject) || copiesPerSubject < 1 || subjects.length < 1) {
    throw new RangeError("Copies per subject and the subject list must not be empty.");
  }
  return copiesPerSubject * subjects.length;
}

export function getPrintSubjectCopies(design: StickerDesign, defaultCopies = 1): PrintSubjectCopy[] {
  if (!Number.isInteger(defaultCopies) || defaultCopies < 1 || defaultCopies > 1000) {
    throw new RangeError("Sticker copies must be a whole number between 1 and 1000.");
  }
  const savedCopies = new Map((design.printSubjectCopies ?? []).map(item => [item.subject.trim(), item.copies]));
  return getPrintSubjects(design).map(subject => {
    const copies = savedCopies.get(subject);
    if (copies === undefined) return { subject, copies: defaultCopies };
    if (!Number.isInteger(copies) || copies < 1 || copies > 1000) {
      throw new RangeError("Each subject quantity must be a whole number between 1 and 1000.");
    }
    return { subject, copies };
  });
}

export function expandPrintSubjectCopies(subjectCopies: PrintSubjectCopy[]): string[] {
  if (!subjectCopies.length) throw new RangeError("At least one sticker subject is required.");
  return subjectCopies.flatMap(({ subject, copies }) => {
    if (typeof subject !== "string" || !Number.isInteger(copies) || copies < 1 || copies > 1000) {
      throw new RangeError("Each subject quantity must be a whole number between 1 and 1000.");
    }
    return Array.from({ length: copies }, () => subject);
  });
}

export function createPrintSticker(design: StickerDesign, subject: string): StickerDesign {
  const englishSubject = isEnglishCardSubject(subject);
  const name = englishSubject ? design.englishCardName : design.defaultCardName;
  const grade = englishSubject ? design.englishCardGrade : design.defaultCardGrade;
  const school = englishSubject ? design.englishCardSchool : design.defaultCardSchool;
  return {
    ...design,
    texts: design.texts.map(text => (design.labelMode === "name" && text.field !== "name")
      || (design.labelMode === "subject" && text.field !== "subject")
      ? { ...text, visible: false }
      : text.field === "subject"
      ? {
        ...text,
        text: subject,
        visible: text.visible && Boolean(subject)
      }
      : text.field === "name" && name !== undefined
        ? { ...text, text: name, visible: Boolean(name.trim()) }
        : text.field === "grade" && grade !== undefined
          ? { ...text, text: grade, visible: Boolean(grade.trim()) }
        : text.field === "school" && school !== undefined
          ? { ...text, text: school, visible: Boolean(school.trim()) }
      : text),
    printSubjects: undefined
  };
}

export function createStyledPrintSticker(design: StickerDesign, subject: string, template?: StickerTemplate): StickerDesign {
  const original = createPrintSticker(design, subject);
  if (!template || template.kind !== design.kind || template.labelMode === "name"
    || (design.labelMode === "subject" && template.labelMode !== "subject")) return original;
  const field = (id: "name" | "grade" | "school") => original.texts.find(text => text.field === id)?.text ?? "";
  const style = design.labelMode === "subject"
    ? { ...template, widthMm: design.widthMm, heightMm: design.heightMm }
    : template;
  return createDesign(design.name, {
    name: field("name"), grade: field("grade"), school: field("school"), subject
  }, style, design.language);
}

export function getPrintSubjectIndex(stickerIndex: number, subjectCount: number): number {
  if (!Number.isInteger(stickerIndex) || stickerIndex < 0 || !Number.isInteger(subjectCount) || subjectCount < 1) {
    throw new RangeError("Sticker index and subject count must be valid positive values.");
  }
  return stickerIndex % subjectCount;
}
