import type {Artwork} from "./print-artwork";
import {defaultMedal} from "./course-certificates";

// Gallery name, Sinhala name, ink, trim, paper, title preset, seal centre and ribbon.
const styles = [
  ["Onyx gala","කළු රන්","#19191d","#b67818","#fffefd",0,50,82,"#202027"],
  ["Navy pennant","නිල් ධජය","#163961","#b78329","#ffffff",2,12,21,"#193557"],
  ["Scarlet silk","රතු සේද","#90182b","#ba8936","#fffdf8",1,12,52,"#971329"],
  ["Azure tide","නිල් රළ","#123977","#438ac7","#ffffff",3,50,79,"#17599f"],
  ["Bordeaux","රතු පටිය","#610f24","#b58a36","#fffaf5",0,86,16,"#ba1024"],
  ["Varsity","විදුහල් අභිමානය","#172f54","#dfa413","#ffffff",4,50,81,"#e4a80d"],
  ["Golden filigree","රන් මල් වැල්","#493626","#a47427","#fffaf0",5,50,81,"#a87a21"],
  ["Emerald fold","හරිත රටා","#105446","#ac7e2d","#fffef8",3,13,26,"#136355"],
  ["Sapphire arch","නිල් ආරුක්කු","#172f60","#bd8429","#fffefa",0,50,82,"#183773"],
  ["Rose laurel","රෝස පත්‍ර","#802940","#c28852","#fffaf9",2,50,82,"#ae2237"],
  ["Deco diamonds","රන් දියමන්ති","#202023","#b68325","#ffffff",1,50,82,"#252327"],
  ["Royal scroll","රාජකීය රටා","#362345","#986732","#fffbf2",5,50,81,"#64294a"]
] as const;

export const collectionStart=56;
export function awardTemplates(originals:Artwork[],si:boolean):Artwork[] {
  return styles.map(([name,local,ink,accent,paper,title,x,y,color],index)=>{
    const original=originals[title];
    const mid=index===2||index===7?59:index===1?54:50;
    const dark=index===0;
    const positions=dark?[18,10,40,52,65,84,84]:[17,28,40,52,65,84,84];
    const lines=original.lines.map((row,i)=>({
      ...row,initial:row.text,x:mid+(i===5?-19:i===6?19:0),y:positions[i],
      width:i>4?21:i===1?(dark?53:index===4?56:mid===50?72:62):i===2?34:mid===50?69:60,
      font:i===3&&!si?"Segoe Script":i===1?"Georgia":"Arial",
      bold:i===1||i===0||i>4||i===2,
      size:[26,dark?62:76,26,80,31,24,24][i],
      color:dark&&i<=2?(i===0?"#ffe499":"#ffffff"):i===3&&[1,6,8].includes(index)?"#916422":ink
    }));
    return {...original,frame:collectionStart+index,styleName:si?local:name,ink,accent,paper,lines,
      badgeX:dark?10:mid,badgeY:dark?9:8,badgeSize:8,border:3,
      medal:{...defaultMedal,x,y,color,size:index===1?14:12}};
  });
}

export const englishStart=collectionStart+styles.length;

const englishAwards = [
  ["Excellence in Service","Certificate of Excellence","for outstanding service and dedication to our community","Director","#172436","#c69239"],
  ["Leadership","Leadership Award","for guiding the student council with integrity and initiative","Principal","#193f36","#b99042"],
  ["Workshop","Certificate of Participation","for taking part in the Creative Writing Workshop","Coordinator","#5c2355","#bb8641"],
  ["Digital Skills","Certificate of Completion","for completing the online Digital Skills programme","Instructor","#143f62","#299d99"],
  ["Employee Recognition","Employee of the Month","in recognition of exceptional teamwork and customer care","Manager","#702334","#c9994d"],
  ["Athletics","Sports Achievement Award","for outstanding performance at the Annual Athletics Meet","Coach","#193556","#d49a2c"],
  ["Academic Merit","Certificate of Merit","for achieving excellent results throughout the academic year","Principal","#49371e","#97722d"],
  ["Internship","Internship Certificate","for successfully completing the internship in graphic design","Supervisor","#144451","#c49541"],
  ["Graduation","Certificate of Graduation","for completing the Foundation Programme in Business","Director","#292659","#be8a31"],
  ["Volunteering","Certificate of Appreciation","for volunteering with the Community Reading Project","Coordinator","#72374c","#ad7443"],
  ["Innovation","Innovation Award","for presenting an original solution at the Science Exhibition","Head of Department","#163e46","#bd8f49"],
  ["Music","Certificate of Distinction","for a distinguished performance at the Annual Music Festival","Music Director","#442040","#ad8142"]
] as const;

