import { describe, expect, it } from "vitest";
import { englishGradeLine, formatGradeAndClass, formatGradeForCard, formatGradeForLanguage } from "./grade";

it("accepts a separate English grade and division and flags unconverted custom labels", () => {
  expect(englishGradeLine("2", "A", "", "grade-class").value).toBe("Grade 02 - A");
  expect(englishGradeLine("පෙර පාසල", "A", "", "grade-class").invalid).toBe(true);
  expect(englishGradeLine("2", "රෝස", "", "grade-class").invalid).toBe(true);
  expect(englishGradeLine("2", "රෝස", "Grade 2 - Rose", "grade-class").value).toBe("Grade 2 - Rose");
  expect(englishGradeLine("පෙර පාසල", "", "Nursery", "compact").value).toBe("Nursery");
  expect(englishGradeLine("", "", "", "compact").invalid).toBe(false);
});

describe("localized grade labels", () => {
  it("shows the Sinhala grade name when Sinhala is selected", () => {
    expect(formatGradeForLanguage("Grade 5", "Sinhala")).toBe("5 ශ්‍රේණිය");
    expect(formatGradeForLanguage("6", "Sinhala")).toBe("6 ශ්‍රේණිය");
  });

  it("preserves English and bilingual grade labels", () => {
    expect(formatGradeForLanguage("Grade 5", "English")).toBe("Grade 5");
    expect(formatGradeForLanguage("Grade 5", "Sinhala + English")).toBe("Grade 5 / 5 ශ්‍රේණිය");
  });

  it("does not rewrite unrecognized values", () => {
    expect(formatGradeForLanguage("Kindergarten", "Sinhala")).toBe("Kindergarten");
    expect(formatGradeForLanguage("Grade 14", "Sinhala")).toBe("Grade 14");
  });

  it("always shows English grades on English subject cards", () => {
    expect(formatGradeForCard("3 ශ්‍රේණිය", "Sinhala", true)).toBe("Grade 3");
    expect(formatGradeForCard("Grade 5", "Sinhala + English", true)).toBe("Grade 5");
    expect(formatGradeForCard("3 ශ්‍රේණිය", "Sinhala", false)).toBe("3 ශ්‍රේණිය");
  });

  it("supports grade and class formats in English and Sinhala", () => {
    expect(formatGradeAndClass("5", "A", "English", false)).toBe("Grade 05 - A");
    expect(formatGradeAndClass("Grade 5", "12 Science", "English", true, "class-label")).toBe("Grade 5 · Class 12 Science");
    expect(formatGradeAndClass("5", "B", "Sinhala", false, "compact")).toBe("5-B");
    expect(formatGradeAndClass("5", "", "English", false)).toBe("Grade 5");
  });
});
