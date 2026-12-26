import type {Artwork,Line} from "./print-artwork";
import {defaultMedal} from "./course-certificates";

export const schoolCertificateStart = 80;

const schoolEmblem = "/sri-lanka-emblem.svg";

function row(text:string,slot:number,x:number,y:number,size:number,width:number,color:string,font="Arial",bold=false):Line {
  return {text,initial:text,slot,x,y,size,width,color,font,bold};
}

const presets = [
  ["Black & Gold School","කළු සහ රන් පාසල්", "#171719", "#bf8a2d", "#fffdf8", "#b41c32", "විශිෂ්ට සේවා සහතිකය", "Certificate of Excellence"],
  ["Merit Red Seal","රතු මුද්‍රා සහතිකය", "#4e1117", "#c58b2e", "#fffefa", "#d7192b", "කුසලතා සහතිකය", "Certificate of Merit"],
  ["School Ruby","පාසල් රතු රන්", "#70101d", "#d4a137", "#fffdf9", "#ed1c2e", "ජයග්‍රහණ සහතිකය", "Achievement Certificate"],
  ["Blue Heritage","නිල් උරුම සහතිකය", "#173f78", "#4e93c8", "#fffefa", "#c52231", "ගෞරව සහතිකය", "Certificate of Honour"]
] as const;

export function schoolCertificateTemplates(si:boolean):Artwork[] {
  return presets.map(([name,local,ink,accent,paper,seal,siTitle,enTitle],index)=>{
    const title=si?siTitle:enTitle;
    const school=si?"ශ්‍රී ලංකා පාසල":"SCHOOL / INSTITUTE";
    const intro=si?"මෙම සහතිකය පිරිනමනු ලබන්නේ":"This certificate is proudly presented to";
    const details=si?"කැපවීම, උත්සාහය සහ විශිෂ්ට දක්ෂතා අගය කරමින්":"In recognition of dedication, effort and outstanding achievement";
    const lines=[
      row(school,0,50,13,27,72,accent,"Arial",true),
      row(title,1,50,25,75,80,ink,"Georgia",true),
      row(intro,2,50,38,27,72,ink,"Arial",false),
      row(si?"ශිෂ්‍යයාගේ නම":"Student Name",3,50,50,64,76,ink,si?"Noto Sans Sinhala":"Georgia",true),
      row(details,4,50,61,27,80,ink,"Arial",false),
      row(si?"දිනය":"Date",5,29,84,23,23,ink,"Arial",true),
      row(si?"අත්සන":"Signature",6,71,84,23,23,ink,"Arial",true)
    ];
    return {
      kind:"certificate", title, styleName:si?local:name, paper, ink, accent,
      frame:schoolCertificateStart+index, border:4, badge:schoolEmblem,
      badgeSize:6, badgeX:50, badgeY:8, lines,
      medal:{...defaultMedal,color:seal,x:50,y:index===3?80:82,size:index===1?14:13}
    } satisfies Artwork;
  });
}

function gold(c:CanvasRenderingContext2D,accent:string) {
  const gradient=c.createLinearGradient(0,0,1400,0);
  [accent,"#fff0a5",accent,"#ffe27d",accent].forEach((value,index)=>gradient.addColorStop(index/4,value));
  return gradient;
}

function fill(c:CanvasRenderingContext2D,path:string,color:string|CanvasGradient) {
  c.fillStyle=color;c.fill(new Path2D(path));
}

function stroke(c:CanvasRenderingContext2D,path:string,color:string|CanvasGradient,width=2) {
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));
}

