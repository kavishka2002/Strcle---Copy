import {englishTemplates,awardTemplates,collectionStart,drawAward} from "./award-certificates";
import {drawCertificateFrame, extendCertificates} from "./certificate-frames";

import {courseTemplates,drawCourse,drawMedal,type Medal} from "./course-certificates";
import {drawSchoolCertificate,schoolCertificateStart,schoolCertificateTemplates} from "./school-certificates";
export type Format = "certificate" | "car" | "bike";
export type Line = {
  initial?:string; slot?: number; text: string; x: number; y: number; size: number; width: number;
  color: string; font: string; bold: boolean;
};
export type PlateSize={widthMm:number;heightMm:number};
export type Artwork = {
  plateSize?:PlateSize;
  medalEdited?:boolean; medal?:Medal|null; courseLines?:Line[]; styleName?: string; kind: Format; title: string; paper: string; ink: string; accent: string;
  frame: number; border: number; badge: string; badgeSize: number;
  badgeX: number; badgeY: number; lines: Line[];
};
export const emblem = "/sri-lanka-emblem.svg";
export const dimensions = {certificate:[1400, 990], car:[1400, 330], bike:[840, 630]};
const line = (text:string, x:number, y:number, size:number, width:number, color:string, font="Arial", bold=true):Line =>
  ({ text,x,y,size,width,color,font,bold });

export const plateDefaults={
  car:{widthMm:252,heightMm:59.4},
  bike:{widthMm:168,heightMm:126}
};

export function artworkDimensions(art:Artwork) {
  const [w,h]=dimensions[art.kind];
  if(art.kind==="certificate" || !art.plateSize)return [w,h];
  const {widthMm,heightMm}=art.plateSize;
  const unit=Math.max(w/widthMm,h/heightMm);
  return [widthMm*unit,heightMm*unit];
}

export function platePrintSize(size:PlateSize){
  const scale=Math.min(1,277/size.widthMm,190/size.heightMm);
  return {widthMm:size.widthMm*scale,heightMm:size.heightMm*scale,scale};
}

function plateParts(bike:boolean,logo:boolean,ink:string){
  const rows=bike ? [
    line("WP",logo?37:23,28,112,24,ink),
    line("ABC",logo?72:65,28,150,logo?40:51,ink),
    line("1234",50,70,265,88,ink)
  ] : [
    line("WP",logo?21:13,50,120,17,ink),
    line("ABC",logo?43:37,50,175,26,ink),
    line("-",logo?59:55,50,160,5,ink),
    line("1234",logo?79:77,50,190,logo?34:38,ink)
  ];
  return rows.map((row,slot)=>({...row,slot}));
}

// Split recognisable combined rows from older saved drafts. Leave custom wording intact.
export function openArtwork(saved:Artwork):Artwork {
  if(saved.kind==="certificate" || saved.plateSize)return saved;
  const bike=saved.kind==="bike";
  const parts=plateParts(bike,!!saved.badge,saved.ink);
  const lines=saved.lines.flatMap((row):Line[]=>{
    if(row.slot!==0)return [row.slot===1 && bike?{...row,slot:2}:row];
    const match=bike ? /^([a-z]{2})\s+([a-z0-9]+)$/i.exec(row.text.trim())
      : /^([a-z]{2})\s+([a-z0-9]+)\s*(-)\s*(\d+)$/i.exec(row.text.trim());
    if(!match)return [{...row,slot:undefined}];
    return parts.slice(0,match.length-1).map((part,i)=>({...row,...part,text:match[i+1],color:row.color,font:row.font,bold:row.bold,y:row.y}));
  });
  return {...saved,plateSize:plateDefaults[saved.kind],lines};
}

