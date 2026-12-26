"use client";

import {defaultMedal,medalPosition,type Medal} from "@/lib/course-certificates";
import {certificateGroup} from "@/lib/certificate-frames";
import {useMemo, useEffect, useRef, useState} from "react";
import {artworkTemplates, artworkDimensions, openArtwork, plateDefaults, platePrintSize, drawArtwork, emblem, logoBounds, switchArtwork, withLogo, type Artwork, type Format, type Line} from "@/lib/print-artwork";
import {printCurrentPage, saveCurrentPagePdf} from "@/lib/print-page";

async function loadLogo(src:string) {
  if(!src) return;
  const image=new Image();
  image.src=src;
  await image.decode();
  return image;
}

function Preview({art, small=false, move, moveLogo, moveMedal, failure}:{art:Artwork;moveMedal?:(value:Medal)=>void;small?:boolean;moveLogo?:(x:number,y:number)=>void;move?:(index:number,x:number,y:number)=>void;failure?:()=>void}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const drag=useRef<{index:number;dx:number;dy:number} | null>(null);
  const [image,setImage]=useState<{src:string; logo?:HTMLImageElement}>();
  useEffect(()=>{
    let active=true;
    loadLogo(art.badge).then(logo=>{if(active)setImage({src:art.badge,logo});})
      .catch(()=>{if(active)failure?.();});
    return ()=>{active=false;};
  },[art.badge,failure]);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas) return;
    const paint=()=>drawArtwork(canvas,art,image?.src===art.badge?image.logo:undefined,
      Math.min(small ? 0.25 : 1,1900/Math.max(...artworkDimensions(art))));
    paint();
    let live=true;
    document.fonts.ready.then(()=>{if(live)paint();});
    return ()=>{live=false;};
  },[art,image,small]);
  function point(event:React.PointerEvent<HTMLCanvasElement>) {
    const rect=event.currentTarget.getBoundingClientRect();
    return [(event.clientX-rect.left)*100/rect.width,(event.clientY-rect.top)*100/rect.height];
  }
  return <canvas ref={ref} aria-label={art.title} style={{width:"100%",height:"auto",display:"block",touchAction:small?"auto":"none",cursor:small?"pointer":"move"}}
    onPointerDown={e=>{
      if(!move)return;
      const [x,y]=point(e);
      if(moveMedal && art.medal) {
        const m=medalPosition(art.medal);
        if(Math.abs(x-m.x)<=m.size*.36 && y>=m.y-m.size/2 && y<=m.y+m.size*.85){
          drag.current={index:-2,dx:x-m.x,dy:y-m.y};
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
      if(moveLogo && image?.logo && art.badge===image.src) {
        const box=logoBounds(art,image.logo);
        if(Math.abs(x-box.x)<=box.width/2 && Math.abs(y-box.y)<=box.height/2) {
          drag.current={index:-1,dx:x-box.x,dy:y-box.y};
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
      const index=art.lines.findIndex(row=>Math.abs(x-row.x)<=row.width/2 && Math.abs(y-row.y)<Math.max(3,row.size*55/artworkDimensions(art)[1]));
      if(index<0)return;
      const row=art.lines[index];
      drag.current={index,dx:x-row.x,dy:y-row.y};
      e.currentTarget.setPointerCapture(e.pointerId);
      move(index,row.x,row.y);
    }}
    onPointerMove={e=>{
      if(!drag.current || !move)return;
      const [x,y]=point(e);
      const {index,dx,dy}=drag.current;
      const limit=(n:number)=>Math.round(Math.min(100,Math.max(0,n)));
      if(index===-2 && art.medal){
        moveMedal?.(medalPosition({...art.medal,x:limit(x-dx),y:limit(y-dy)}));
      } else if(index===-1 && image?.logo) {
        const box=logoBounds({...art,badgeX:x-dx,badgeY:y-dy},image.logo);
        moveLogo?.(Math.round(box.x),Math.round(box.y));
      } else move(index,limit(x-dx),limit(y-dy));
    }} onLostPointerCapture={()=>{drag.current=null;}}/>;
}

function Measure({label,value,min,max,change}:{label:string;value:number;min:number;max:number;change:(value:number)=>void}){
  return <label className="field-label block">{label}
    <input className="text-input mt-1" type="number" key={value} defaultValue={value} min={min} max={max} step="0.1"
      onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur();}}
      onBlur={e=>{
        const n=e.target.valueAsNumber;
        const next=Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n*10)/10)):value;
        e.target.value=String(next);
        if(next!==value)change(next);
      }}/>
    <input className="block w-full" type="range" min={min} max={max} step="0.1" value={value} onChange={e=>change(+e.target.value)}/>
  </label>;
}

