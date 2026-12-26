import {englishStart} from "./award-certificates";
import type { Artwork } from "./print-artwork";
import {schoolCertificateStart} from "./school-certificates";

const motifs = [
  ["Fine lines","සිහින් රේඛා"],["Editorial","සරල තීරු"],
  ["Laurel","පත්‍ර මාලා"],["Art Deco","ජ්‍යාමිතික"],
  ["Cascade","රැළි"],["Prism","ප්‍රිස්ම"],["Orbit","කව"],
  ["Lotus","නෙළුම්"],["Royal lace","රාජකීය රේන්ද"],["Jubilee","ජය සැමරුම්"],["Botanical","මල් වැල්"]
];
const palettes = [
  ["Ocean","සාගර","#123755","#156885","#f6fbff"],
  ["Garnet","රතු මැණික්","#621638","#a44a40","#fff8f3"],
  ["Jade","ජේඩ්","#104843","#32745a","#f5fcf8"],
  ["Gold","රන්","#262147","#976322","#fffaf0"]
];
export function certificateGroup(frame:number) {
  if(frame>=schoolCertificateStart)return "School Certificates";
  if(frame>=englishStart)return "English";
  if(frame>=56)return "Signature";
  if(frame>=50)return "Online Courses";
  return frame<6 ? "Classic" : frame<14 ? "Simple" : frame<22 ? "Classic" : frame<34 ? "Modern" : "Advanced";
}

export function extendCertificates(originals:Artwork[],si:boolean) {
  const more=motifs.flatMap((names,m)=>palettes.map((palette,p)=>{
    const frame=6+m*4+p;
    const base=originals[(m+p)%originals.length];
    const [,,ink,accent,paper]=palette;
    const font=["Arial","Georgia","Verdana","Times New Roman"][p];
    const heights=[
      [20,32,44,54,66,86,86],[19,33,45,56,68,86,86],
      [20,31,42,53,65,86,86],[21,34,45,55,67,86,86]
    ][p];
    const lines=base.lines.map((row,i)=>({...row,y:heights[i],
      width:i===1?78:Math.min(row.width,74),
      color:i===0 || i===3 ? accent:ink,
      font:i===1 || i===3 ? font:row.font,
      size:i===1 ? [70,80,68,86][p]:i===3 ? [76,68,72,80][p]:row.size}));
    return {...base,frame,ink,accent,paper,lines,border:[3,5,4,7][p],
      styleName:names[si?1:0]+" · "+palette[si?1:0]};
  }));
  return [...originals,...more];
}

export function drawCertificateFrame(c:CanvasRenderingContext2D,art:Artwork) {
  const {ink,accent,frame,border}=art;
  const motif=Math.floor((frame-6)/4),variant=(frame-6)%4;
  const w=1400,h=990;
  function path(points:number[],color:string,width=2,fill=false) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(fill){c.fillStyle=color;c.fill();}
    else {c.lineWidth=width;c.strokeStyle=color;c.stroke();}
  }
  function petal(x:number,y:number,rx:number,ry:number,angle:number,color:string,fill=true) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
    if(fill){c.fillStyle=color;c.fill();}
    else {c.strokeStyle=color;c.lineWidth=2;c.stroke();}
  }
  c.save();
  if(border) {
    c.strokeStyle=ink;c.lineWidth=border;
    c.strokeRect(28,28,w-56,h-56);
    if(variant===1 || variant===3) {
      c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(42,42,w-84,h-84);
    }
  }
  for(const x of [0,w])for(const y of [0,h]){
    c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1);
    switch(motif){
      case 0:
        path([58,140,58,58,215,58],accent,3);
        break;
      case 1:
        path([0,0,320,0,320,18,0,18],accent,1,true);
        path([58,58,58,200],ink,12);
        break;
      case 2:
      case 10:
        for(let i=0;i<11;i++){
          const a=i*Math.PI/20;
          const px=240-165*Math.cos(a),py=240-165*Math.sin(a);
          petal(px,py,19,6,a+.68,accent);
          petal(px-24*Math.cos(a),py-24*Math.sin(a),16,5,a-.63,ink);
          if(motif===10 && i%3===0){
            for(let j=0;j<5;j++)petal(px,py,4,16,j*Math.PI/5,accent,false);
            petal(px,py,5,5,0,ink);
          }
        }
        break;
      case 3:
        for(let i=0;i<4;i++){
          const d=48+i*12;
          path([d,220,d,142,142,d,240,d],i%2?ink:accent,3);
        }
        path([62,43,81,62,62,81,43,62],accent,1,true);
        break;
      case 4:
        for(const [offset,color] of [[0,accent],[19,ink]] as const){
          c.beginPath();c.moveTo(0,330-offset);
          c.bezierCurveTo(155,35,55,160,465-offset*6,0);c.lineTo(0,0);
          c.fillStyle=color;c.fill();
        }
        break;
      case 5:
        path([0,0,285,0,0,173],ink,1,true);
        path([0,185,122,111,0,300],accent,1,true);
        path([146,99,309,0,355,0],accent,1,true);
        break;
      case 6:
        for(let i=0;i<6;i++)petal(0,0,84+i*18,84+i*18,0,i%2?ink:accent,false);
        petal(141,141,16,16,0,ink);petal(175,87,8,8,0,accent);
        break;
      case 7:
        for(let i=0;i<9;i++){
          const a=i*Math.PI/16;
          petal(51+64*Math.cos(a),51+64*Math.sin(a),70,15,a,i%2?accent:ink,false);
        }
        petal(54,54,18,18,0,accent);
        break;
      case 8:
        for(let i=0;i<20;i++)petal(110,110,74,31,i*Math.PI/20,i%2?accent:ink,false);
        for(let i=0;i<17;i++)petal(210+i*29,62,20,9,0,accent,false);
        break;
      case 9:
        path([0,0,260,0,0,260],ink,1,true);
        for(let i=0;i<9;i++){
          const a=i*Math.PI/16;
          path([90*Math.cos(a),90*Math.sin(a),215*Math.cos(a),215*Math.sin(a)],accent,4);
          petal(222*Math.cos(a),222*Math.sin(a),5,5,0,accent);
        }
        break;
    }
    c.restore();
  }
  for(const x of [364,1036])path([x-145,802,x+145,802],accent);
  if(variant===1)path([490,388,910,388],accent);
  if(variant===2)path([450,591,950,591],accent,3);
  if(variant===3)for(const y of [75,915])path([365,y,1035,y],accent,3);
  if(motif>=7 && art.medal===undefined){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      petal(700+52*Math.cos(a),809+52*Math.sin(a),11,5,a,accent);
    }
    petal(700,809,43,43,0,ink,false);
    for(let i=0;i<6;i++)petal(700,809,30,7,i*Math.PI/6,accent,false);
  }
  c.restore();
}