export function artworkTemplates(kind:Format, si:boolean):Artwork[] {
  if (kind !== "certificate") {
    const bike = kind === "bike";
    return ["Pearl","Amber","Midnight","Ocean","Vintage","Graphite"].map((title,i) => {
      const paper = ["#ffffff","#ffce38","#132033","#effaff","#fff2da","#30343b"][i];
      const ink = ["#131416","#121212","#ffffff","#123c66","#472d21","#f4d69b"][i];
      const badge = i < 2 ? emblem : "";
      const plateSize=plateDefaults[kind];
      return {kind,title,paper,ink,accent:ink,frame:i%3,border:8,badge,
        badgeSize:bike?27:58,badgeX:bike?14:7.5,badgeY:bike?28:50,
        plateSize,lines:plateParts(bike,!!badge,ink)};
    });
  }
  const titles = si ? ["විශිෂ්ටතා සහතිකය","සහභාගීත්ව සහතිකය","ප්‍රශංසා සහතිකය","පාඨමාලා සහතිකය","ක්‍රීඩා සම්මානය","ගෞරව සහතිකය"]
    : ["Certificate of Excellence","Certificate of Participation","Certificate of Appreciation","Certificate of Completion","Sports Achievement","Certificate of Merit"];
  const originals:Artwork[]=titles.map((title,i) => {
    const ink = ["#162f54","#0e5047","#58233b","#203969","#133f62","#3d2b62"][i];
    const accent = ["#ab7c32","#24796a","#b26854","#2766bb","#be6522","#896aaf"][i];
    const serif = i%2===0 ? "Georgia" : "Arial";
    return {kind,title,ink,accent,paper:["#fffcf3","#f6fffc","#fff8f6","#f6faff","#fffdf9","#faf7ff"][i],
      frame:i,border:7,badge:"",badgeX:50,badgeY:11,badgeSize:9,
      lines:[
        line(si?"නිල්මිණි විද්‍යාලය":"WILLOW ACADEMY",50,20,31,72,accent),
        line(title,50,32,82,83,ink,serif),
        line(si?"මෙම සහතිකය පිරිනමනු ලබන්නේ":"Proudly presented to",50,44,31,74,ink,"Arial",false),
        line(si?"අමායා පෙරේරා":"Amaya Perera",50,54,74,78,ink,serif),
        line(si?"කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින්":"In recognition of outstanding dedication and achievement",50,66,33,80,ink,"Arial",false),
        line(si?"දිනය":"Date",26,86,25,32,ink),line(si?"අත්සන":"Signature",74,86,25,32,ink)
      ].map((row,slot)=>({...row,initial:row.text,slot}))};
  });
  return [...extendCertificates(originals,si),...courseTemplates(si),...awardTemplates(originals,si),...englishTemplates(originals),...schoolCertificateTemplates(si)];
}

export function switchArtwork(current:Artwork, template:Artwork):Artwork {
  if(current.kind!=="certificate" && current.kind===template.kind){
    return {...current,title:template.title,frame:template.frame,paper:template.paper,ink:template.ink,accent:template.accent,
      lines:current.lines.map(row=>row.color===current.ink?{...row,color:template.ink}:row)};
  }
  const course=(frame:number)=>frame>=50 && frame<collectionStart;
  const leaving=course(current.frame) && !course(template.frame);
  const extra=(row:Line)=>row.slot===7 || row.slot===8;
  const courseLines=leaving?current.lines.filter(extra):current.courseLines;
  const lines=current.lines.filter(row=>!leaving || !extra(row)).map(row=>{
    const next=row.slot===undefined ? undefined : template.lines[row.slot];
    if(!next) return row;
    const isTitle=current.kind==="certificate" && row.slot===1 && row.text===current.title;
    const sample = row.initial===row.text || (row.slot===4 && ["කැපවීම සහ විශිෂ්ට දක්ෂතා අගය කරමින්","In recognition of outstanding dedication and achievement"].includes(row.text));
    return {...next,text:isTitle || sample ? next.text:row.text};
  });
  if(course(template.frame) && !course(current.frame)) {
    for(const line of courseLines ?? template.lines.slice(7)) {
      if(!lines.some(row=>row.slot===line.slot)) lines.push(line);
    }
  }
  const medalEdited=current.medalEdited || current.medal===null;
  const medal=medalEdited ? current.medal : template.medal;
  const logo=current.badge ? {badgeSize:current.badgeSize,badgeX:current.badgeX,badgeY:current.badgeY} : {};
  const badge=current.badge || template.badge;
  return withLogo({...template,lines,medal,medalEdited,courseLines,...logo},badge);
}

export function withLogo(art:Artwork,badge:string):Artwork {
  if(art.kind==="certificate") return {...art,badge};
  const bike=art.kind==="bike";
  const old=plateParts(bike,!!art.badge,art.ink);
  const next=plateParts(bike,!!badge,art.ink);
  return {...art,badge,lines:art.lines.map(row=>{
    const i=row.slot;
    if(i===undefined || !old[i])return row;
    return {...row,x:row.x===old[i].x?next[i].x:row.x,width:row.width===old[i].width?next[i].width:row.width};
  })};
}

