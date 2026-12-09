import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateSheetLayout } from "../lib/layout";
import { createPrintSticker, getPrintSubjectCopies } from "../lib/printing";
import { getDisplayText } from "../lib/text-layout";
import { createFillableSticker, emptyWriteInDetails, writeInAssetUrls, writeInTemplates } from "./write-in-templates";

describe("write-in sticker templates", () => {
  const template = writeInTemplates[0];
  const details = { name: "Amaya", grade: "5", school: "Central College", subject: "Science" };

  it("bundles nine cartoon designs and prints a full A4 page with handwritten lines", () => {
    expect(writeInTemplates).toHaveLength(9);
    expect(Object.values(writeInAssetUrls).every(url => existsSync(resolve("public", url.slice(1))))).toBe(true);
    const design = createFillableSticker(template, "English", "blank", emptyWriteInDetails, true);
    const page = calculateSheetLayout(design.widthMm, design.heightMm, 1, 4, 1, 1);
    expect(getPrintSubjectCopies(design, page.perPage)).toEqual([{ subject: "", copies: 10 }]);
    expect(createPrintSticker(design, "").texts.filter(text => text.visible).sort((a, b) => a.y - b.y).map(getDisplayText))
      .toEqual(["Name", "Grade", "School", "Subject"].map(label => label + ": " + ".".repeat(24)));
  });

  it("uses the same artwork for a filled label and retains its subject in print", () => {
    const design = createFillableSticker(template, "English", "filled", details, true);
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
    const empty = createFillableSticker({ ...template, id: "empty", texts: [] }, "English", "filled", details, false);
    expect(empty.texts.filter(text => text.visible).map(getDisplayText)).toEqual(["Name: Amaya", "School: Central College", "Grade: 5"]);
  });
});
