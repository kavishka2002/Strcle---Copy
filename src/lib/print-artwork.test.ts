import {describe,expect,it} from "vitest";
import {certificateGroup} from "./certificate-frames";
import {artworkDimensions,openArtwork,platePrintSize,logoBounds,artworkTemplates,withLogo,switchArtwork,emblem} from "./print-artwork";

describe("Print artwork",()=>{
  it.each(["car","bike"] as const)("centres the number without the emblem on %s",kind=>{
    const options=artworkTemplates(kind,false);
    expect(options).toHaveLength(6);
    const plate=withLogo(options[0],"");
    expect(plate.lines[0].x).toBeLessThan(options[0].lines[0].x);
    plate.lines[0].text="TEST";
    const changed=switchArtwork(plate,options[1]);
    expect(changed.badge).toBe("");
    expect(changed.lines[0].text).toBe("TEST");
    expect(withLogo(changed,emblem).lines[0].x).toBe(options[0].lines[0].x);
    expect(changed.lines).toHaveLength(kind==="car"?4:3);
  });
  it.each(["bike","car"] as const)("keeps independent province edits and custom size on %s",kind=>{
    const [plate,other]=artworkTemplates(kind,false);
    const original=plate.lines[1].size;
    plate.lines[0].x=33;
    plate.lines[0].size=75;
    plate.plateSize={widthMm:400,heightMm:200};
    const changed=switchArtwork(withLogo(plate,""),other);
    expect(changed.lines[0]).toMatchObject({text:"WP",x:33,size:75});
    expect(changed.lines[1]).toMatchObject({text:"ABC",size:original});
    const [w,h]=artworkDimensions(changed);
    expect(w/h).toBeCloseTo(2);
    expect(platePrintSize(changed.plateSize!).widthMm).toBeCloseTo(277);
    const saved={...plate,plateSize:undefined,lines:[{...plate.lines[0],text:kind==="bike"?"CP  XYZ":"CP  XYZ - 0456"}]};
    expect(openArtwork(saved).lines.map(l=>l.text)).toEqual(kind==="bike"?["CP","XYZ"]:["CP","XYZ","-","0456"]);
  });
  it.each([true,false])("offers 84 selectable frames including all groups (Sinhala %s)",si=>{
    const designs=artworkTemplates("certificate",si);
    expect(new Set(designs.map(item=>item.frame)).size).toBe(84);
    expect(new Set(designs.map(item=>item.styleName??item.title)).size).toBe(84);
    expect(new Set(designs.map(item=>certificateGroup(item.frame)))).toEqual(new Set(["Simple","Classic","Modern","Advanced","Online Courses","Signature","English","School Certificates"]));
    expect(designs.filter(item=>certificateGroup(item.frame)==="School Certificates")).toHaveLength(4);
    for(const template of designs) {
      const next=switchArtwork(withLogo(designs[0],emblem),template);
      expect(next.frame).toBe(template.frame);
      expect(next.badge).toBe(emblem);
      expect(next.lines[1].text).toBe(template.title);
    }
  });
  it.each(["car","bike","certificate"] as const)("keeps a dragged logo within the %s canvas",kind=>{
    const art=artworkTemplates(kind,false)[0];
    for(const naturalWidth of [30,600,2000]){
      const bounds=logoBounds({...art,badgeX:-50,badgeY:110,badgeSize:90},{naturalWidth,naturalHeight:500});
      expect(bounds.x-bounds.width/2).toBeCloseTo(0);
      expect(bounds.y+bounds.height/2).toBeCloseTo(100);
      expect(bounds.width).toBeLessThanOrEqual(85.001);
    }
  });
  it("offers English awards in Sinhala mode and keeps personalised text",()=>{
    const options=artworkTemplates("certificate",true);
    const english=options.filter(item=>certificateGroup(item.frame)==="English");
    expect(english).toHaveLength(12);
    for(const template of english) {
      const card=switchArtwork(options[0],template);
      expect(card.lines.map(row=>row.text)).toEqual(template.lines.map(row=>row.text));
      expect(card.lines.some(row=>/[\u0D80-\u0DFF]/.test(row.text))).toBe(false);
    }
    const first=switchArtwork(options[0],english[0]);
    first.lines[3].text="Emma Silva";
    const second=switchArtwork(first,english[1]);
    expect(second.lines[3].text).toBe("Emma Silva");
    expect(second.lines[4].text).toBe(english[1].lines[4].text);
  });
  it("switches between signature designs and courses without losing entered details",()=>{
    const options=artworkTemplates("certificate",false);
    const course=options[50];
    course.lines[3].text="Maya";
    course.lines[7].text="Creative Writing";
    const award=switchArtwork(course,options[57]);
    expect(award.lines).toHaveLength(7);
    expect(award.lines[3].text).toBe("Maya");
    expect(award.medal).toEqual(options[57].medal);
    const edited={...award,medalEdited:true,medal:{...award.medal!,x:35}};
    const next=switchArtwork(edited,options[55]);
    expect(next.medal?.x).toBe(35);
    expect(next.lines[7].text).toBe("Creative Writing");
  });
  it("keeps course details and a removable ribbon independent from the logo",()=>{
    const options=artworkTemplates("certificate",false);
    const first=switchArtwork(withLogo(options[0],emblem),options[50]);
    expect(first.lines[7].text).toContain("Marketing");
    expect(first.medal?.color).toBe("#b41c32");
    first.lines[7].text="Creative Writing";
    const next=switchArtwork({...first,medal:null},options[51]);
    expect(next.badge).toBe(emblem);
    expect(next.medal).toBeNull();
    expect(next.lines[7].text).toBe("Creative Writing");
    const regular=switchArtwork(next,options[4]);
    expect(regular.lines).toHaveLength(7);
    expect(switchArtwork(regular,options[52]).lines[7].text).toBe("Creative Writing");
  });
  it("keeps custom headings, added lines and removed fields across certificate styles",()=>{
    const options=artworkTemplates("certificate",true);
    expect(options).toHaveLength(84);
    const art=options[0];
    art.lines.shift();
    art.lines[0].text="My award";
    art.lines.push({...art.lines[0],slot:undefined,text:"A special note"});
    const result=switchArtwork(art,options[4]);
    expect(result.lines[0].text).toBe("My award");
    expect(result.lines.at(-1)?.text).toBe("A special note");
    expect(result.lines.some(row=>row.slot===0)).toBe(false);
  });
});
