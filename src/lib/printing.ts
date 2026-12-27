import type { CardRow, PrintSubjectCopy, StickerDesign, StickerTemplate, SubjectTextStyles } from "@/types";
import { createDesign } from "./design";
import { usesEnglishDetails } from "./subject-labels";

export function stickerRowsFor(design: StickerDesign, subject: string) {
  const entries = design.cardAdjustments?.filter(item => item.templateId === design.templateId);
  return entries?.find(item => !item.templateDefault && item.subject === subject)?.rows
    ?? entries?.find(item => item.templateDefault)?.rows ?? {};
}

export function stickerEditTargets(
  design: StickerDesign, subject: string, together: boolean,
  cards?: ReadonlyMap<string, Pick<StickerDesign, "templateId">> | null
) {
  const templateFor = (label: string) => cards?.get(label)?.templateId ?? design.templateId;
  const templateId = templateFor(subject);
  const labels = together ? [...new Set([subject, ...getPrintSubjects(design)])] : [subject];
  const targets = together
    ? labels.map(subject => ({ subject, templateId: templateFor(subject) }))
    : [{ subject, templateId }];
  if (!together) return targets;
  // Update stored edits too, so returning to any template restores its latest styling.
  for (const item of design.cardAdjustments ?? []) {
    if (!item.templateDefault && !targets.some(target => target.subject === item.subject && target.templateId === item.templateId)) {
      targets.push({subject:item.subject, templateId:item.templateId});
    }
  }
  const templateIds = [...new Set([
    ...targets.map(target => target.templateId),
    ...(design.cardAdjustments ?? []).map(item => item.templateId)
  ])];
  return [...targets, ...templateIds.map(templateId => ({ subject:"", templateId, templateDefault:true }))];
}

export function adjustStickerRows(design:StickerDesign, targets:{subject:string;templateId:string;templateDefault?:boolean}[], key:string, patch:Partial<CardRow>) {
  const items = [...(design.cardAdjustments ?? [])];
  for (const target of targets) {
    const index = items.findIndex(item=>!!item.templateDefault===!!target.templateDefault && item.subject===target.subject && item.templateId===target.templateId);
    const defaults = items.find(item => item.templateDefault && item.templateId === target.templateId);
    const rows = {...(items[index] ?? defaults)?.rows};
    const row = {...rows[key],...patch};
    if ("fontSize" in patch && patch.fontSize === undefined) {
      delete row.fontSize;
      row.fillTextBox = true;
      row.manualFontSize = false;
    }
    if ("text" in patch && patch.text === undefined) delete row.text;
    rows[key] = row;
    const next = {...target,rows};
    if (index<0) items.push(next);
    else items[index]=next;
  }
  return items;
}

export function getPrintSubjects(design: StickerDesign): string[] {
  if (design.labelMode === "name" || (design.fillableMode && !design.printSubjects?.length)) return [""];
  const selectedSubjects = design.printSubjects?.map(subject => subject.trim()).filter(Boolean) ?? [];
  if (design.includeSubjectless && design.labelMode !== "subject") return [...selectedSubjects, ""];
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

export function sheetSelection(design: StickerDesign, entries: PrintSubjectCopy[]): Partial<StickerDesign> {
  const names = entries.map(entry => entry.subject).filter(Boolean);
  const selected = new Set(entries.map(entry => entry.subject));
  return {
    printSubjects: names,
    includeSubjectless: selected.has(""),
    printSubjectCopies: entries,
    printSubjectStyles: design.printSubjectStyles?.filter(entry => selected.has(entry.subject)),
    texts: design.texts.map(text => text.field === "subject" && (!text.text.trim() || !selected.has(text.text))
      ? { ...text, text: names[0] ?? "", visible: names.length > 0 } : text)
  };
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
  if (design.fillableMode) {
    if (!subject || !design.printSubjects?.includes(subject)) return design;
    return {...design,previewedSubject:subject,texts:design.texts.map(t=>t.field==="subject"?{...t,text:subject}:t)};
  }
  const englishSubject = usesEnglishDetails(design, subject);
  const name = englishSubject ? design.englishCardName : design.defaultCardName;
  const grade = englishSubject ? design.englishCardGrade : design.defaultCardGrade;
  const school = !subject && design.omitSchoolWithoutSubject ? "" : englishSubject ? design.englishCardSchool : design.defaultCardSchool;
  return {
    ...design,
    previewedSubject: subject,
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
        ? { ...text, text: name, visible: text.visible && Boolean(name.trim()) }
        : text.field === "grade" && grade !== undefined
          ? { ...text, text: grade, visible: text.visible && Boolean(grade.trim()) }
        : text.field === "school" && school !== undefined
          ? { ...text, text: school, visible: text.visible && Boolean(school.trim()) }
      : text),
    printSubjects: undefined,
    includeSubjectless: undefined
  };
}

export function applySubjectTextStyles(card: StickerDesign, styles?: SubjectTextStyles): StickerDesign {
  if (!styles) return card;
  return {
    ...card,
    texts: card.texts.map(text => text.field === "custom" ? text : { ...text, ...styles[text.field] })
  };
}