export function PrintArtwork({cert,si}:{cert:boolean;si:boolean}) {
  const t=(en:string,sinhala:string)=>si?sinhala:en;
  const [kind,setKind]=useState<Format>(cert?"certificate":"car");
  const [drafts,setDrafts]=useState<Partial<Record<Format,Artwork>>>({});
  const [selected,select]=useState(0);
  const [busy,setBusy]=useState(false);
  const [message,notify]=useState("");
  const [group,setGroup]=useState("All");
  const templates=useMemo(()=>artworkTemplates(kind,si),[kind,si]);
  const filtered=templates.filter(item=>group==="All" || certificateGroup(item.frame)===group);
  const art=drafts[kind]??templates[0];
  const row=art.lines[selected];
  const size=art.plateSize;
  const printSize=size && platePrintSize(size);
  const defaults=kind==="certificate"?undefined:plateDefaults[kind];
  const parts=kind==="bike"?["WP","ABC","1234"]:["WP","ABC","–","1234"];
  const fieldLabel=(line:Line,index:number)=>!cert && line.slot!==undefined && parts[line.slot]
    ? parts[line.slot] : t("Line","පේළිය")+" "+(index+1);
  const storageKey="paperbloom-artwork-"+kind;
  function patch(value:Partial<Artwork>) {
    setDrafts(prev=>({...prev,[kind]:{...art,...("medal" in value?{medalEdited:true}:{}),...value}}));
    notify("");
  }
  function edit(value:Partial<Line>,index=selected) {
    patch({lines:art.lines.map((l,i)=>i===index?{...l,...value}:l)});
  }
  function updateMedal(value:Partial<Medal>) {
    patch({medal:medalPosition({...defaultMedal,...art.medal,...value})});
  }
  function resetTemplate(){
    const original=templates.find(item=>cert?item.frame===art.frame:item.title===art.title)??templates[0];
    setDrafts(prev=>({...prev,[kind]:original}));
    select(0);
    notify("");
  }
  function choose(template:Artwork) {
    patch(switchArtwork(art,template));
    select(0);
  }
  async function output(mode:"PNG"|"PDF"|"print") {
    const root=document.createElement("div");
    setBusy(true);notify("");
    try {
      await document.fonts.ready;
      const canvas=document.createElement("canvas");
      const factor=size?Math.min(5400,Math.max(size.widthMm,size.heightMm)*12)/Math.max(...artworkDimensions(art)):2.5;
      drawArtwork(canvas,art,await loadLogo(art.badge),factor);
      const data=canvas.toDataURL();
      if(mode==="PNG") {
        const link=document.createElement("a");
        link.download=kind+".png"; link.href=data; link.click();return;
      }
      root.className="coloring-sheet-print-root landscape";
      const page=new Image();page.src=data;await page.decode();
      if(printSize){
        page.style.setProperty("width",printSize.widthMm+"mm","important");
        page.style.setProperty("height",printSize.heightMm+"mm","important");
      }
      root.append(page);document.body.append(root);
      document.documentElement.classList.add("coloring-sheet-print-mode");
      const options={paperSize:"A4",orientation:"landscape"} as const;
      if(mode==="PDF")await saveCurrentPagePdf(kind,options);
      else await printCurrentPage(options);
    } catch(error) {notify(error instanceof Error?error.message:"Export failed");}
    finally {root.remove();document.documentElement.classList.remove("coloring-sheet-print-mode");setBusy(false);}
  }
  function slider(label:string,value:number,max:number,change:(n:number)=>void,min=0) {
    return <label className="field-label block">{label} · {value}<input className="block w-full" type="range" min={min} max={max} value={value} onChange={e=>change(+e.target.value)}/></label>;
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <h1 className="page-title mr-auto">{cert?t("Certificates","සහතික පත්‍ර"):t("Number plates","අංක තහඩු")}</h1>
      {!cert && (["car","bike"] as const).map(k=><button key={k} className={kind===k?"primary-button":"secondary-button"} onClick={()=>{setKind(k);select(0);notify("");}}>{k==="car"?t("Car","මෝටර් රථ"):t("Motorbike","යතුරුපැදි")}</button>)}
      <button className="secondary-button" onClick={()=>{try{localStorage.setItem(storageKey,JSON.stringify(art));notify(t("Draft saved on this device","මෙම උපාංගයේ සුරැකුවා"));}catch{notify(t("Storage full","ඉඩ ප්‍රමාණවත් නැහැ"));}}}>{t("Save draft","සුරකින්න")}</button>
      <button className="secondary-button" onClick={()=>{const data=localStorage.getItem(storageKey);if(data){const saved=openArtwork(JSON.parse(data));setDrafts(prev=>({...prev,[kind]:saved}));select(0);notify("");}else notify(t("No saved draft","සුරැකි නිර්මාණයක් නැහැ"));}}>{t("Open draft","විවෘත කරන්න")}</button>
      {(["PNG","PDF","print"] as const).map(mode=><button key={mode} data-paid-feature disabled={busy} className={mode==="print"?"primary-button":"secondary-button"} onClick={()=>void output(mode)}>{mode==="print"?t("Print A4","A4 මුද්‍රණය"):mode}</button>)}
    </div>
    {message && <div role="status" className="soft-card p-3">{message}</div>}
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-4 xl:sticky xl:top-24">
        <section className="soft-card space-y-3 p-4">
          {cert && <div className="flex flex-wrap items-center gap-2">
            {["All","English","Signature","Online Courses","School Certificates","Simple","Classic","Modern","Advanced"].map((name,i)=><button key={name}
              className={group===name?"primary-button":"small-action"} aria-pressed={group===name} onClick={()=>setGroup(name)}>
              {si?["සියල්ල","English","විශේෂ සම්මාන","මාර්ගගත පාඨමාලා","පාසල් සහතික","සරල","සාම්ප්‍රදායික","නවීන","විශේෂ සැරසිලි"][i]:name}
              {" · "}{name==="All"?templates.length:templates.filter(item=>certificateGroup(item.frame)===name).length}
            </button>)}
          </div>}
          <div key={group} className={cert?"grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pb-2 sm:grid-cols-3 lg:grid-cols-4":"flex gap-3 overflow-x-auto pb-2"}>{filtered.map(item=><button key={item.styleName??item.title} aria-pressed={cert?item.frame===art.frame:item.title===art.title} className={cert?"min-w-0 rounded-xl border p-2 text-xs":"w-40 shrink-0 rounded-xl border p-2 text-xs"} style={{borderColor:(cert?item.frame===art.frame:item.title===art.title)?"#20ac89":"#76849b66"}} onClick={()=>choose(item)}>
            <div className={cert?"mb-2":"mb-2 flex h-24 items-center"}><Preview art={item} small/></div>{item.styleName??item.title}</button>)}</div>
          <div className="mx-auto" style={{maxWidth:size?Math.min(940,510*size.widthMm/size.heightMm):940}}><Preview art={art} moveMedal={medal=>patch({medal})} moveLogo={(badgeX,badgeY)=>patch({badgeX,badgeY})} move={(i,x,y)=>{select(i);edit({x,y},i);}} failure={()=>notify(t("Logo unavailable. Upload a new image.","ලාංඡනය පෙන්විය නොහැක. වෙනත් රූපයක් යොදන්න."))}/></div>
          <p className="text-xs">{t("Drag the badge, logo or text to move it. Long lines shrink to fit.","පදක්කම, ලාංඡනය හෝ පෙළ ඇදලා තැන වෙනස් කරන්න. දිගු පේළි ඉඩ අනුව කුඩා වේ.")}</p>
          {size && printSize && <p className="text-sm font-bold">{size.widthMm} × {size.heightMm} mm
            {printSize.scale<1 && <span className="block text-amber-600">{t("Scaled to fit A4","A4 සඳහා කුඩා කළ ප්‍රමාණය")} · {printSize.widthMm.toFixed(1)} × {printSize.heightMm.toFixed(1)} mm</span>}
          </p>}
          {!cert && <p className="text-xs">{t("Decorative mockup for A4 display. Not a vehicle registration plate.","A4 ප්‍රදර්ශනය සඳහා සැරසිලි ආකෘතියකි. වාහන ලියාපදිංචි අංක තහඩුවක් නොවේ.")}</p>}
        </section>
      </div>
      <aside className="soft-card space-y-4 p-4 xl:max-h-[calc(100vh-150px)] xl:overflow-y-auto">
        {size && defaults && <section className="space-y-2 rounded-xl border border-slate-400/40 p-3">
          <h2 className="font-bold">{t("Plate size","තහඩුවේ ප්‍රමාණය")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Measure label={t("Width (mm)","දිග (mm)")} value={size.widthMm} min={50} max={600} change={widthMm=>patch({plateSize:{...size,widthMm}})}/>
            <Measure label={t("Height (mm)","උස (mm)")} value={size.heightMm} min={30} max={300} change={heightMm=>patch({plateSize:{...size,heightMm}})}/>
          </div>
          <button className="small-action" onClick={()=>patch({plateSize:defaults})}>{t("Default size","මුල් ප්‍රමාණය")} · {defaults.widthMm} × {defaults.heightMm} mm</button>
        </section>}
        {cert && <div className="space-y-3 rounded-xl border border-slate-400/40 p-3">
          <label className="field-label flex items-center gap-2"><input type="checkbox" checked={!!art.medal}
            onChange={e=>patch({medal:e.target.checked?{...defaultMedal}:null})}/>
            {t("Ribbon badge","රිබන් පදක්කම")}</label>
          {art.medal && <>
            <div className="flex items-center gap-2">
              <input aria-label="Ribbon colour" type="color" value={art.medal.color} onChange={e=>updateMedal({color:e.target.value})}/>
              <input aria-label="Badge text" className="text-input" value={art.medal.label} onChange={e=>updateMedal({label:e.target.value})}/>
            </div>
            {slider(t("Badge size","පදක්කමේ ප්‍රමාණය"),art.medal.size,32,size=>updateMedal({size}),5)}
            {slider("X",Math.round(art.medal.x),100,x=>updateMedal({x}))}
            {slider("Y",Math.round(art.medal.y),100,y=>updateMedal({y}))}
            <button className="small-action" onClick={()=>patch({medal:null})}>{t("Remove badge","පදක්කම ඉවත් කරන්න")}</button>
          </>}
        </div>}
        <h2 className="font-bold">{t("Edit text","පෙළ සකසන්න")}</h2>
        <div className={cert?"space-y-3":"grid grid-cols-2 gap-2"}>
          {art.lines.map((l,i)=><label key={i} className="field-label block">{!cert && fieldLabel(l,i)}
            <input aria-label={fieldLabel(l,i)} className="text-input" style={{borderColor:i===selected?"#24b99b":undefined}} value={l.text} onFocus={()=>select(i)} onChange={e=>edit({text:e.target.value},i)}/>
          </label>)}
        </div>
        <div className="flex flex-wrap gap-2"><button className="small-action" onClick={()=>{select(art.lines.length);patch({lines:[...art.lines,{...row,slot:undefined,text:t("New line","නව පේළිය"),size:32,x:50,y:75}]});}}>+ {t("Add line","පේළියක්")}</button>
        <button disabled={art.lines.length===1} className="small-action" onClick={()=>{patch({lines:art.lines.filter((_,i)=>i!==selected)});select(0);}}>{t("Remove line","පේළිය ඉවත් කරන්න")}</button></div>
        <div className="flex items-center gap-2"><b>{cert?"#"+(selected+1):fieldLabel(row,selected)}</b><select aria-label="Font" className="text-input" value={row.font} onChange={e=>edit({font:e.target.value})}>{["Georgia","Segoe Script","Arial","Noto Sans Sinhala","Times New Roman","Verdana","Courier New","Impact"].map(font=><option key={font}>{font}</option>)}</select>
        <input type="color" aria-label="Text colour" value={row.color} onChange={e=>edit({color:e.target.value})}/><label><input type="checkbox" checked={row.bold} onChange={e=>edit({bold:e.target.checked})}/> B</label></div>
        {cert?slider(t("Font size","අකුරු ප්‍රමාණය"),row.size,140,size=>edit({size}),8):<Measure key={selected} label={t("Font size","අකුරු ප්‍රමාණය")} value={row.size} min={8} max={420} change={size=>edit({size})}/>}
        {slider(t("Text width","පෙළ පළල"),row.width,100,width=>edit({width}),5)}
        {slider("X",row.x,100,x=>edit({x}))}{slider("Y",row.y,100,y=>edit({y}))}
        <hr/><h2 className="font-bold">{t("Logo & frame","ලාංඡනය සහ රාමුව")}</h2>
        <label className="field-label flex gap-2"><input type="checkbox" checked={art.badge===emblem} onChange={e=>{
          patch(withLogo(art,e.target.checked?emblem:""));
        }}/>{t("Sri Lankan national emblem","ශ්‍රී ලංකා රාජ්‍ය ලාංඡනය")}</label>
        <label className="field-label block">{t("Upload logo","ලාංඡනයක් එක් කරන්න")}<input type="file" accept="image/png,image/jpeg,image/webp" className="text-input" onChange={async e=>{
          const file=e.target.files?.[0]; if(!file)return;
          e.target.value="";
          try{
            const bitmap=await createImageBitmap(file);
            const canvas=document.createElement("canvas"), ratio=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
            canvas.width=bitmap.width*ratio;canvas.height=bitmap.height*ratio;
            canvas.getContext("2d")!.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
            patch(withLogo(art,canvas.toDataURL()));
          }catch{notify(t("Cannot read this image","රූපය කියවිය නොහැක"));}}}/></label>
        {art.badge && <>{slider(t("Logo size","ලාංඡනයේ ප්‍රමාණය"),art.badgeSize,100,badgeSize=>patch({badgeSize}),1)}
          {slider("Logo X",art.badgeX,100,badgeX=>patch({badgeX}))}{slider("Logo Y",art.badgeY,100,badgeY=>patch({badgeY}))}
          <div className="flex flex-wrap gap-2">
            {[15,50,85].map((badgeX,i)=><button key={badgeX} className="small-action" onClick={()=>patch({badgeX})}>
              {si?["වම","මැද","දකුණ"][i]:["Left","Centre","Right"][i]}</button>)}
            <button className="small-action" onClick={()=>{
              const {badgeX,badgeY,badgeSize}=templates[0];
              patch({badgeX,badgeY,badgeSize});
            }}>{t("Reset logo","මුල් තැනට")}</button>
          </div>
          <button className="small-action" onClick={()=>patch(withLogo(art,""))}>{t("Remove logo","ලාංඡනය ඉවත් කරන්න")}</button></>}
        <div className="flex flex-wrap gap-3">{(["paper","ink","accent"] as const).map((key,i)=><label key={key} className="text-xs">{[t("Paper","පසුබිම"),t("Frame","රාමුව"),t("Accent","සැරසිලි")][i]}<input className="block" type="color" value={art[key]} onChange={e=>patch({[key]:e.target.value})}/></label>)}</div>
        {slider(t("Border","රාමු ඝනකම"),art.border,20,border=>patch({border}))}
        <button className="secondary-button" onClick={resetTemplate}>{t("Reset template","මුල් සැකිල්ලට යන්න")}</button>
      </aside>
    </div>
  </div>;
}
