import type {Artwork,Line} from "./print-artwork";

export type Medal = {x:number;y:number;size:number;color:string;label:string};
export const defaultMedal:Medal={x:50,y:81,size:13,color:"#b41c32",label:"★"};

export function medalPosition(m:Medal) {
  const half=m.size/2;
  const x=Math.min(100-half*.72,Math.max(half*.72,m.x));
  const y=Math.min(100-half*1.7,Math.max(half,m.y));
  return {...m,x,y};
}

export function courseTemplates(si:boolean):Artwork[] {
  const styles=[
    ["Midnight gold","කළු සහ රන්","#19191e","#d09935"],
    ["Academy navy","නාවික නිල්","#16294d","#bc8526"],
    ["Ruby arc","රතු රන්","#8e142c","#c0892d"],
    ["Ocean wave","නිල් රැළි","#114f79","#219bc3"],
    ["Merlot","බර්ගන්ඩි","#590a20","#c99849"],
    ["Emerald","මරකත","#10534c","#bf983f"]
  ];
  return styles.map(([name,local,ink,accent],i)=>{
    const side=i===1||i===2||i===5;
    const x=side?59:50;
    const title=si?"පාඨමාලා සහතිකය":"Certificate of Completion";
    const lines:Line[]=[];
    function add(text:string,y:number,size:number,width:number,color=ink,font="Arial",bold=false,cx=x){
      lines.push({slot:lines.length,text,initial:text,x:cx,y,size,width,color,font,bold});
    }
    add(si?"නිල්මිණි අධ්‍යාපන ආයතනය":"WILLOW ONLINE ACADEMY",i===0?17:15,26,58,i===0?"#ffe297":ink,"Arial",true);
    add(title,i===0?10:26,i===0?69:74,side?68:78,i===0?"#ffffff":ink,"Georgia",true);
    add(si?"මෙම සහතිකය පිරිනමනු ලබන්නේ":"This certificate is presented to",37,29,55);
    add(si?"අමායා පෙරේරා":"Amaya Perera",47,78,65,ink,si?"Noto Sans Sinhala":"Segoe Script");
    add(si?"පහත මාර්ගගත පාඨමාලාව සාර්ථකව නිම කිරීම සඳහාය":"for successfully completing the online course",57,29,66);
    add(si?"දිනය":"Date",85,25,21,ink,"Arial",true,x-20);
    add(si?"උපදේශක":"Instructor",85,25,21,ink,"Arial",true,x+20);
    add(si?"ඩිජිටල් අලෙවිකරණය":"Digital Marketing Essentials",64,43,65,ink,"Georgia",true);
    add(si?"පැය 24  •  සහතික අංකය 0001":"24 hours  •  Certificate ID 0001",70,24,62);
    return {kind:"certificate",frame:50+i,styleName:si?local:name,title,ink,accent,paper:"#ffffff",lines,
      border:3,badge:"",badgeSize:9,badgeX:i===0?9:x,badgeY:i===0?9:7,
      medal:{...defaultMedal,x:side?11:50,y:side?48:82}};
  });
}

