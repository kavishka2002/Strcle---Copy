import { storyLabels, storyWriteIns } from "./story-labels";
import { createDesign } from "../lib/design";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateSheetLayout } from "../lib/layout";
import { createPrintSticker, getPrintSubjectCopies } from "../lib/printing";
import { getDisplayText, visibleStickerTexts, getStickerTextFit } from "../lib/text-layout";
import { circleWriteInTemplate, createFillableSticker, emptyWriteInDetails, writeInAssetUrls, writeInTemplates } from "./write-in-templates";

describe("write-in sticker templates", () => {
  const template = writeInTemplates[0];
  const details = { name: "Amaya", grade: "5", school: "Central College", subject: "Science" };

  it("keeps the green circle square and spaces three or four rows inside its frame",()=>{
    for (const include of [true,false]) {
      const card=createFillableSticker(circleWriteInTemplate,"Sinhala","blank",emptyWriteInDetails,include,{}, {diameter:70});
      expect(card.widthMm).toBe(70);
      expect(card.heightMm).toBe(70);
      const rows=visibleStickerTexts(card).sort((a,b)=>a.y-b.y);
      expect(rows.map(row=>row.field)).toEqual(include?["name","grade","subject","school"]:["name","grade","school"]);
      for(const row of rows){
        expect(row.y-row.height!/2).toBeGreaterThan(31.5);
        expect(row.y+row.height!/2).toBeLessThan(68.5);
        expect(getDisplayText(row)).toContain("...");
      }
    }
  });

  it("prints independent subjects with the chosen font size and blank school line",()=>{
    const long="Information and Communication Technology";
    const card=createFillableSticker(circleWriteInTemplate,"English","filled",
      {...details,school:"",subject:["Science",long,"Science"].join("\n")},true,{}, {fontSizes:{subject:16}});
    card.printSubjectCopies=[{subject:long,copies:3}];
    expect(getPrintSubjectCopies(card)).toEqual([{subject:"Science",copies:1},{subject:long,copies:3}]);
    const printed=createPrintSticker(card,long);
    const rows=visibleStickerTexts(printed);
    const subject=rows.find(row=>row.field==="subject")!;
    expect(subject.text).toBe(long);
    expect(subject.fontSize).toBe(16);
    expect(getStickerTextFit(subject,printed).fontSize).toBeLessThan(16);
    expect(rows.find(row=>row.field==="school")?.placeholder).toBeTruthy();
    expect(card.texts.find(row=>row.field==="subject")?.text).toBe("Science");
  });

  it("bundles nine cartoon designs and prints a full A4 page with handwritten lines", () => {
    expect(writeInTemplates).toHaveLength(25);
    expect(Object.values(writeInAssetUrls).every(url => existsSync(resolve("public", url.slice(1))))).toBe(true);
    const design = createFillableSticker(template, "English", "blank", emptyWriteInDetails, true, {}, { showFieldLabels: true });
    const page = calculateSheetLayout(design.widthMm, design.heightMm, 1, 4, 1, 1);
    expect(getPrintSubjectCopies(design, page.perPage)).toEqual([{ subject: "", copies: 10 }]);
    expect(createPrintSticker(design, "").texts.filter(text => text.visible).sort((a, b) => a.y - b.y).map(getDisplayText))
      .toEqual(["Name", "Grade", "School", "Subject"].map(label => label + ": " + ".".repeat(24)));
  });

  it("uses the same artwork for a filled label and retains its subject in print", () => {
    const design = createFillableSticker(template, "English", "filled", details, true, {}, { showFieldLabels: true });
    expect(design.backgroundAssetId).toBe(template.backgroundAssetId);
    expect(getPrintSubjectCopies(design)).toEqual([{ subject: "", copies: 1 }]);
    expect(createPrintSticker(design, "").texts.filter(text => text.visible).sort((a, b) => a.y - b.y).map(getDisplayText))
      .toEqual(["Name: Amaya", "Grade: 5", "School: Central College", "Subject: Science"]);
  });

  it("keeps subject-only, name-only and general templates in their original formats", () => {
    for (const [labelMode, key] of [["name", "name"], ["subject", "subject"]] as const) {
      const existing = { ...template, id: `existing-${labelMode}`, labelMode };
      const design = createFillableSticker(existing, "Sinhala", "blank", emptyWriteInDetails, false);
      expect(createPrintSticker(design, "").texts.filter(text => text.visible).map(text => text.field)).toEqual([key]);
    }
    const empty = createFillableSticker({ ...template, id: "empty", texts: [] }, "English", "filled", details, false, {}, { showFieldLabels: true });
    expect(empty.texts.filter(text => text.visible).map(getDisplayText)).toEqual(["Name: Amaya", "School: Central College", "Grade: 5"]);
  });
});

it("keeps clean field values by default and can show labels when requested", () => {
  const template = writeInTemplates[0];
  const details = { name: "Amaya", grade: "5", school: "Central College", subject: "Science" };
  const clean = createFillableSticker(template, "English", "filled", details, true);
  expect(clean.texts.filter(text => text.visible).map(getDisplayText)).toEqual(["Amaya", "Central College", "5", "Science"]);
  expect(clean.texts.every(text => !text.prefix)).toBe(true);

  const labelled = createFillableSticker(template, "English", "filled", details, true, {}, { showFieldLabels: true });
  expect(labelled.texts.filter(text => text.visible).map(getDisplayText)).toEqual([
    "Name: Amaya", "School: Central College", "Grade: 5", "Subject: Science"
  ]);
});

it("keeps illustrated name, subject, student and write-in layouts separate",()=>{
  const items=[...storyLabels,...storyWriteIns];
  expect(new Set(items.map(t=>t.id)).size).toBe(48);
  const values={name:"Amaya",grade:"Grade 4",subject:"Music",school:"Willow"};
  for(const item of items){
    expect(writeInAssetUrls[item.backgroundAssetId!]).toBeTruthy();
    const card=storyWriteIns.includes(item)
      ? createFillableSticker(item,"English","blank",emptyWriteInDetails,true)
      : createDesign(item.name,values,item,"English");
    const visible=card.texts.filter(t=>t.visible);
    expect(visible.map(t=>t.field).sort()).toEqual(item.labelMode==="full"
      ? ["grade","name","school","subject"]:[item.labelMode]);
    if(storyWriteIns.includes(item)) expect(visible.every(t=>t.placeholder && !t.text)).toBe(true);
  }
});
