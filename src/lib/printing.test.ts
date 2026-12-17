import { describe, expect, it } from "vitest";
import { createSubjectDesign } from "./design";
import { sheetSelection } from "./printing";
import { calculateSheetLayout } from "./layout";
import { createPrintSticker, createStyledPrintSticker, expandPrintSubjectCopies, getPrintStickerCount, getPrintSubjectCopies, getPrintSubjectIndex, getPrintSubjects, resizeSticker, resizeTemplateStickers } from "./printing";
import type { StickerTemplate } from "@/types";

const template: StickerTemplate = {
  id: "print-test", name: "Print test", kind: "sticker", widthMm: 90, heightMm: 45,
  background: "#ffffff", borderColor: "#000000", accent: "#000000", borderStyle: "solid",
  radius: 4, layout: "centered", decoration: "", favourite: false, createdAt: 0, updatedAt: 0
};

describe("subject-specific A4 printing", () => {
  it("keeps English names, local names and quantities after reopening a mixed job", () => {
    const subjects = ["සිංහල", "Science", "English Dictation", "Spoken English"];
    const job = createSubjectDesign("Amaya", { name: "අමායා", grade: "5 ශ්‍රේණිය", school: "පාසල" },
      subjects, template, "Sinhala", { name: "Amaya", school: "College", grade: "Grade 5" }, subjects.slice(1));
    job.printSubjectCopies = subjects.map((subject, index) => ({ subject, copies: index + 1 }));
    const reopened = JSON.parse(JSON.stringify(job));
    const sheets = expandPrintSubjectCopies(getPrintSubjectCopies(reopened));
    expect(sheets).toHaveLength(10);
    expect(sheets.map(subject => createPrintSticker(reopened, subject).texts.find(field => field.field === "name")?.text))
      .toEqual(["අමායා", ...Array(9).fill("Amaya")]);
  });
  const design = createSubjectDesign("Nethmi", {
    name: "Nethmi", grade: "Grade 5", school: "Central School"
  }, ["සිංහල", "Mathematics", "Science"], template, "Sinhala");

  it("mixes subjectless copies with selected subjects and removes stale assignments", () => {
    const original = { ...design, printSubjectStyles: [{subject: "Science", templateId: "old"}] };
    const mixed = { ...original, ...sheetSelection(original, [
      {subject: "Mathematics", copies: 1}, {subject: "", copies: 2}
    ]) };
    expect(expandPrintSubjectCopies(getPrintSubjectCopies(mixed))).toEqual(["Mathematics", "", ""]);
    expect(mixed.printSubjectStyles).toEqual([]);
    expect(createPrintSticker(mixed, "").texts.find(text => text.field === "subject")).toMatchObject({text: "", visible: false});
    const onlyBlank = { ...mixed, ...sheetSelection(mixed, [{ subject: "", copies: 2 }]) };
    expect(getPrintSubjects(onlyBlank)).toEqual([""]);
    const restored = { ...onlyBlank, ...sheetSelection(onlyBlank, [{ subject: "Art", copies: 1 }]) };
    expect(getPrintSubjects(restored)).toEqual(["Art"]);
    expect(createPrintSticker(restored, "Art").texts.find(text => text.field === "subject")).toMatchObject({text: "Art", visible: true});
  });

  it("scales text with physical size in either edit order", () => {
    const resized = resizeSticker(design, { widthMm: 180, heightMm: 90 });
    const staged = resizeSticker(resizeSticker(design, { widthMm: 180, heightMm: 45 }), { widthMm: 180, heightMm: 90 });
    expect(staged.texts[0].fontSize).toBeCloseTo(resized.texts[0].fontSize);
    expect(resized.texts[0].fontSize).toBe(design.texts[0].fontSize * 2);
  });

  it("changes only the selected template and dimension for every subject using that template", () => {
    const science = { ...template, id: "science", widthMm: 65, heightMm: 70 };
    const maths = { ...template, id: "maths", widthMm: 80, heightMm: 30 };
    const resized = resizeTemplateStickers(design, science.id, science, { widthMm: 100 });
    const saved = resizeTemplateStickers(resized, design.templateId, resized, { heightMm: 35 });
    expect(createStyledPrintSticker(saved, "Science", science)).toMatchObject({ widthMm: 100, heightMm: 70, stretchBackground: true });
    expect(createStyledPrintSticker(saved, "History", science)).toMatchObject({ widthMm: 100, heightMm: 70 });
    expect(createStyledPrintSticker(saved, "Mathematics", maths)).toMatchObject({ widthMm: 80, heightMm: 30 });
    expect(createStyledPrintSticker(saved, "English")).toMatchObject({ widthMm: 90, heightMm: 35 });
  });

  it("uses each assigned template's artwork and size with the same student details", () => {
    const maths = createStyledPrintSticker(design, "Mathematics", {
      ...template, id: "maths-geometric", background: "#ccff00", backgroundAssetId: "maths-art", widthMm: 72, heightMm: 60
    });
    expect(maths).toMatchObject({ widthMm: 72, heightMm: 60, backgroundAssetId: "maths-art" });
    expect(maths.texts.find(field => field.field === "name")?.text).toBe("Nethmi");
    expect(maths.texts.find(field => field.field === "subject")?.text).toBe("Mathematics");
    expect(createStyledPrintSticker(design, "Science")).toMatchObject({ widthMm: 90, background: "#ffffff" });
  });

  it("prints subject-only artwork at each template's native size and keeps each subject's copies", () => {
    const base = { ...template, labelMode: "subject" as const, widthMm: 48, heightMm: 52, backgroundAssetId: "maths" };
    const subjectDesign = createSubjectDesign("School subjects", { name: "", school: "", grade: "" },
      ["Mathematics", "Science", "History"], base, "English");
    subjectDesign.printSubjectCopies = [{ subject: "Science", copies: 2 }];
    const styles = new Map([
      ["Science", { ...base, id: "science-template", widthMm: 63, heightMm: 62.9, backgroundAssetId: "science" }],
      ["History", { ...base, id: "history-template", widthMm: 74, heightMm: 64, backgroundAssetId: "history" }]
    ]);
    const cards = expandPrintSubjectCopies(getPrintSubjectCopies(subjectDesign))
      .map(subject => createStyledPrintSticker(subjectDesign, subject, styles.get(subject)));
    expect(cards.map(card => card.backgroundAssetId)).toEqual(["maths", "science", "science", "history"]);
    expect(cards.map(card => card.texts.filter(text => text.visible).map(text => text.text)))
      .toEqual([["Mathematics"], ["Science"], ["Science"], ["History"]]);
    expect(cards.map(card => [card.widthMm, card.heightMm])).toEqual([[48, 52], [63, 62.9], [63, 62.9], [74, 64]]);
  });

  it("keeps text styling on the assigned subject and honors hidden fields in print", () => {
    const styledTemplate = { ...template, id: "science-template" };
    const edited = {
      ...design,
      defaultCardGrade: "Grade 5",
      texts: design.texts.map(text => text.field === "grade" ? { ...text, visible: false } : text),
      printSubjectStyles: [{
        subject: "Science", templateId: styledTemplate.id,
        textStyles: { subject: { fontSize: 18, color: "#123456", prefix: "", x: 68, y: 77, width: 71, height: 23 } }
      }]
    };
    const science = createStyledPrintSticker(edited, "Science", styledTemplate);
    const maths = createStyledPrintSticker(edited, "Mathematics", { ...template, id: "maths-template" });
    expect(science.texts.find(text => text.field === "subject")).toMatchObject({ fontSize: 18, color: "#123456", prefix: "", x: 68, y: 77, width: 71, height: 23 });
    expect(maths.texts.find(text => text.field === "subject")).toMatchObject({ fontSize: 12, x: 50, y: 82 });
    expect(createStyledPrintSticker(edited, "Mathematics", styledTemplate).texts.find(text => text.field === "subject"))
      .toMatchObject({ fontSize: 18, x: 68, y: 77, width: 71, height: 23 });
    expect(science.texts.find(text => text.field === "grade")?.visible).toBe(false);
    expect(createPrintSticker(edited, "Science").texts.find(text => text.field === "grade")?.visible).toBe(false);
  });

  it("shows one subject in the editor while retaining all selected subjects for printing", () => {
    expect(design.texts.find(text => text.field === "subject")?.text).toBe("සිංහල");
    expect(getPrintSubjects(design)).toEqual(["සිංහල", "Mathematics", "Science"]);
  });

  it("uses the complete selected-subject list even when the editor text shows only one subject", () => {
    const editorDesign = {
      ...design,
      texts: design.texts.map(text => text.field === "subject" ? { ...text, text: "සිංහල" } : text)
    };

    expect(getPrintSubjects(editorDesign)).toEqual(["සිංහල", "Mathematics", "Science"]);
    expect(Array.from({ length: 3 }, (_, index) => createPrintSticker(editorDesign, getPrintSubjects(editorDesign)[index])
      .texts.find(text => text.field === "subject")?.text)).toEqual(["සිංහල", "Mathematics", "Science"]);
  });

  it("preserves the chosen subject font size on every card", () => {
    const edited = {
      ...design,
      texts: design.texts.map(text => text.field === "subject" ? { ...text, fontSize: 7 } : text)
    };
    for (const subject of getPrintSubjects(edited)) {
      expect(createPrintSticker(edited, subject).texts.find(text => text.field === "subject")?.fontSize).toBe(7);
    }
  });

  it("treats copies as the quantity for each subject", () => {
    const subjects = getPrintSubjects(design);
    expect(getPrintStickerCount(2, subjects)).toBe(6);
    expect(Array.from({ length: 6 }, (_, index) => subjects[getPrintSubjectIndex(index, subjects.length)])).toEqual([
      "සිංහල", "Mathematics", "Science", "සිංහල", "Mathematics", "Science"
    ]);
  });

  it("repeats student details and prints only the assigned subject on each card", () => {
    for (const subject of getPrintSubjects(design)) {
      const card = createPrintSticker(design, subject);
      expect(card.texts.find(text => text.field === "name")?.text).toBe("Nethmi");
      expect(card.texts.find(text => text.field === "grade")?.text).toBe("Grade 5");
      expect(card.texts.find(text => text.field === "school")?.text).toBe("Central School");
      expect(card.texts.find(text => text.field === "subject")?.text).toBe(subject);
    }
  });

  it("uses English name and school only on the English subject card", () => {
    const mixedDesign = createSubjectDesign("කවිඳු පෙරේරා", {
      name: "කවිඳු පෙරේරා", grade: "5 ශ්‍රේණිය", school: "ABC විද්‍යාලය"
    }, ["සිංහල", "English"], template, "Sinhala", {
      name: "Kavindu Perera",
      grade: "Grade 5",
      school: "ABC College"
    });
    const subjects = getPrintSubjects(mixedDesign);
    const sinhalaCard = createPrintSticker(mixedDesign, "සිංහල");
    const englishCard = createPrintSticker(mixedDesign, "English");

    expect(subjects).toEqual(["සිංහල", "English"]);
    expect(mixedDesign.texts.find(text => text.field === "subject")?.text).toBe("English");
    expect(sinhalaCard.texts.find(text => text.field === "name")?.text).toBe("කවිඳු පෙරේරා");
    expect(sinhalaCard.texts.find(text => text.field === "school")?.text).toBe("ABC විද්‍යාලය");
    expect(sinhalaCard.texts.find(text => text.field === "subject")?.text).toBe("සිංහල");
    expect(englishCard.texts.find(text => text.field === "name")?.text).toBe("Kavindu Perera");
    expect(englishCard.texts.find(text => text.field === "school")?.text).toBe("ABC College");
    expect(englishCard.texts.find(text => text.field === "subject")?.text).toBe("English");
    expect(englishCard.texts.find(text => text.field === "grade")?.text).toBe("Grade 5");
  });

  it.each(["English Workbook", "English Book", "English Textbook", "English Pupil Book 1-5"])(
    "uses English name, school, and grade on %s cards only",
    subject => {
      const mixedDesign = createSubjectDesign("කවිඳු පෙරේරා", {
        name: "කවිඳු පෙරේරා", grade: "5 ශ්‍රේණිය", school: "ABC විද්‍යාලය"
      }, ["ගණිතය", subject], template, "Sinhala", {
        name: "Kavindu Perera",
        grade: "Grade 5",
        school: "ABC College"
      });
      const sinhalaCard = createPrintSticker(mixedDesign, "ගණිතය");
      const englishBookCard = createPrintSticker(mixedDesign, subject);

      expect(englishBookCard.texts.find(text => text.field === "name")?.text).toBe("Kavindu Perera");
      expect(englishBookCard.texts.find(text => text.field === "school")?.text).toBe("ABC College");
      expect(englishBookCard.texts.find(text => text.field === "grade")?.text).toBe("Grade 5");
      expect(sinhalaCard.texts.find(text => text.field === "name")?.text).toBe("කවිඳු පෙරේරා");
      expect(sinhalaCard.texts.find(text => text.field === "school")?.text).toBe("ABC විද්‍යාලය");
      expect(sinhalaCard.texts.find(text => text.field === "grade")?.text).toBe("5 ශ්‍රේණිය");
    }
  );

  it("calculates pages from the expanded per-subject copy count", () => {
    const totalStickers = getPrintStickerCount(8, getPrintSubjects(design));
    expect(calculateSheetLayout(design.widthMm, design.heightMm, totalStickers)).toMatchObject({
      perPage: 12,
      pages: 2
    });
  });

  it("uses each subject's saved quantity to generate only the requested stickers", () => {
    const mixedDesign = {
      ...design,
      printSubjectCopies: [
        { subject: "සිංහල", copies: 5 },
        { subject: "Mathematics", copies: 3 },
        { subject: "Science", copies: 2 }
      ]
    };
    const quantities = getPrintSubjectCopies(mixedDesign);
    const stickerSubjects = expandPrintSubjectCopies(quantities);

    expect(stickerSubjects).toHaveLength(10);
    expect(stickerSubjects.filter(subject => subject === "සිංහල")).toHaveLength(5);
    expect(stickerSubjects.filter(subject => subject === "Mathematics")).toHaveLength(3);
    expect(stickerSubjects.filter(subject => subject === "Science")).toHaveLength(2);
  });

  it("defaults older saved designs to one copy per subject", () => {
    expect(getPrintSubjectCopies(design)).toEqual([
      { subject: "සිංහල", copies: 1 },
      { subject: "Mathematics", copies: 1 },
      { subject: "Science", copies: 1 }
    ]);
    expect(getPrintSubjectCopies(design, 4).map(item => item.copies)).toEqual([4, 4, 4]);
  });

  it("paginates the exact mixed-subject quantity total", () => {
    const stickerSubjects = expandPrintSubjectCopies([
      { subject: "සිංහල", copies: 9 },
      { subject: "Mathematics", copies: 5 },
      { subject: "Science", copies: 4 }
    ]);

    expect(stickerSubjects).toHaveLength(18);
    expect(calculateSheetLayout(90, 45, stickerSubjects.length)).toMatchObject({ perPage: 12, pages: 2 });
  });

  it("rejects invalid subject quantities", () => {
    expect(() => expandPrintSubjectCopies([{ subject: "Mathematics", copies: 0 }])).toThrow(RangeError);
    expect(() => expandPrintSubjectCopies([{ subject: "Mathematics", copies: 1001 }])).toThrow(RangeError);
  });

  it.each([
    [1, 3],
    [2, 6],
    [4, 12],
    [6, 18],
    [10, 30]
  ])("generates the right number of subject-specific labels for %i copies", (copies, expectedTotal) => {
    const subjects = getPrintSubjects(design);
    expect(getPrintStickerCount(copies, subjects)).toBe(expectedTotal);
    const labels = Array.from({ length: expectedTotal }, (_, index) => subjects[getPrintSubjectIndex(index, subjects.length)]);
    expect(labels.filter(label => label === "සිංහල")).toHaveLength(copies);
    expect(labels.filter(label => label === "Mathematics")).toHaveLength(copies);
    expect(labels.filter(label => label === "Science")).toHaveLength(copies);
  });

  it("keeps name-only designs printable as a single sticker style", () => {
    const nameOnly = createSubjectDesign("Nethmi", {
      name: "Nethmi", grade: "", school: ""
    }, [], template, "English");
    expect(getPrintSubjects(nameOnly)).toEqual([""]);
    expect(getPrintStickerCount(3, getPrintSubjects(nameOnly))).toBe(3);
  });
});
