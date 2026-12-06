import { describe, expect, it } from "vitest";
import {
  printableLabelCategories, printableLabelCategoryById, printableLabelGroupById, printableLabelGroups,
  printableLabelModeById, printableLabelTemplateIds, printableLabelTemplates
} from "./printable-label-templates";
import { starterTemplates } from "./templates";
import { newDesignTemplates } from "./new-templates";
import { customArtworkTemplates } from "./custom-art-templates";
import { createDesign } from "../lib/design";
import { calculateSheetLayout } from "../lib/layout";
import { blackAndWhiteLabelTemplates } from "./black-and-white-label-templates";
import { getDisplayText } from "../lib/text-layout";
import { createPrintSticker } from "../lib/printing";

describe("offline vector printable label templates", () => {
  it("provides five distinct sticker designs in each requested category", () => {
    expect(printableLabelTemplates).toHaveLength(37);
    expect(printableLabelCategories).toHaveLength(4);
    expect(printableLabelGroups).toEqual(["All Templates", "Full Details", "Name Only", "Subject Only", "Minimal", "Black & White", "Cartoon", "Floral", "Other Designs"]);
    for (const category of printableLabelCategories) {
      expect([...printableLabelCategoryById.values()].filter(value => value === category).length).toBeGreaterThanOrEqual(5);
    }
    const existingIds = new Set([...starterTemplates, ...newDesignTemplates, ...customArtworkTemplates].map(template => template.id));
    expect(new Set(printableLabelTemplateIds).size).toBe(37);
    expect([...printableLabelTemplateIds].every(id => !existingIds.has(id))).toBe(true);
    expect([...printableLabelModeById.values()].filter(mode => mode === "name")).toHaveLength(6);
    expect([...printableLabelModeById.values()].filter(mode => mode === "subject")).toHaveLength(7);
    expect([...printableLabelGroupById.values()]).toContain("Minimal");
  });

  it("creates editable black-and-white labels and keeps the blank writing lines on print cards", () => {
    expect(blackAndWhiteLabelTemplates).toHaveLength(5);
    const details = { name: "අමායා පෙරේරා", grade: "4 ශ්‍රේණිය", school: "ආදර්ශ විද්‍යාලය", subject: "ගණිතය" };
    for (const template of blackAndWhiteLabelTemplates) {
      expect(printableLabelGroupById.get(template.id)).toBe("Black & White");
      expect(printableLabelTemplateIds.has(template.id)).toBe(false);
      const design = createDesign(template.name, details, template, "Sinhala");
      const sheet = calculateSheetLayout(design.widthMm, design.heightMm, 12);
      expect(sheet.columns).toBe(2);
      expect(sheet.pages).toBe(1);
      expect(design.images).toEqual([]);
      expect(design.background).toBe("#ffffff");
      if (template.labelMode === "subject") {
        expect(design.texts.filter(text => text.visible).map(text => text.field)).toEqual(["subject"]);
      }
      if (template.id === "bw-school-fill-in") {
        const printFields = createPrintSticker(design, "").texts;
        expect(printFields.map(text => text.customLabel)).toEqual(["Name", "Grade", "Subject", "School", "T.P. No."]);
        expect(printFields.every(text => text.visible && getDisplayText(text).endsWith("………"))).toBe(true);
        expect(getDisplayText({ ...printFields[0], text: "Amaya" })).toBe("Name: Amaya");
      }
    }
  });

  it("uses only vector decorations and editable text on print-sized cards", () => {
    const decorations = new Set<string>();
    for (const template of printableLabelTemplates) {
      expect(template.kind).toBe("sticker");
      expect(template.widthMm).toBe(90);
      expect(template.heightMm).toBe(45);
      expect(template.images).toEqual([]);
      expect(template.decoration).toMatch(/^collection-/);
      decorations.add(template.decoration);
      expect(template.texts?.map(text => text.field)).toEqual(["name", "school", "grade", "subject"]);
      expect(template.texts?.every(text => text.wrap && text.height && text.width > 0)).toBe(true);
      const design = createDesign("Amaya", {
        name: "අමායා Perera",
        school: "මහනුවර Central College",
        grade: "5 ශ්‍රේණිය",
        subject: "ගණිතය · Mathematics"
      }, template, "Sinhala + English");
      expect(design.images).toEqual([]);
      expect(design.texts.find(text => text.field === "name")?.text).toBe("අමායා Perera");
      const sheet = calculateSheetLayout(design.widthMm, design.heightMm, 12);
      expect(sheet.pages).toBeGreaterThan(0);
      expect(sheet.perPage).toBeGreaterThan(0);
    }
    expect(decorations.size).toBeGreaterThanOrEqual(20);
  });

  it("keeps name-only and subject-only fields independent of student details", () => {
    for (const mode of ["name", "subject"] as const) {
      const template = printableLabelTemplates.find(item => item.labelMode === mode);
      expect(template).toBeDefined();
      const design = createDesign("Label", {
        name: mode === "name" ? "කවිඳු සඳරුවන්" : "",
        school: "ABC College",
        grade: "Grade 5 - A",
        subject: mode === "subject" ? "ගණිතය" : ""
      }, template!, "Sinhala + English");
      expect(design.texts.find(text => text.field === mode)?.visible).toBe(true);
      for (const field of ["name", "school", "grade", "subject"] as const) {
        if (field !== mode) expect(design.texts.find(text => text.field === field)?.visible).toBe(false);
      }
      expect(calculateSheetLayout(design.widthMm, design.heightMm, 12).perPage).toBeGreaterThan(0);
    }
  });
});
