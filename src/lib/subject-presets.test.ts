import { describe, expect, it } from "vitest";
import { schoolSubjectAdditions, subjectPresets } from "../data/templates";
import { schoolSubjectGroups } from "../data/school-subjects";
import { addMissingStarterSubjects } from "./subject-presets";

describe("subject preset updates", () => {
  it("offers language books once in every grade band", () => {
    for (const subjects of Object.values(subjectPresets)) {
      for (const name of ["Copy Writing", "Handwriting Practice", "Reading Practice", "Mother Tongue", "English Dictation", "English Diction", "English Grammar"]) {
        expect(subjects.filter(item => item.en === name)).toHaveLength(1);
      }
    }
  });

  it("adds new Grade 1-5 starter subjects to a saved preset without removing user entries", () => {
    const saved = [
      { en: "Mathematics", si: "ගණිතය" },
      { en: "My Custom Subject", si: "මගේ විෂය" }
    ];

    const result = addMissingStarterSubjects(saved, subjectPresets["1-5"]);

    expect(result).toEqual(expect.arrayContaining([
      ...saved,
      { en: "Dictation", si: "අසා ලිවීම" },
      { en: "Essay Writing", si: "රචනා" },
      { en: "Creative Sentence Writing", si: "නිර්මාණාත්මක වැකි ලිවීම" },
      { en: "Five-Ruled Book", si: "පස් රූල් පොත" },
      { en: "English Workbook", si: "English Workbook" },
      { en: "English Pupil Book 1-5", si: "English Pupil Book 1-5" }
    ]));
  });

  it("keeps different English labels that share a Sinhala display name", () => {
    const saved = [{ en: "Environmental Studies", si: "පරිසරය" }];
    const addition = { en: "Environment", si: saved[0].si };
    expect(addMissingStarterSubjects(saved, [addition, addition])).toEqual([...saved, addition]);
  });

  it("retains local labels and avoids inserting the same subject twice", () => {
    const saved = [{ en: "  mathematics ", si: "My preferred label" }];
    const migrated = addMissingStarterSubjects(saved, schoolSubjectAdditions["1-5"]);
    expect(migrated.filter(subject => subject.en.trim().toLowerCase() === "mathematics")).toEqual(saved);
    expect(addMissingStarterSubjects(migrated, schoolSubjectAdditions["1-5"])).toEqual(migrated);
  });

  it("includes every supplied subject in the combined grade presets without duplicates per grade", () => {
    const supplied = new Set(Object.values(schoolSubjectGroups).flat().map(subject => subject.en));
    const gradeOptions = Object.values(subjectPresets);
    const available = new Set(gradeOptions.flat().map(subject => subject.en));
    expect(supplied.size).toBe(159);
    expect([...supplied].filter(subject => !available.has(subject))).toEqual([]);
    for (const grade of gradeOptions) {
      expect(new Set(grade.map(subject => subject.en)).size).toBe(grade.length);
    }
  });
});