function gold(c:CanvasRenderingContext2D,x:number,w:number,color:string) {
  const g=c.createLinearGradient(x,0,x+w,0);
  [color,"#ffdd81","#fff6bc",color,"#ffe088",color].forEach((value,i)=>g.addColorStop(i/5,value));
  return g;
}
export function drawCourse(c:CanvasRenderingContext2D,a:Artwork) {
  const i=a.frame-50;
  const trim=gold(c,0,1400,a.accent);
  c.save();
  function shape(d:string,fill:string|CanvasGradient) {
    c.fillStyle=fill;c.fill(new Path2D(d));
  }
  if(a.border){
    c.lineWidth=a.border;c.strokeStyle=trim;c.strokeRect(36,36,1328,918);
  }
  if(i===0){
    for(let n=0;n<36;n++){
      c.beginPath();c.moveTo(0,95+n*20);c.bezierCurveTo(350,365+n*20,930,420+n*14,1400,110+n*10);
      c.strokeStyle="#87662a13";c.lineWidth=1;c.stroke();
    }
    shape("M0 0H1400V100Q700 480 0 100Z",trim);
    shape("M0 0H1400V78Q700 445 0 78Z",a.ink);
    for(let n=0;n<2;n++){
      shape("M0 690Q210 920 430 990H0Z",trim);
      shape("M0 738Q160 905 340 990H0Z",a.ink);
      c.translate(1400,0);c.scale(-1,1);
    }
  } else if(i===1){
    shape("M0 0H370L155 490L370 990H0Z",trim);
    shape("M0 0H340L122 490L340 990H0Z",a.ink);
    shape("M0 0L240 495L0 990Z","#ffffff16");
  } else if(i===2){
    shape("M0 0H420Q-15 495 420 990H0Z",trim);
    shape("M0 0H360Q0 495 360 990H0Z",a.ink);
    shape("M0 0H230Q-60 495 230 990H0Z","#ffffff13");
  } else if(i===3){
    for(let n=0;n<2;n++){
      shape("M0 0H1400V135C1000 -140 420 245 0 105Z",a.accent);
      shape("M0 0H1400V106C1000 -140 420 205 0 75Z",a.ink);
      c.translate(1400,990);c.rotate(Math.PI);
    }
  } else if(i===4){
    for(let n=0;n<2;n++){
      shape("M0 0H365L0 560Z",trim);
      shape("M0 0H340L0 530Z",a.ink);
      shape("M0 244L178 340L173 348L0 256Z",trim);
      c.translate(1400,990);c.rotate(Math.PI);
    }
  } else {
    shape("M0 0H360L90 460L365 990H0Z",a.accent);
    shape("M0 0H310L65 460L333 990H0Z",a.ink);
    shape("M0 130L291 696L120 990H0Z","#09372e");
    shape("M0 0H310L0 565Z","#227964");
  }
  c.fillStyle=a.ink;
  const mid=[1,2,5].includes(i)?826:700;
  c.fillRect(mid-315,521,630,1.5);
  for(const offset of [-280,280])c.fillRect(mid+offset-100,800,200,2);
  c.restore();
}

export function drawMedal(c:CanvasRenderingContext2D,medal:Medal){
  const m=medalPosition(medal);
  c.save();c.translate(14*m.x,9.9*m.y);c.scale(m.size*.0495,m.size*.0495);
  const trim=gold(c,-100,200,"#ab6716");
  for(const direction of [-1,1]){
    c.save();c.scale(direction,1);
    c.fillStyle=m.color;c.strokeStyle=trim;c.lineWidth=4;
    const ribbon=new Path2D("M6 65L62 47L99 151L62 139L40 165Z");
    c.fill(ribbon);c.stroke(ribbon);c.restore();
  }
  c.beginPath();
  for(let j=0;j<56;j++){
    const theta=j*Math.PI/28,r=j%2?92:100;
    c.lineTo(Math.cos(theta)*r,Math.sin(theta)*r);
  }
  c.closePath();c.fillStyle=m.color;c.fill();
  c.strokeStyle=trim;c.lineWidth=3;c.stroke();
  c.beginPath();c.arc(0,0,82,0,Math.PI*2);c.fillStyle=trim;c.fill();
  c.beginPath();c.arc(0,0,71,0,Math.PI*2);c.strokeStyle="#92550e";c.lineWidth=2;c.stroke();
  c.fillStyle="#62340a";c.textBaseline="middle";c.textAlign="center";
  if(m.label==="★"){
    c.beginPath();
    for(let j=0;j<10;j++){
      const angle=j*Math.PI/5-Math.PI/2,r=j%2?22:49;
      c.lineTo(r*Math.cos(angle),r*Math.sin(angle));
    }
    c.closePath();c.fill();c.restore();return;
  }
  c.font='bold 75px Georgia, "Noto Sans Sinhala", sans-serif';
  const width=c.measureText(m.label).width;
  c.font='bold '+Math.min(75,75*122/Math.max(width,1))+'px Georgia, "Noto Sans Sinhala", sans-serif';
  c.fillText(m.label,0,0);c.restore();
}