function stickerSizeScale(from: Pick<StickerDesign, "widthMm" | "heightMm">, to: Pick<StickerDesign, "widthMm" | "heightMm">) {
  return Math.sqrt((to.widthMm / from.widthMm) * (to.heightMm / from.heightMm));
}

export function resizeSticker(card: StickerDesign, size: Pick<StickerDesign, "widthMm" | "heightMm">): StickerDesign {
  if (card.widthMm === size.widthMm && card.heightMm === size.heightMm) return card;
  const scale = stickerSizeScale(card, size);
  return {
    ...card, ...size,
    stretchBackground: card.stretchBackground || Math.abs(size.widthMm * card.heightMm - size.heightMm * card.widthMm) > 0.001,
    radius: card.radius * scale,
    borderWidth: card.borderWidth * scale,
    texts: card.texts.map(text => ({
      ...text, fontSize: text.fontSize * scale, letterSpacing: text.letterSpacing * scale
    }))
  };
}

export function resizeTemplateStickers(
  design: StickerDesign, templateId: string, current: Pick<StickerDesign, "widthMm" | "heightMm">,
  change: Partial<Pick<StickerDesign, "widthMm" | "heightMm">>
): StickerDesign {
  const size = { widthMm: change.widthMm ?? current.widthMm, heightMm: change.heightMm ?? current.heightMm };
  const templateStickerSizes = { ...design.templateStickerSizes, [templateId]: size };
  const scale = stickerSizeScale(current, size);
  const cardAdjustments = design.cardAdjustments?.map(item => {
    if (item.templateId !== templateId || scale === 1) return item;
    return { ...item, rows: Object.fromEntries(Object.entries(item.rows).map(([key, row]) =>
      [key, row.fontSize === undefined ? row : { ...row, fontSize: row.fontSize * scale }]
    )) };
  });
  if (templateId === design.templateId) return { ...resizeSticker(design, size), templateStickerSizes, cardAdjustments };
  const printSubjectStyles = design.printSubjectStyles?.map(item => {
    if (item.templateId !== templateId || !item.textStyles) return item;
    const textStyles = { ...item.textStyles };
    for (const field of ["name", "school", "grade", "subject"] as const) {
      const style = textStyles[field];
      if (style?.fontSize !== undefined) textStyles[field] = { ...style, fontSize: style.fontSize * scale };
    }
    return { ...item, textStyles };
  });
  return { ...design, templateStickerSizes, printSubjectStyles, cardAdjustments };
}

export function resizeStickerSet(
  design: StickerDesign, templates: StickerTemplate[], change: Partial<Pick<StickerDesign, "widthMm" | "heightMm">>
) {
  const unique = new Map(templates.map(t => [t.id, t]));
  unique.delete(design.templateId);
  let next = resizeTemplateStickers(design, design.templateId, design, change);
  for (const template of unique.values()) {
    next = resizeTemplateStickers(next, template.id, design.templateStickerSizes?.[template.id] ?? template, change);
  }
  return next;
}

export function createStyledPrintSticker(design: StickerDesign, subject: string, template?: StickerTemplate): StickerDesign {
  const original = createPrintSticker(design, subject);
  if (!template || template.id === design.templateId || template.kind !== design.kind || template.labelMode === "name"
    || (design.labelMode === "subject" && template.labelMode !== "subject")) return original;
  const field = (id: "name" | "grade" | "school") => original.texts.find(text => text.field === id)?.text ?? "";
  const card = createDesign(design.name, {
    name: field("name"), grade: field("grade"), school: field("school"), subject
  }, template, usesEnglishDetails(design, subject) ? "English" : design.language);
  const customFields = template.texts?.filter(t => t.field === "custom") ?? [];
  let customIndex = 0;
  for (const field of card.texts) {
    if (field.field === "custom") field.id = customFields[customIndex++]?.id ?? field.id;
  }
  card.texts = card.texts.map(text => original.texts.find(item => item.field === text.field)?.visible === false
    ? { ...text, visible: false } : text);
  card.previewedSubject = subject;
  card.cardAdjustments = design.cardAdjustments;
  card.phoneNumber = design.phoneNumber;
  card.extraDetails = design.extraDetails;
  card.writingAreas = design.writingAreas;
  card.hideCaptions = design.hideCaptions;
  const matchingStyles = design.printSubjectStyles?.filter(item => item.templateId === template.id);
  const textStyles = matchingStyles?.find(item => item.subject === subject)?.textStyles
    ?? (design.independentSubjectText ? undefined : matchingStyles?.find(item => item.textStyles)?.textStyles);
  const size = design.templateStickerSizes?.[template.id];
  const sized = size ? resizeSticker(card, size) : card;
  return applySubjectTextStyles(sized, textStyles);
}

export function getPrintSubjectIndex(stickerIndex: number, subjectCount: number): number {
  if (!Number.isInteger(stickerIndex) || stickerIndex < 0 || !Number.isInteger(subjectCount) || subjectCount < 1) {
    throw new RangeError("Sticker index and subject count must be valid positive values.");
  }
  return stickerIndex % subjectCount;
}
