import { describe, expect, it } from "vitest";
import { getSubjectCardCatalog } from "../data/subject-card-templates";
import { schoolLabel } from "./school-label";
import { schoolCards, switchSchoolMedium } from "./school-subjects";

const catalog = getSubjectCardCatalog();
describe("school logo labels", () => {
  it("mixes subject, blank and write-in copies in order without changing the template", () => {
    const design = {...schoolLabel("en"), values:["Nethmi","2-B","Old"], subjectColors:true,
      batch:[{id:"mathematics",copies:2},{id:"science",copies:1},{id:"none",copies:1},
        {id:"blank",copies:1},{id:"empty",copies:1},{id:"other",custom:"Robotics",copies:1}]};
    const cards = schoolCards(design,catalog,10);
    expect(cards.map(card=>card.values[2])).toEqual(["Mathematics","Mathematics","Science",undefined,"","","Robotics"]);
    expect(cards[0].borderColor).not.toBe(cards[2].borderColor);
    expect(cards[3].captions).toEqual(["Name","Grade / Class"]);
    expect(cards[4].values).toEqual(["Nethmi","2-B",""]);
    expect(cards[5].values).toEqual(["","",""]);
    expect(design.values[2]).toBe("Old");
  });
  it("switches built-in captions and subjects without replacing school names", () => {
    const d = {...schoolLabel("si"),school:"Central",batch:[{id:"science",copies:1}]};
    const [card] = schoolCards({...d,...switchSchoolMedium(d,"en")},catalog,10);
    expect(card.school).toBe("Central");
    expect(card.captions[2]).toBe("Subject");
    expect(card.values[2]).toBe("Science");
    expect(schoolCards(schoolLabel("si"),catalog,3)).toHaveLength(3);
  });
});
