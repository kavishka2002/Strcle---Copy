import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createDesign } from "../lib/design";
import { calculateSheetLayout } from "../lib/layout";
import { createPrintSticker, createStyledPrintSticker, expandPrintSubjectCopies, getPrintSubjectCopies, getPrintSubjects } from "../lib/printing";
import { getDisplayText } from "../lib/text-layout";
import catalog from "./premium-reference-catalog.json";
import {
  createSubjectPrintSet, getPremiumReferencePhotoFrame, premiumDefaultSubject, premiumReferenceAssetUrls,
  premiumReferenceTemplateIds, premiumReferenceTemplates, subjectPrintSets
} from "./premium-reference-templates";

describe("Premium Reference Designs", () => {
  it.each(subjectPrintSets)("prepares the matching artwork and one copy per subject for $name", set => {
    const design = createSubjectPrintSet(set, "English");
    const subjects = ["Buddhism", "Sinhala", "Mathematics", "Science", "History", "English"];
    expect(getPrintSubjectCopies(design)).toEqual(subjects.map(subject => ({ subject, copies: 1 })));
    const cards = subjects.map((subject, index) => {
      const assignedId = design.printSubjectStyles?.find(item => item.subject === subject)?.templateId;
      expect(assignedId).toBe(set.templates[index].id);
      return createStyledPrintSticker(design, subject, set.templates.find(template => template.id === assignedId));
    });
    expect(new Set(cards.map(card => card.backgroundAssetId)).size).toBe(subjects.length);
    expect(cards.map(card => card.texts.filter(text => text.visible).map(text => text.text))).toEqual(subjects.map(subject => [subject]));
    expect(getPrintSubjects(createSubjectPrintSet(set, "Tamil"))[0]).toBe("பௌத்தம்");
  });
  it("bundles a distinct illustrated base template for each catalog entry and covers every reference sheet", () => {
    expect(new Set(catalog.flatMap(item => item.references)).size).toBe(30);
    expect(premiumReferenceTemplateIds.size).toBe(premiumReferenceTemplates.length);
    for (const entry of catalog) {
      const id = `premium-reference-${entry.id}`;
      expect(premiumReferenceTemplateIds.has(id), entry.name).toBe(true);
    }
    for (const url of Object.values(premiumReferenceAssetUrls)) {
      expect(url).toMatch(/^\/stickers\//);
      expect(existsSync(path.join(process.cwd(), "public", url)), url).toBe(true);
    }
  });

  it("preserves regular, die-cut and photographic layouts through the print pipeline", () => {
    for (const template of premiumReferenceTemplates) {
      const subject = premiumDefaultSubject(template.id, false) || "ගණිතය";
      const design = createDesign(template.name, {
        name: "කවිඳු පෙරේරා", grade: "5 ශ්‍රේණිය - A", school: "Central College", subject
      }, template, "Sinhala + English");
      const copies = expandPrintSubjectCopies([{ subject, copies: 2 }, { subject: "Art", copies: 1 }]);
      expect(copies).toEqual([subject, subject, "Art"]);
      const printed = createPrintSticker(design, template.labelMode === "name" ? "" : subject);
      expect(printed.backgroundAssetId).toBe(template.backgroundAssetId);
      if (template.labelMode !== "name") expect(printed.texts.find(field => field.field === "subject")?.text).toBe(subject);
      expect(calculateSheetLayout(design.widthMm, design.heightMm, 13).pages).toBeGreaterThan(0);
      for (const field of design.texts.filter(text => text.visible)) {
        expect(field.x - field.width / 2).toBeGreaterThanOrEqual(0);
        expect(field.x + field.width / 2).toBeLessThanOrEqual(100);
        expect(field.y + (field.height ?? 20) / 2).toBeLessThanOrEqual(100);
      }
    }
    expect(getPremiumReferencePhotoFrame("premium-reference-character-frames-05")).toBeDefined();
    expect(premiumReferenceTemplates.find(template => template.id === "premium-reference-vehicles-01")?.background).toBe("transparent");
  });

  it("keeps form captions editable and switches the same base artwork between label formats", () => {
    const illustrated = premiumReferenceTemplates.find(template => template.id === "premium-reference-royal-glam-01")!;
    const nameOnly = premiumReferenceTemplates.find(template => template.id === "premium-reference-royal-glam-01-name")!;
    expect(nameOnly.backgroundAssetId).toBe(illustrated.backgroundAssetId);
    expect(nameOnly.texts?.filter(text => text.visible).map(text => text.field)).toEqual(["name"]);
    const field = illustrated.texts?.find(text => text.field === "name")!;
    expect(getDisplayText({ ...field, prefix: "නම", text: "අමායා" })).toBe("නම: අමායා");
    const design = createDesign("Name only", { name: "අමායා", grade: "Grade 5", school: "Central College", subject: "Science" }, nameOnly, "Sinhala");
    const withOldSubjectSelection = { ...design, printSubjects: ["Mathematics", "Science"] };
    expect(getPrintSubjects(withOldSubjectSelection)).toEqual([""]);
    expect(createPrintSticker(withOldSubjectSelection, "Science").texts.filter(text => text.visible).map(text => text.field)).toEqual(["name"]);
  });
});
