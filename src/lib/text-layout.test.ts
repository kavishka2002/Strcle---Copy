import { describe, expect, it } from "vitest";
import { getDisplayText, getFittedFontSize, getStickerTextFit, stickerExtraDetails, visibleStickerTexts } from "./text-layout";
import type { TextElement } from "@/types";

const text: TextElement = {
  id: "name",
  field: "name",
  text: "Amaya Perera",
  visible: true,
  fontFamily: "Inter",
  fontSize: 25,
  height: 22,
  wrap: true,
  color: "#333333",
  bold: true,
  align: "center",
  x: 50,
  y: 25,
  width: 80,
  rotation: 0,
  lineHeight: 1.12,
  letterSpacing: 0
};

describe("sticker text fitting", () => {
  it("keeps short student names at their selected size", () => {
    expect(getFittedFontSize(text, 90, 45)).toEqual({ fontSize: 25, fits: true });
  });

  it("grows text to fill its box only when automatic fill is enabled", () => {
    const shortText = { ...text, text: "Grade 8", fontSize: 12, wrap: false };
    const automatic = { ...shortText, fillTextBox: true };
    expect(getFittedFontSize(shortText, 70, 35)).toEqual({ fontSize: 12, fits: true });
    expect(getFittedFontSize(automatic, 70, 35)).toEqual({ fontSize: 25.5, fits: true });
    expect(getFittedFontSize(automatic, 25, 35).fontSize).toBeLessThan(25.5);
  });

  it("reduces size to fit long names and school names within their boxes", () => {
    const longName = { ...text, text: "Alexandria Sandaruwan Jayawardena" };
    const longSchool = { ...text, field: "school" as const, text: "Ananda Balika Vidyalaya International School" };
    expect(getFittedFontSize(longName, 90, 45).fontSize).toBeLessThan(text.fontSize);
    expect(getFittedFontSize(longName, 90, 45).fits).toBe(true);
    expect(getFittedFontSize(longSchool, 90, 45).fits).toBe(true);
  });

  it("honors manual size changes even when both sizes exceed the available text box", () => {
    const narrow = { ...text, width: 20, height: 12, wrap: false, manualFontSize: true };
    expect(getFittedFontSize({ ...narrow, fontSize: 22.5 }, 90, 45)).toEqual({ fontSize: 22.5, fits: false });
    expect(getFittedFontSize({ ...narrow, fontSize: 30 }, 90, 45)).toEqual({ fontSize: 30, fits: false });
    expect(getFittedFontSize({ ...narrow, fontSize: 30, fillTextBox: true }, 90, 45).fontSize).toBeLessThan(30);
  });

  it("uses the Sinhala glyph width estimate and supports non-wrapping text", () => {
    const sinhala = { ...text, text: "මහින්ද රාජපක්ෂ විද්‍යාලය" };
    const oneLine = { ...sinhala, wrap: false };
    expect(getFittedFontSize(sinhala, 90, 45).fits).toBe(true);
    expect(getFittedFontSize(oneLine, 90, 45).fontSize).toBeLessThan(text.fontSize);
  });

  it("accounts for the print border when fitting a school name into one row", () => {
    const school = { ...text, field: "school" as const, text: "MR wilapita Maha Viduahala",
      width: 90, height: 18, fontSize: 22 };
    const noBorder = getStickerTextFit(school, { widthMm: 70, heightMm: 35, borderWidth: 0 });
    const printBorder = getStickerTextFit(school, { widthMm: 70, heightMm: 35, borderWidth: 1 });
    expect(printBorder.fits).toBe(true);
    expect(printBorder.fontSize).toBeLessThan(noBorder.fontSize);
  });

  it("shrinks a school name when its measured width would wrap it beyond its row height", () => {
    const school = { ...text, field: "school" as const, text: "MR wilapita Maha Viduahala",
      width: 90, height: 18, fontSize: 22 };
    const fit = getFittedFontSize(school, 68, 33, (line, size) => line.length * size * 0.62);
    expect(fit.fits).toBe(true);
    expect(fit.fontSize).toBeLessThan(school.fontSize);
    expect(school.text.length * fit.fontSize * 0.62).toBeLessThanOrEqual(68 * 0.9 * 96 / 25.4);
  });

  it("flags unusually long text that cannot fit even at the minimum size", () => {
    const tooLong = { ...text, text: "Student Name ".repeat(80), wrap: false, height: 5, width: 10 };
    expect(getFittedFontSize(tooLong, 90, 45).fits).toBe(false);
  });

  it("includes a custom field's label in its visible sticker text", () => {
    expect(getDisplayText({ ...text, field: "custom", customLabel: "Student ID", text: "A-104" }))
      .toBe("Student ID: A-104");
  });

  it("keeps phone and optional detail rows stable for editor selection", () => {
    const design = {
      phoneNumber: "0771234567",
      extraDetails: [{ label: "Student ID", value: "A-104" }]
    } as never;
    expect(stickerExtraDetails(design)).toEqual([
      { id: "detail-0", label: "T.P. No.", value: "0771234567", source: "phone", index: -1 },
      { id: "detail-1", label: "Student ID", value: "A-104", source: "extra", index: 0 }
    ]);
  });

  it("renders the phone number as a selectable custom row", () => {
    const design = {
      templateId: "test-template",
      kind: "sticker",
      labelMode: "full",
      texts: [{ ...text, field: "name", text: "Amaya" }],
      phoneNumber: "0771234567",
      widthMm: 90,
      heightMm: 45,
      writingAreas: undefined,
      omitSchoolWithoutSubject: false,
      includeSubjectless: false,
      fillableMode: undefined
    } as never;
    expect(visibleStickerTexts(design).some(row => row.id === "detail-0" && row.text === "0771234567")).toBe(true);
  });
});