export function logoBounds(art:Artwork, image:Pick<HTMLImageElement,"naturalWidth"|"naturalHeight">) {
  const [w,h]=artworkDimensions(art);
  const ratio=Math.min(h*art.badgeSize/100/image.naturalHeight,w*.85/image.naturalWidth);
  const width=image.naturalWidth*ratio*100/w, height=image.naturalHeight*ratio*100/h;
  const x=Math.max(width/2, Math.min(100-width/2,art.badgeX));
  const y=Math.max(height/2, Math.min(100-height/2,art.badgeY));
  return {x,y,width,height};
}

export function drawArtwork(canvas:HTMLCanvasElement, art:Artwork, badge?:HTMLImageElement, scale=1) {
  const [w,h]=artworkDimensions(art);
  canvas.width=Math.round(w*scale);
  canvas.height=Math.round(h*scale);
  const c=canvas.getContext("2d")!;
  c.scale(scale,scale);
  const cert=art.kind==="certificate";
  c.fillStyle=art.paper;
  c.fillRect(0,0,w,h);
  function box(inset:number, radius:number, color:string, weight:number) {
    c.beginPath(); c.roundRect(inset,inset,w-2*inset,h-2*inset,radius);
    c.strokeStyle=color; c.lineWidth=weight; c.stroke();
  }
  if(cert && art.frame>=schoolCertificateStart) drawSchoolCertificate(c,art);
  else if(cert && art.frame>=collectionStart) drawAward(c,art);
  else if(cert && art.frame>=50) drawCourse(c,art);
  else if (cert && art.frame>=6) drawCertificateFrame(c,art);
  else if (art.border) {
    box(cert?34:14, art.frame%2 ? 32:6, art.ink,art.border);
    if (cert || art.frame===1) box(cert?49:28,art.frame%2?20:2,art.accent,Math.max(1,art.border/3));
  }
  if(cert && art.frame<6) {
    for (const x of [0,w]) for(const y of [0,h]) {
      c.save(); c.translate(x,y); c.scale(x?-1:1,y?-1:1);
      c.fillStyle=art.ink; c.strokeStyle=art.accent; c.lineWidth=6;
      if(art.frame%3===0) {
        c.fillRect(22,22,40,40);
        c.beginPath();c.moveTo(55,184);c.lineTo(184,55);c.stroke();
      } else if(art.frame%3===1) {
        for(const r of [75,105,135]) {c.beginPath(); c.arc(35,35,r,0,Math.PI/2); c.stroke();}
      } else {
        c.beginPath();c.moveTo(0,0);c.lineTo(200,0);c.lineTo(0,200);c.fill();
        c.beginPath();c.moveTo(0,220);c.lineTo(220,0);c.stroke();
      }
      c.restore();
    }
    c.fillStyle=art.accent;
    for(const x of [.26,.74]) c.fillRect(w*x-145,h*.81,290,2);
    if(art.frame>=3) {c.fillRect(240,0,w-480,22); c.fillRect(240,h-22,w-480,22);}
    if(!art.badge) {
      c.save();c.translate(w/2,h*.115);c.rotate(Math.PI/4);
      for(const x of [-1,0,1]) c.fillRect(x*25-10,-x*25-10,20,20);
      c.restore();
    }
  }
  if(badge && art.badge) {
    const {x,y,width,height}=logoBounds(art,badge);
    c.drawImage(badge,w*(x-width/2)/100,h*(y-height/2)/100,w*width/100,h*height/100);
  }
  if(cert && art.medal) drawMedal(c,art.medal);
  c.textAlign="center"; c.textBaseline="middle";
  for(const row of art.lines) {
    c.fillStyle=row.color;
    const family=/[\u0D80-\u0DFF]/.test(row.text)&&row.font==="Segoe Script"?"Noto Sans Sinhala":row.font;
    const font=(size:number)=> (row.bold?"bold ":"")+size+'px "'+family+'", "Noto Sans Sinhala", sans-serif';
    c.font=font(row.size);
    const max=w*row.width/100;
    const measured=c.measureText(row.text).width;
    if(measured>max) c.font=font(row.size*max/measured);
    c.fillText(row.text,w*row.x/100,h*row.y/100,max);
  }
}
