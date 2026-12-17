import { describe, expect, it } from "vitest";
import { portraitCatalog, portraitGrade, portraitSubject } from "./portrait-subject";
import { subjectCardSubjects, subjectCardLabel } from "../data/subject-card-templates";
import { paintLabel, themes } from "./portrait-art";

describe("photo label subject designs", () => {
  it("keeps class letters and custom text as entered", () => {
    expect(portraitGrade("2", "A", "", "2 වසර")).toBe("2-A");
    expect(portraitGrade("2", "custom", "2 - රෝස", "2 වසර")).toBe("2 - රෝස");
    expect(portraitGrade("2", "", "", "தரம் 2")).toBe("தரம் 2");
  });

  it.each(["auto", "top", "bottom"])("prints grade once in %s layout", placement => {
    for (const subject of ["Science", ""]) {
      const match = portraitSubject(subject ? "science" : "none", subject, true, placement !== "top", "", "2-B", placement === "bottom");
      const text: string[] = [];
      const ctx = new Proxy({
        fillText: (value: string) => text.push(value),
        measureText: () => ({ width: 80 }),
        createLinearGradient: () => ({ addColorStop() {} })
      }, { get: (target, key) => Reflect.get(target, key) ?? (() => {}) });
      paintLabel({ getContext: () => ctx } as unknown as HTMLCanvasElement, {
        ...match, title: match.heading, theme: 0, grade: "2-B", labels: ["Name", "Subject", "School", "Grade"],
        values: ["", subject, ""], plain: false, ink: "black", background: "white", font: "Arial", size: 32,
        bold: true, border: true, zoom: 1, x: 0, y: 0, mirror: false
      }, { naturalWidth: 100, naturalHeight: 100 } as HTMLImageElement);
      expect(text.filter(item => item === "2-B")).toHaveLength(1);
      expect(text.filter(item => item === "Science")).toHaveLength(subject ? 1 : 0);
      if (subject) expect(text.indexOf("2-B") < text.indexOf(subject)).toBe(placement === "top");
    }
  });

  it("matches artwork by subject across all three languages", () => {
    for (const item of portraitCatalog) {
      for (const language of ["Sinhala", "Tamil", "English"] as const) {
        const name = subjectCardLabel(item, language);
        const result = portraitSubject(item.id, name, true, true, "", "Grade 2");
        expect(result.heading).toBe(name);
        expect(result.omitSubject).toBe(true);
        expect(subjectCardSubjects[result.index].id).toBe(item.artworkId);
        expect(themes[result.theme]).toBeDefined();
      }
    }
  });

  it("keeps subjectless, write-in and custom labels distinct", () => {
    expect(portraitSubject("none", "", true, true, "", "Grade 2")).toMatchObject({heading:"Grade 2", omitSubject:true, index:-1});
    expect(portraitSubject("blank", "", true, true, "", "Grade 2")).toMatchObject({heading:"Grade 2", omitSubject:false});
    expect(portraitSubject("custom", "Robotics", true, true, "", "Grade 2")).toMatchObject({heading:"Robotics", omitSubject:true});
    expect(portraitSubject("science", "Science", false, false, "", "Grade 2")).toMatchObject({heading:"Grade 2", omitSubject:false, index:-1});
    expect(portraitSubject("science", "Science", true, true, "My book", "Grade 2")).toMatchObject({heading:"My book", omitSubject:false});
  });
});
