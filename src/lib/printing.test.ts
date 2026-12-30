import { describe, expect, it } from "vitest";
import { studentLabelTemplates } from "../data/black-and-white-label-templates";
import { getDisplayText, getStickerTextFit, visibleStickerTexts } from "./text-layout";
import { createSubjectDesign } from "./design";
import { adjustStickerRows, stickerEditTargets, sheetSelection } from "./printing";
import { calculateSheetLayout } from "./layout";
import { createPrintSticker, createStyledPrintSticker, expandPrintSubjectCopies, getPrintStickerCount, getPrintSubjectCopies, getPrintSubjectIndex, getPrintSubjects, resizeSticker, resizeStickerSet, resizeTemplateStickers } from "./printing";
import type { StickerTemplate } from "@/types";

const template: StickerTemplate = {
  id: "print-test", name: "Print test", kind: "sticker", widthMm: 90, heightMm: 45,
  background: "#ffffff", borderColor: "#000000", accent: "#000000", borderStyle: "solid",
  radius: 4, layout: "centered", decoration: "", favourite: false, createdAt: 0, updatedAt: 0
};

describe("subject-specific A4 printing", () => {
  it("applies together edits across every assigned template and preserves private edits across switches", () => {
    const job = createSubjectDesign("Set", {name:"Ama", grade:"2", school:"West"}, ["Art","Math","Music"], template,"English");
    const other = {...template, id:"alternate"};
    const cards = new Map([["Math", other], ["Music", other]]);
    const targets = (all: boolean) => stickerEditTargets(job, "Math", all,
      new Map([...cards].map(([subject, style]) => [subject, createStyledPrintSticker(job, subject, style)])));
    const name = (subject: string) => visibleStickerTexts(createStyledPrintSticker(job, subject, cards.get(subject)))
      .find(t => t.field === "name");
    job.cardAdjustments = adjustStickerRows(job, targets(true), "name", {fontSize:21, text:"Sam"});
    expect(name("Art")?.text).toBe("Sam");
    expect(name("Art")?.fontSize).toBe(21);
    expect(name("Music")?.fontSize).toBe(21);
    expect(name("Math")?.text).toBe("Sam");
    job.cardAdjustments = adjustStickerRows(job, targets(false), "name", {visible:false});
    expect(name("Math")).toBeUndefined();
    expect(name("Music")?.text).toBe("Sam");
    cards.delete("Math");
    expect(name("Math")?.text).toBe("Sam");
    expect(targets(true)).toContainEqual({subject:"Art",templateId:template.id});
    cards.set("Art", other);
    expect(name("Art")?.fontSize).toBe(21);
    expect(name("Art")?.text).toBe("Sam");
    cards.set("Math", other);
    expect(name("Math")).toBeUndefined();
  });

  it("updates a selected row across mixed templates, then adjusts just one copy group", () => {
    const job=createSubjectDesign("Set",{name:"Ama",grade:"2",school:"West"},["Art","Math"],template,"English");
    const other={...template,id:"alternate"};
    job.phoneNumber="0771234567";
    const targets=[{subject:"Art",templateId:template.id},{subject:"Math",templateId:other.id}];
    const sizes=()=>targets.map(({subject},i)=>{
      const card=createStyledPrintSticker(job,subject,i?other:template);
      const name=visibleStickerTexts(card).find(t=>t.field==="name")!;
      return getStickerTextFit(name,card).fontSize;
    });
    job.cardAdjustments=adjustStickerRows(job,targets,"name",{fontSize:17});
    expect(sizes()).toEqual([17,17]);
    job.cardAdjustments=adjustStickerRows(job,[targets[1]],"name",{fontSize:28});
    expect(sizes()).toEqual([17,28]);
    job.cardAdjustments=adjustStickerRows(job,targets,"name",{x:44});
    expect(sizes()).toEqual([17,28]);
    job.cardAdjustments=adjustStickerRows(job,[targets[1]],"name",{fontSize:undefined});
    expect(visibleStickerTexts(createStyledPrintSticker(job,"Math",other)).find(t=>t.field==="name"))
      .toMatchObject({x:44,manualFontSize:false,fillTextBox:true});
  });
  it("balances blank rows and keeps the original sizes on the other cards", () => {
    const job = createSubjectDesign("A", { name: "Amaya", grade: "3", school: "Central" }, ["Science"], studentLabelTemplates[1], "English");
    const normal = visibleStickerTexts(createPrintSticker(job, "Science"));
    const blank = visibleStickerTexts(createPrintSticker(job, "")).sort((a, b) => a.y - b.y);
    expect(blank).toHaveLength(3);
    expect(blank[1].y - blank[0].y).toBeCloseTo(blank[2].y - blank[1].y);
    for (const field of blank) {
      expect(field.fontSize).toBe(normal.find(t => t.field === field.field)?.fontSize);
    }
    job.cardAdjustments = [{ templateId: job.templateId, subject: "", rows: { grade: { fontSize: 14, y: 43 } } }];
    expect(visibleStickerTexts(createPrintSticker(job, "")).find(t => t.field === "grade")).toMatchObject({ fontSize: 14, y: 43 });
    expect(visibleStickerTexts(createPrintSticker(job, "Science"))).toEqual(normal);
    job.cardAdjustments = [];
    job.phoneNumber = "0771234567";
    const row = (subject: string) => visibleStickerTexts(createPrintSticker(job, subject)).find(t => t.field === "name")!;
    expect(row("").height).toBe(row("Science").height);
  });

  it("fits long subject names and keeps a manual size scoped to one subject", () => {
    const name = "Information and Communication Technology";
    const job = createSubjectDesign("A", { name: "Amaya", grade: "3", school: "" }, [name, "ICT"], studentLabelTemplates[1], "English");
    const subjectFit = (subject: string) => getStickerTextFit(visibleStickerTexts(createPrintSticker(job, subject)).find(t => t.field === "subject")!, job);
    const automatic = subjectFit(name);
    expect(automatic.fits).toBe(true);
    expect(automatic.fontSize).toBeLessThan(subjectFit("ICT").fontSize);
    job.cardAdjustments = [{ templateId: job.templateId, subject: name, rows: { subject: { fontSize: 8 } } }];
    expect(subjectFit(name).fontSize).toBe(8);
    expect(subjectFit("ICT").fontSize).toBeGreaterThan(8);
    job.cardAdjustments = [];
    expect(subjectFit(name)).toEqual(automatic);
  });

  it("prints mixed quantities with optional school, phone and extra fields on student labels", () => {
    const fillIn = studentLabelTemplates.find(t => t.id === "bw-school-fill-in")!;
    const job = createSubjectDesign("Amaya", { name: "Amaya", grade: "5", school: "ABC" }, ["Maths"], fillIn, "English");
    job.phoneNumber = "077 123 4567";
    job.extraDetails = [{ label: "Class", value: "B" }, { label: "Bus", value: "" }];
    job.omitSchoolWithoutSubject = true;
    Object.assign(job, sheetSelection(job, [{ subject: "Maths", copies: 2 }, { subject: "", copies: 3 }]));
    const reopened = JSON.parse(JSON.stringify(job));
    expect(expandPrintSubjectCopies(getPrintSubjectCopies(reopened))).toEqual(["Maths", "Maths", "", "", ""]);
    const regular = visibleStickerTexts(createPrintSticker(reopened, "Maths"));
    expect(regular.map(getDisplayText)).toEqual(["Amaya", "5", "Maths", "ABC", "077 123 4567", "B"]);
    expect(visibleStickerTexts(createPrintSticker(reopened, "")).map(getDisplayText)).toEqual(["Amaya", "5", "077 123 4567", "B"]);
    const alternate = createStyledPrintSticker(reopened, "Maths", studentLabelTemplates[1]);
    expect(visibleStickerTexts(alternate).map(getDisplayText)).toContain("077 123 4567");
    alternate.hideCaptions = false;
    expect(visibleStickerTexts(alternate).map(getDisplayText)).toContain("T.P. No.: 077 123 4567");
    alternate.hideCaptions = true;
    expect(visibleStickerTexts(alternate).map(getDisplayText)).toContain("077 123 4567");
    expect(visibleStickerTexts(alternate).map(getDisplayText)).toContain("B");
  });

  it("fits visible rows to the selected template and hides captions without losing them", () => {
    const job = createSubjectDesign("Amaya", { name: "Amaya", grade: "5", school: "" }, ["Science"], template, "English");
    job.texts = job.texts.map(t => ({ ...t, prefix: "Label" }));
    job.hideCaptions = true;
    job.writingAreas = { other: { top: 50, left: 10, width: 80, height: 40 } };
    const original = createPrintSticker(job, "Science");
    expect(visibleStickerTexts(original).find(t => t.field === "name")?.x).toBe(job.texts.find(t => t.field === "name")?.x);
    expect(visibleStickerTexts(original).map(getDisplayText)).toContain("Amaya");
    expect(job.texts[0].prefix).toBe("Label");
    const card = createStyledPrintSticker(job, "Science", { ...template, id: "other" });
    const rows = visibleStickerTexts(card);
    expect(rows.length).toBeGreaterThan(1);
    rows.forEach((row, i) => {
      expect(row.x).toBe(50);
      expect(row.y - row.height! / 2).toBeGreaterThanOrEqual(50);
      expect(row.y + row.height! / 2).toBeLessThanOrEqual(90);
      if (i) expect(row.y).toBeGreaterThan(rows[i - 1].y);
      expect(row.fillTextBox).toBe(true);
      expect(row.prefix).toBe("");
    });
  });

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

  it("keeps a selected row edit local when resizing all assigned templates", () => {
    const science = { ...template, id: "science", widthMm: 60, heightMm: 30 };
    const job: typeof design = {
      ...design, cardAdjustments: [
        { subject: "Science", templateId: "science", rows: { grade: { text: "Class B", fontSize: 10 } } },
        { subject: "English", templateId: template.id, rows: { name: { fontSize: 18 } } }
      ]
    };
    const resized = resizeStickerSet(job, [science, science], { widthMm: 90, heightMm: 45 });
    const restored = JSON.parse(JSON.stringify(resized));
    const card = createStyledPrintSticker(restored, "Science", science);
    expect(card).toMatchObject({ widthMm: 90, heightMm: 45 });
    expect(visibleStickerTexts(card).find(t => t.field === "grade")).toMatchObject({ text: "Class B", fontSize: 15 });
    expect(visibleStickerTexts(createStyledPrintSticker(restored, "History", science)).some(t => t.text === "Class B")).toBe(false);
    const narrow = resizeStickerSet(restored, [science], { widthMm: 70 });
    expect(narrow).toMatchObject({ widthMm: 70, heightMm: 45 });
    expect(narrow.templateStickerSizes?.science).toEqual({ widthMm: 70, heightMm: 45 });
    expect(job.cardAdjustments?.[0].rows.grade?.fontSize).toBe(10);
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
