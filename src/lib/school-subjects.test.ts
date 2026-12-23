import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { initializeSinglish } from "./sinhala";
import { getSubjectCardCatalog } from "../data/subject-card-templates";
import { drawSchoolLabel, schoolFrame, schoolLabel } from "./school-label";
import { reorderSchoolFields, schoolCards, switchSchoolMedium } from "./school-subjects";

const catalog = getSubjectCardCatalog();
await initializeSinglish(await readFile("node_modules/singlish-sinhala/singlish_core_bg.wasm"));
describe("school logo labels", () => {
  it("keeps bilingual details, subject choices and moved rows together", () => {
    const si = {...schoolLabel("si"), mixed:true,school:"අරුණ",values:["අමා","2 A",""],positions:{0:{x:400,y:260}}};
    expect(schoolCards(si,catalog,2,false)[1].school).toBe("අරුණ");
    const en = {...si,...switchSchoolMedium(si,"en"),school:"Aruna",values:["Ama","2 A",""]};
    expect(schoolCards(en,catalog,3).map(c=>c.school)).toEqual(["අරුණ","Aruna","අරුණ"]);
    const moved = {...en,...reorderSchoolFields(en,[2,0,1])};
    expect(moved.positions["1"]).toEqual({x:400,y:260});
    const cards=schoolCards({...moved,batch:[{id:"mathematics",copies:1},{id:"english",copies:1},
      {id:"science",medium:"en",copies:1},{id:"none",copies:1}]},catalog,4);
    expect(cards.map(c=>c.medium)).toEqual(["si","en","en","si"]);
    expect(cards.map(c=>c.values[c.captions.length-2])).toEqual(["අමා","Ama","Ama","අමා"]);
    expect(cards[3].rowKeys).toEqual([1,2]);
  });
  it("renders independent borders and keeps extra fields inside the label", () => {
    const frames:number[] = [], lines:number[] = [];
    const ctx = new Proxy({
      roundRect:(x:number)=>frames.push(x),
      fillText:(_text:string,_x:number,y:number)=>lines.push(y),
      measureText:()=>({width:50})
    }, {get:(target,key)=>Reflect.get(target,key) ?? (()=>{})});
    const canvas = {getContext:()=>ctx} as unknown as HTMLCanvasElement;
    const design = {...schoolLabel("en"),showLogo:false,corners:false,divider:false,
      captions:Array.from({length:9},(_,i)=>String(i)),values:Array(9).fill("")};
    expect(schoolFrame(design)).toMatchObject({inner:true,outer:true});
    const targets=drawSchoolLabel(canvas,{...design,inner:false,positions:{school:{x:380,y:60},0:{x:480,y:230}}});
    expect(targets.find(part=>part.key==="school")).toMatchObject({x:380,y:60});
    expect(targets.find(part=>part.key==="0")).toMatchObject({x:480,y:230});
    expect(frames.splice(0)).toEqual([9]);
    drawSchoolLabel(canvas,{...design,outer:false,innerGap:22});
    expect(frames.splice(0)).toEqual([31]);
    drawSchoolLabel(canvas,{...design,outer:false,inner:false});
    expect(frames).toEqual([]);
    expect(Math.max(...lines)).toBeLessThan(550);
  });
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