export function englishTemplates(originals:Artwork[]):Artwork[] {
  const layouts=awardTemplates(originals,false);
  return englishAwards.map(([styleName,title,reason,signatory,ink,accent],index)=>{
    const layout=layouts[index];
    const copy=["WILLOW ACADEMY",title,"Proudly presented to",
      "Amaya Perera",reason,"Date",signatory];
    const lines=layout.lines.map((row,i)=>({
      ...row,text:copy[i],initial:copy[i],color:row.color===layout.ink?ink:row.color,
      font:i===1?"Times New Roman":row.font,
      size:i===4?29:row.size
    }));
    return {...layout,ink,accent,title,styleName,lines,frame:englishStart+index};
  });
}

export function drawAward(c:CanvasRenderingContext2D,a:Artwork){
  const id=a.frame-(a.frame>=englishStart?englishStart:collectionStart);
  const {ink,accent}=a;
  const gold=c.createLinearGradient(0,0,1400,260);
  [accent,"#ffdf87",accent,"#fff0af",accent,"#ffe998",accent].forEach((s,i)=>gold.addColorStop(i/6,s));
  type Paint=string|CanvasGradient;
  function fill(d:string,color:Paint){
    c.fillStyle=color;c.fill(new Path2D(d));
  }
  function stroke(d:string,color:Paint,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
  }
  function repeat(fn:()=>void,mode:"diagonal"|"mirror"|"corners"="diagonal"){
    for(let i=0;i<(mode==="corners"?4:2);i++){
      c.save();
      if(i%2){c.translate(1400,0);c.scale(-1,1);}
      if(i>=2 || (mode==="diagonal"&&i===1)){c.translate(0,990);c.scale(1,-1);}
      fn();c.restore();
    }
  }
  function scroll(){
    stroke("M60 240 Q60 60 240 60 M72 160 C88 58 161 117 112 128 C86 133 93 84 164 75",accent,3);
    for(let j=0;j<7;j++){
      c.save();c.translate(70+j*21,70);c.rotate(-.6);
      c.fillStyle=accent;c.beginPath();c.ellipse(0,0,4,11,0,0,Math.PI*2);c.fill();c.restore();
    }
  }
  c.save();
  if(a.border){
    c.lineWidth=a.border;c.strokeStyle=gold;c.strokeRect(36,36,1328,918);
  }
  if(id===0){
    for(let i=0;i<36;i++)stroke("M0 "+(130+19*i)+" Q720 "+(590+15*i)+" 1400 "+(130+9*i),"#886c4017",1);
    fill("M0 0H1400V104 Q700 530 0 104Z",gold);
    fill("M0 0H1400V72 Q700 470 0 72Z",ink);
    stroke("M0 34 Q700 451 1400 34",gold,6);
    stroke("M0 134 Q700 567 1400 134",gold,4);
    fill("M432 373H968L943 396L968 419H432L457 396Z",ink);
    repeat(()=>{
      fill("M0 685 Q165 903 385 990H0Z",gold);
      fill("M0 733 Q146 926 312 990H0Z",ink);
      stroke("M0 795 Q106 922 245 990",gold,5);
      stroke("M0 590 C185 715 238 947 451 990",gold,5);
    },"mirror");
  } else if(id===1){
    fill("M76 0H260V307L168 400L76 307Z",ink);
    fill("M663 990 Q1260 948 1400 379V990Z",ink);
    fill("M737 990 Q1244 943 1400 537 Q1210 888 737 990Z",gold);
    c.save();c.translate(1400,0);c.scale(-1,1);scroll();c.restore();
    c.save();c.translate(0,990);c.scale(1,-1);scroll();c.restore();
  } else if(id===2){
    fill("M0 0H445 C212 290 135 671 480 990H0Z",gold);
    fill("M0 0H387 C180 279 113 690 355 990H0Z",ink);
    fill("M0 0H302 Q-41 460 216 990H0Z","#ffffff13");
    for(let i=0;i<3;i++)stroke("M60 "+(87+i*13)+" H225","#ffda91",3);
  } else if(id===3){
    for(let i=0;i<38;i++)stroke("M0 "+(102+4*i)+" C270 -98 392 "+(480-i*7)+" 740 82 S1200 208 1400 "+(110+i*5),accent+"33",1.5);
    fill("M0 772 C346 660 387 1105 866 895 Q1134 767 1400 899V990H0Z",accent);
    fill("M0 821 C328 686 460 1123 870 922 Q1116 811 1400 917V990H0Z",ink);
  } else if(id===4){
    repeat(()=>{
      fill("M0 0H385L0 627Z",gold);
      fill("M0 0H361L0 576Z",ink);
      stroke("M22 0V260L177 340L372 0",gold,8);
      fill("M0 629L94 480L156 516L0 780Z","#73142d0d");
    });
  } else if(id===5){
    repeat(()=>{
      fill("M0 0H625L712 67H0Z",ink);
      fill("M1400 0V325L1030 0Z",gold);
      fill("M1400 0V207L1160 0Z",ink);
      for(let j=0;j<18;j++)stroke("M0 "+(90+j*6)+"Q145 "+(330-j*8)+" 263 67",ink+"20",1);
    });
  } else if(id===6){
    repeat(()=>{
      scroll();
      for(let j=0;j<2;j++){
        c.save();if(j)c.transform(0,1,1,0,0,0);
        for(let k=0;k<(j?6:10);k++){
          c.save();c.translate(230+k*45,60);
          stroke("M-23 0Q0 -22 23 0Q0 23 -23 0M0 -9V9",accent,1.7);
          c.restore();
        }
        c.restore();
      }
    },"corners");
  } else if(id===7){
    fill("M0 0H416L185 411L413 990H0Z",gold);
    fill("M0 0H380L134 413L375 990H0Z",ink);
    fill("M0 112L311 693L122 990H0Z","#00000029");
    fill("M0 0H380L0 626Z","#ffffff1d");
  } else if(id===8){
    fill("M0 0H1400V104 Q700 -31 0 104Z",gold);
    fill("M0 0H1400V80 Q700 -32 0 80Z",ink);
    repeat(()=>{
      fill("M0 677C219 584 317 954 544 990H0Z",ink);
      fill("M0 757C231 643 313 987 514 990C245 962 180 720 0 850Z",gold);
      stroke("M0 935 Q133 813 339 990",gold,8);
    },"mirror");
  } else if(id===9){
    repeat(()=>{
      fill("M0 0H389Q113 38 0 338Z",ink);
      stroke("M0 373 Q97 74 404 0",gold,11);
      for(let i=0;i<14;i++){
        c.save();c.translate(277-202*Math.cos(i*.12),277-202*Math.sin(i*.12));
        c.rotate(i*.12);fill("M0 0 Q35 -28 48 5Q26 11 0 0",gold);c.restore();
      }
    },"corners");
  } else if(id===10){
    repeat(()=>{
      fill("M0 0H180L0 180Z",ink);
      for(let j=0;j<3;j++){
        c.save();c.translate(52+j*77,208-j*77);c.rotate(Math.PI/4);
        c.strokeStyle=gold;c.lineWidth=8;c.strokeRect(-49,-49,98,98);c.restore();
      }
    },"corners");
  } else {
    repeat(()=>{
      scroll();stroke("M67 298V210 Q182 182 210 67H409",ink,2);
      for(let i=0;i<12;i++){
        c.save();c.translate(112,112);c.rotate(i*Math.PI/6);
        stroke("M0 0 Q-23 38 0 62 Q23 38 0 0",accent,1.5);c.restore();
      }
    },"corners");
  }
  const center=14*(a.lines.find(row=>row.slot===3)?.x ?? 50);
  const mid=id===2||id===7?826:id===1?756:700;
  stroke("M"+(center-312)+" 577h624",accent,1.6);
  for(const x of [mid-266,mid+266])stroke("M"+(x-98)+" 790h196",ink,2);
  c.restore();
}
