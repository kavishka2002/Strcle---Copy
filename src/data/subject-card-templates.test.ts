import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createStyledPrintSticker, getPrintSubjects } from "../lib/printing";
import { illustratedLayouts, lessonSubjects, writeInSubject } from "./subject-card-templates";
import { resolveSubjectEntries, createSubjectCardCollection, featuredSubjectCardIds, getPrimarySubjectCardIds, getSubjectCardCatalog, subjectCardAssetUrls, subjectCardSubjects, subjectCardTemplates } from "./subject-card-templates";

const sinhala = { name: "අමායා පෙරේරා", school: "මධ්‍ය මහා විද්‍යාලය", grade: "11 ශ්‍රේණිය" };
const english = { name: "Amaya Perera", school: "Central College", grade: "Grade 11" };

describe("subject card designer", () => {
  it.each(illustratedLayouts)("supports both print modes and write-in lines in $label",({id})=>{
    const catalog=getSubjectCardCatalog();
    const chosen=[...lessonSubjects,"geography","ict"];
    for(const only of [true,false]){
      const job=createSubjectCardCollection(chosen,sinhala,english,catalog,id,"Sinhala",{},new Set(["english"]),only,true);
      expect(getPrintSubjects(job)).toHaveLength(chosen.length);
      for(const assignment of job.printSubjectStyles!){
        const template=subjectCardTemplates.find(item=>item.id===assignment.templateId)!;
        const card=createStyledPrintSticker(job,assignment.subject,template);
        const rows=Object.fromEntries(card.texts.filter(row=>row.visible).map(row=>[row.field,row.text]));
        const en=assignment.subject==="English";
        expect(rows).toEqual({...(only?{}:en?english:sinhala),subject:writeInSubject(en?"English":"Sinhala")});
        for(const image of card.images) expect(subjectCardAssetUrls[image.assetId]).toBeTruthy();
        if(card.backgroundAssetId) expect(subjectCardAssetUrls[card.backgroundAssetId]).toBeTruthy();
      }
    }
  });
  it.each(["petal","pixie","explorer","reader"] as const)("prints %s with or without student details",layout=>{
    for(const only of [true,false]){
      const design=createSubjectCardCollection(["mathematics","science"],sinhala,english,getSubjectCardCatalog(),layout,"Sinhala",{},undefined,only);
      expect(design.labelMode).toBe(only?"subject":"full");
      for(const {subject,templateId} of design.printSubjectStyles!){
        const template=subjectCardTemplates.find(item=>item.id===templateId)!;
        const card=createStyledPrintSticker(design,subject,template);
        expect(card.backgroundAssetId).toBe("frame-"+layout+(only?"-only":""));
        expect(card.images).toHaveLength(2);
        expect(card.texts.filter(text=>text.visible).map(text=>text.text)).toEqual(only?[subject]:[sinhala.name,sinhala.school,sinhala.grade,subject]);
      }
    }
  });
  it("shares new subject IDs across pickers and reuses localized and saved names", () => {
    const result = resolveSubjectEntries(["  My Book ", "my book", "පිටපත් ලිවීම", "Copy Writing", ""], []);
    expect(result.additions).toEqual([{ en: "My Book", si: "My Book" }]);
    expect(result.selected.map(item => item.en)).toEqual(["My Book", "Copy Writing"]);
    const restored = resolveSubjectEntries(["MY BOOK"], result.additions);
    expect(restored.additions).toEqual([]);
    expect(restored.selected[0].id).toBe(result.selected[0].id);
  });
  it.each(["island", "sunset"] as const)("creates twelve portrait cards for %s", layout => {
    const design = createSubjectCardCollection(featuredSubjectCardIds, sinhala, english, getSubjectCardCatalog(), layout);
    const cards = design.printSubjectStyles!.map(({ subject, templateId }) =>
      createStyledPrintSticker(design, subject, subjectCardTemplates.find(template => template.id === templateId)));
    expect(cards).toHaveLength(12);
    expect(new Set(cards.map(card => card.images[0].assetId)).size).toBe(12);
    for (const card of cards) {
      expect(card).toMatchObject({ widthMm: 64, heightMm: 80 });
      expect(card.texts.find(text => text.field === "subject")?.rainbowTitle).toBe(true);
    }
  });
  it("prints only the selected cards with their individual layouts", () => {
    const design = createSubjectCardCollection(["science", "mathematics", "science"], sinhala, english,
      getSubjectCardCatalog(), "classic", "English", { science: "subject-first", history: "colourful" });
    expect(getPrintSubjects(design)).toEqual(["Mathematics", "Science"]);
    expect(design.printSubjectStyles).toEqual([
      { subject: "Mathematics", templateId: "subject-card-mathematics" },
      { subject: "Science", templateId: "subject-card-science-subject-first" }
    ]);
  });
  it("reuses one subject artwork template for another subject", () => {
    const design = createSubjectCardCollection(["mathematics", "science"], sinhala, english,
      getSubjectCardCatalog(), "colourful", "Sinhala", {}, undefined, false, false, { science: "mathematics" });
    const scienceStyle = design.printSubjectStyles?.[1]!;
    expect(scienceStyle.templateId).toBe("subject-card-mathematics-colourful");
    const template = subjectCardTemplates.find(item => item.id === scienceStyle.templateId)!;
    const scienceCard = createStyledPrintSticker(design, scienceStyle.subject, template);
    expect(scienceCard.images.some(image => image.assetId === "subject-card-mathematics-emblem")).toBe(true);
  });

  it.each(["English", "Tamil"] as const)("prints the entire catalog in %s with matching artwork", medium => {
    const catalog = getSubjectCardCatalog();
    const tamil = { name: "அமயா", school: "மத்திய கல்லூரி", grade: "தரம் 11" };
    const design = createSubjectCardCollection(catalog.map(item => item.id), tamil, english, catalog, "colourful", medium);
    expect(new Set(getPrintSubjects(design)).size).toBe(catalog.length);
    design.printSubjectStyles?.forEach(({ subject, templateId }, index) => {
      expect(templateId).toBe(`subject-card-${catalog[index].artworkId}-colourful`);
      expect(subject).toMatch(medium === "Tamil" ? /^[^a-zA-Z\u0D80-\u0DFF]+$/ : /^[^\u0B80-\u0BFF\u0D80-\u0DFF]+$/);
      const card = createStyledPrintSticker(design, subject, subjectCardTemplates.find(item => item.id === templateId));
      expect(Object.fromEntries(card.texts.map(field => [field.field, field.text])))
        .toMatchObject({ ...(medium === "Tamil" ? tamil : english), subject });
    });
  });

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
