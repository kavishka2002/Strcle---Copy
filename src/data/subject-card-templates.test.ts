import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createStyledPrintSticker, getPrintSubjects } from "../lib/printing";
import { createSubjectCardCollection, featuredSubjectCardIds, getPrimarySubjectCardIds, getSubjectCardCatalog, subjectCardAssetUrls, subjectCardSubjects, subjectCardTemplates } from "./subject-card-templates";

const sinhala = { name: "අමායා පෙරේරා", school: "මධ්‍ය මහා විද්‍යාලය", grade: "11 ශ්‍රේණිය" };
const english = { name: "Amaya Perera", school: "Central College", grade: "Grade 11" };

describe("subject card designer", () => {
  it("prepares the twelve featured subjects plus civics and keeps English details on the English card", () => {
    expect(featuredSubjectCardIds).toHaveLength(12);
    const design = createSubjectCardCollection(subjectCardSubjects.map(subject => subject.id), sinhala, english, getSubjectCardCatalog(), "colourful");
    expect(getPrintSubjects(design)).toHaveLength(13);
    expect(Object.values(subjectCardAssetUrls).every(url => existsSync(resolve("public", url.slice(1))))).toBe(true);
    const cards = (design.printSubjectStyles ?? []).map(({ subject, templateId }) =>
      createStyledPrintSticker(design, subject, subjectCardTemplates.find(template => template.id === templateId)));
    expect(new Set(cards.map(card => card.backgroundAssetId)).size).toBe(13);
    for (const card of cards) {
      const fields = Object.fromEntries(card.texts.map(field => [field.field, field.text]));
      expect(fields).toMatchObject(fields.subject === "English" ? english : sinhala);
    }
  });

  it("makes the primary and extended subject library available in either new layout", () => {
    const library = getSubjectCardCatalog([{ en: "Primary projects", si: "ප්‍රාථමික ව්‍යාපෘති" }]);
    const primaryIds = getPrimarySubjectCardIds(library, [{ en: "Primary projects", si: "ප්‍රාථමික ව්‍යාපෘති" }]);
    expect(library.length).toBeGreaterThan(100);
    expect(primaryIds).toEqual(expect.arrayContaining(["mathematics", "sinhala", "english", "catalog:primary projects"]));
    for (const layout of ["colourful", "subject-first"] as const) {
      const design = createSubjectCardCollection(primaryIds, sinhala, english, library, layout);
      expect(getPrintSubjects(design)).toContain("ප්‍රාථමික ව්‍යාපෘති");
      expect(design.printSubjectStyles?.every(style => style.templateId.endsWith(layout))).toBe(true);
    }
  });

  it("keeps a text edit on its own subject when two cards use the same template", () => {
    const design = createSubjectCardCollection(["sinhala", "mathematics"], sinhala, english);
    const math = subjectCardTemplates[0];
    design.printSubjectStyles = [
      { subject: "ගණිතය", templateId: math.id, textStyles: { name: { text: "වෙනස් නම", x: 32 } } },
      { subject: "සිංහල", templateId: math.id }
    ];
    expect(createStyledPrintSticker(design, "ගණිතය", math).texts.find(field => field.field === "name"))
      .toMatchObject({ text: "වෙනස් නම", x: 32 });
    expect(createStyledPrintSticker(design, "සිංහල", math).texts.find(field => field.field === "name"))
      .toMatchObject({ text: sinhala.name, x: 50 });
  });
});