function hexagon(c:CanvasRenderingContext2D,x:number,y:number,size:number,color:string) {
  c.beginPath();
  for(let i=0;i<6;i++){
    const angle=Math.PI/6+i*Math.PI/3;
    const px=x+size*Math.cos(angle),py=y+size*Math.sin(angle);
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.strokeStyle=color;c.lineWidth=1;c.stroke();
}

function repeatCorners(c:CanvasRenderingContext2D,draw:()=>void) {
  for(const [x,y,sx,sy] of [[0,0,1,1],[1400,0,-1,1],[0,990,1,-1],[1400,990,-1,-1]] as const){
    c.save();c.translate(x,y);c.scale(sx,sy);draw();c.restore();
  }
}

export function drawSchoolCertificate(c:CanvasRenderingContext2D,art:Artwork) {
  const index=art.frame-schoolCertificateStart;
  const trim=gold(c,art.accent);
  c.save();

  if(index===0){
    c.strokeStyle=art.ink;c.lineWidth=8;c.strokeRect(24,24,1352,942);
    c.strokeStyle=trim;c.lineWidth=4;c.strokeRect(40,40,1320,910);
    fill(c,"M0 0H1400V120Q700 352 0 120Z",trim);
    fill(c,"M0 0H1400V82Q700 302 0 82Z",art.ink);
    stroke(c,"M0 115Q700 360 1400 115",trim,5);
    fill(c,"M0 990H1400V865Q700 640 0 865Z",trim);
    fill(c,"M0 990H1400V913Q700 720 0 913Z",art.ink);
    stroke(c,"M0 858Q700 625 1400 858",trim,5);
  } else if(index===1){
    c.strokeStyle=art.accent;c.lineWidth=7;c.strokeRect(25,25,1350,940);
    c.strokeStyle=art.ink;c.lineWidth=2;c.strokeRect(43,43,1314,904);
    for(let y=70;y<920;y+=43)for(let x=30+(Math.round(y/43)%2)*24;x<1390;x+=48)hexagon(c,x,y,25,art.accent+"26");
    fill(c,"M0 0H1400V72Q700 194 0 72Z",trim);
    fill(c,"M0 0H1400V45Q700 150 0 45Z",art.ink);
    stroke(c,"M190 160H1210",art.accent,3);
    stroke(c,"M190 176H1210",art.ink,1);
  } else if(index===2){
    c.strokeStyle=art.ink;c.lineWidth=7;c.strokeRect(25,25,1350,940);
    c.strokeStyle=trim;c.lineWidth=4;c.strokeRect(42,42,1316,906);
    fill(c,"M0 0H1400V150Q1070 260 770 115Q370 -20 0 150Z",trim);
    fill(c,"M0 0H1400V106Q1060 207 766 85Q370 -12 0 106Z",art.ink);
    fill(c,"M0 990H1400V850Q1050 740 735 882Q350 1036 0 850Z",trim);
    fill(c,"M0 990H1400V900Q1050 802 735 929Q350 1060 0 900Z",art.ink);
    stroke(c,"M105 190Q700 300 1295 190",art.accent,3);
    stroke(c,"M105 802Q700 690 1295 802",art.accent,3);
  } else {
    c.strokeStyle=art.ink;c.lineWidth=8;c.strokeRect(22,22,1356,946);
    c.strokeStyle=art.accent;c.lineWidth=3;c.strokeRect(42,42,1316,906);
    c.strokeStyle=art.accent;c.lineWidth=2;c.strokeRect(60,60,1280,870);
    repeatCorners(c,()=>{
      stroke(c,"M50 190V50H190",art.accent,3);
      stroke(c,"M72 145V72H145",art.ink,2);
      c.beginPath();c.arc(112,112,18,0,Math.PI*2);c.strokeStyle=art.accent;c.lineWidth=2;c.stroke();
      for(let i=0;i<5;i++){
        c.beginPath();c.ellipse(112,112,70-i*11,12+i*2,i*Math.PI/5,0,Math.PI*2);
        c.strokeStyle=art.accent+"88";c.lineWidth=1;c.stroke();
      }
    });
    for(const y of [82,908])stroke(c,"M300 "+y+"H1100",art.accent,2);
  }
  c.restore();
}
