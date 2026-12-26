import { describe, expect, it } from "vitest";
import { createDesign } from "../lib/design";
import { calculateSheetLayout } from "../lib/layout";
import { isSupportedCustomSize } from "../lib/custom-size";
import { customDesignTemplateIds, customDesignTemplates } from "./custom-design-templates";

describe("custom design templates", () => {
  it("provides a separate set of blank, caption-free designs", () => {
    expect(customDesignTemplates).toHaveLength(5);
    expect(customDesignTemplateIds.size).toBe(customDesignTemplates.length);
    expect(new Set(customDesignTemplates.map(template => template.name)).size).toBe(customDesignTemplates.length);
    for (const template of customDesignTemplates) {
      expect(template.labelMode).toBe("full");
      expect(template.images ?? []).toHaveLength(0);
      expect(template.texts?.map(text => text.field)).toEqual(["name", "school", "grade", "subject"]);
      expect(template.texts?.every(text => text.text === "" && !text.prefix && !text.placeholder)).toBe(true);
      expect(isSupportedCustomSize(template.widthMm, template.heightMm)).toBe(true);
      expect(calculateSheetLayout(template.widthMm, template.heightMm, 1).perPage).toBeGreaterThan(0);
    }
  });

  it("keeps the four fields editable without adding captions", () => {
    for (const template of customDesignTemplates) {
      const design = createDesign("Custom", {
        name: "Amaya",
        school: "Central College",
        grade: "Grade 5",
        subject: "Mathematics"
      }, template, "English");
      expect(design.texts.map(text => text.text)).toEqual(["Amaya", "Central College", "Grade 5", "Mathematics"]);
      expect(design.texts.every(text => !text.prefix && !text.placeholder)).toBe(true);
      expect(design.widthMm).toBe(template.widthMm);
      expect(design.heightMm).toBe(template.heightMm);
    }
  });

  it("keeps the worksheet reference in a portrait, print-safe proportion", () => {
    const worksheet = customDesignTemplates.find(template => template.id === "custom-design-worksheet");
    expect(worksheet).toMatchObject({
      widthMm: 100,
      heightMm: 140,
      borderColor: "#86a873",
      accent: "#438ac7",
      decoration: "collection-custom-design-worksheet"
    });
    expect(worksheet?.texts?.map(text => [text.field, text.x, text.y])).toEqual([
      ["name", 42, 68],
      ["school", 42, 74],
      ["grade", 42, 80],
      ["subject", 42, 86]
    ]);
  });

  it("includes a maroon and gold school crest design with editable fields", () => {
    const template = customDesignTemplates.find(item => item.id === "custom-design-school-crest");
    expect(template).toMatchObject({
      widthMm: 100,
      heightMm: 55,
      decoration: "collection-school-maroon-gold",
      background: "#fffdf8",
      borderColor: "#70131d"
    });
    expect(template?.texts?.map(text => [text.field, text.x, text.y])).toEqual([
      ["name", 59, 28],
      ["school", 59, 9],
      ["grade", 59, 36],
      ["subject", 59, 43]
    ]);
  });
});
