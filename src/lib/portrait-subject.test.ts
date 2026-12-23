import { describe, expect, it } from "vitest";
import { portraitCatalog, portraitGrade, portraitGradeLines, portraitSubject } from "./portrait-subject";
import { subjectCardSubjects, subjectCardLabel } from "../data/subject-card-templates";
import { paintLabel, portraitPage, themes } from "./portrait-art";

describe("photo label subject designs", () => {
  it("splits copies across pages without dropping or reordering subjects", () => {
    const groups = [{subject:"A",copies:12}, {subject:"B",copies:1}, {subject:"C",copies:10}];
    expect(portraitPage(groups,0)).toEqual([{subject:"A",copies:10}]);
    expect(portraitPage(groups,1)).toEqual([{subject:"A",copies:2},groups[1],{subject:"C",copies:7}]);
    expect(portraitPage(groups,2)).toEqual([{subject:"C",copies:3}]);
    expect(portraitPage(groups,3)).toEqual([]);
  });
  it("leaves the corner clear and fits long subject text independently of the name", () => {
    const sizes = new Map<string, string>();
    const subject = "Information and Communication Technology";
    let images = 0;
    const ctx = new Proxy({
      font: "",
      drawImage() { images++; },
      fillText(text: string) { sizes.set(text, this.font); },
      measureText(text: string) { return { width: text === subject ? 720 : 80 }; },
      createLinearGradient: () => ({ addColorStop() {} })
    }, { get: (target, key) => Reflect.get(target, key) ?? (() => {}) });
    paintLabel({ getContext: () => ctx } as unknown as HTMLCanvasElement, {
      title: "Grade 2", grade: "Grade 2", gradeOnTop: true, theme: 1,
      labels: ["Name", "Subject", "School", "Grade"], values: ["Amaya", subject, ""],
      plain: false, ink: "black", background: "white", font: "Arial", size: 32,
      sizes: [27, 40, 32, 32], headingSize: 52, captionSize: 22,
      bold: true, border: true, zoom: 1, x: 0, y: 0, mirror: false
    });
    expect(images).toBe(0);
    expect(sizes.get("Amaya")).toContain("27px");
    expect(sizes.get("Name")).toContain("22px");
    expect(sizes.get("Grade 2")).toContain("52px");
    expect(parseFloat(sizes.get(subject)!.split(" ")[1])).toBeLessThan(40);
  });

  it("keeps class letters and custom text as entered", () => {
    expect(portraitGrade("2", "A", "", "2 ශ්‍රේණිය")).toBe("2 ශ්‍රේණිය A");
    expect(portraitGrade("4", "D", "", "Grade 4","dash")).toBe("Grade 4 - D");
    expect(portraitGrade("4", "custom", "Rose", "Grade 4")).toBe("Grade 4 Rose");
    expect(portraitGrade("4", "M", "", "Grade 4", "grade")).toBe("Grade 4");
    expect(portraitGrade("4", "B", "", "Grade 4", "compact")).toBe("4-B");
    expect(portraitGrade("2", "custom", "2 - රෝස", "2 වසර", "manual")).toBe("2 - රෝස");
    expect(portraitGrade("2", "", "", "தரம் 2")).toBe("தரம் 2");
  });

  it("uses matching class names and independent manual lines for a mixed sheet", () => {
    const empty = {si:"",en:"",ta:""};
    expect(portraitGradeLines("2","A","full",empty,empty)).toMatchObject({si:"2 ශ්‍රේණිය A",en:"Grade 2 A"});
    expect(portraitGradeLines("2","custom","full",{...empty,en:"Rose"},empty)).toMatchObject({si:"2 ශ්‍රේණිය රෝස",en:"Grade 2 Rose"});
    expect(portraitGradeLines("2","custom","full",{...empty,si:"නිල්",en:"Blue"},empty)).toMatchObject({si:"2 ශ්‍රේණිය නිල්",en:"Grade 2 Blue"});
    expect(portraitGradeLines("2","A","manual",empty,{...empty,si:"දෙක",en:"Year Two"})).toMatchObject({si:"දෙක",en:"Year Two"});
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
