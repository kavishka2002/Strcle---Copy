"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabelInput } from "./label-input";
import { getSubjectCardCatalog, subjectCardLabel } from "@/data/subject-card-templates";
import type { SubjectOption } from "@/lib/subject-presets";
import { schoolCards, schoolMedium, switchSchoolMedium } from "@/lib/school-subjects";
import { portraitText } from "@/lib/sinhala";
import { Download, Printer, Save, Upload } from "lucide-react";
import { db } from "@/lib/database";
import { decorations, drawSchoolLabel, schoolLabel, schoolSheet, styles, type Ornament, type SchoolLabel, type SchoolTemplate } from "@/lib/school-label";
import { readPortrait } from "@/lib/portrait-cutout";
import { printCurrentPage, saveCurrentPagePdf } from "@/lib/print-page";

type Language = "si" | "ta" | "en";
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

export function SchoolTemplateGallery({language,onOpen}: {language:Language; onOpen:(item?:SchoolTemplate)=>void}) {
  const [items, setItems] = useState<SchoolTemplate[]>([]);
  useEffect(() => {
    let live = true;
    void db.getSchoolLabels().then(list => { if (live) setItems(list.sort((a,b)=>b.updated-a.updated)); }).catch(() => {});
    return () => {live=false;};
  }, []);
  return <section translate="no" className="soft-card mb-5 space-y-3 p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-bold">{{si:"පාසල් ලාංඡන සැකිලි",en:"School logo templates",ta:"பாடசாலை இலச்சினை மாதிரிகள்"}[language]} ({items.length})</h2>
      <button className="small-action" onClick={()=>onOpen()}>+ {{si:"නව සැකිල්ල",en:"New template",ta:"புதிய மாதிரி"}[language]}</button>
    </div>
    {!!items.length && <div className="grid max-h-80 grid-cols-2 gap-3 overflow-auto md:grid-cols-4">
      {items.map(item => <button key={item.id} className="template-card p-2 text-left" onClick={()=>onOpen(item)}>
        {item.thumbnail ? <img className="w-full" src={item.thumbnail} alt=""/> : <div className="p-4 text-center" style={{background:item.design.paper,color:item.design.primary}}>{item.design.school}</div>}
        <b className="mt-2 block truncate text-xs">{item.name}</b>
      </button>)}
    </div>}
  </section>;
}

export function SchoolLabels({language, initial, onTemplate, singlishReady, subjects, onAddSubject}: {
  language: Language; initial?: SchoolTemplate; onTemplate:(item?:SchoolTemplate)=>void;
  singlishReady:boolean; subjects:SubjectOption[]; onAddSubject:(text:string)=>string;
}) {
  const t = (en: string, si: string, ta: string) => language === "si" ? si : language === "ta" ? ta : en;
  const [d, set] = useState(() => initial?.design ?? schoolLabel(language));
  const [query,setQuery] = useState("");
  const [custom,setCustom] = useState("");
  const [active,setActive] = useState(0);
  const catalog = useMemo(()=>getSubjectCardCatalog(subjects),[subjects]);
  const medium = d.medium ?? language;
  const mode = singlishReady ? d.typing ?? "direct" : "direct";
  const batch = d.batch ?? [];
  const total = batch.reduce((n,row)=>n+row.copies,0);
  const subjectRow = d.subjectRow ?? (d.captions.length >= 3 ? 2 : -1);
  const [saved, setSaved] = useState<SchoolTemplate[]>([]);
  const [name, setName] = useState(initial?.name ?? "");
  const [id, setId] = useState(initial?.id ?? "");
  const [message, notify] = useState("");
  const [logo, setLogo] = useState<HTMLImageElement>();
  const [copies, setCopies] = useState(initial?.copies ?? 10);
  const cards = useMemo(()=>schoolCards({...d,medium,typing:mode,subjectRow},catalog,copies),[d,medium,mode,subjectRow,catalog,copies]);
  const preview = cards[batch.slice(0,active).reduce((n,row)=>n+row.copies,0)] ?? cards[0];
  const [sheet, setSheet] = useState(false);
  const [selected, select] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const drag = useRef<{index:number; x:number; y:number; pointer:number} | null>(null);
  const shape = d.shapes[selected];
  const labels = t("Circle|Square|Diamond|Star|Stripe|Dots|Triangle","රවුම|කොටුව|දියමන්තිය|තරුව|තීරුව|තිත්|ත්‍රිකෝණය","வட்டம்|சதுரம்|வைரம்|நட்சத்திரம்|பட்டை|புள்ளிகள்|முக்கோணம்").split("|");
  const frameNames = t("Classic|Stripes|Dots|Rounded|Minimal|No frame","සාම්ප්‍රදායික|තීරු|තිත්|වටකුරු|සරල|රාමු නැතිව","மரபு|பட்டைகள்|புள்ளிகள்|வளைவு|எளிமை|விளிம்பின்றி").split("|");
  const failure = t("Could not complete this action.", "මෙම ක්‍රියාව සම්පූර්ණ කළ නොහැකි විය.", "செயலை முடிக்க முடியவில்லை.");
  const change = (patch: Partial<SchoolLabel>) => { set(prev => ({...prev, ...patch})); notify(""); };
  const edit = (index: number, patch: Partial<Ornament>) =>
    change({shapes:d.shapes.map((item,i) => index === i ? {...item,...patch} : item)});
  const logoReady = !d.logo || !d.showLogo || logo?.src === d.logo;
  function addSubject(key:string, text?:string) {
    if (total >= 10) return;
    const entries = [...batch,{id:key,custom:text,copies:1}];
    if (subjectRow < 0 && key !== "none" && key !== "empty") {
      if (d.captions.length >= 4) {notify(t("Choose a subject row first.","පළමුව විෂය පේළිය තෝරන්න.","முதலில் பாட வரியைத் தேர்ந்தெடுக்கவும்."));return;}
      change({batch:entries, subjectRow:d.captions.length, captions:[...d.captions,schoolLabel(medium).captions[2]],values:[...d.values,""]});
    } else change({batch:entries});
    setActive(batch.length); setSheet(false);
  }
  function removeSubject(index:number) {
    change({batch:batch.filter((_,i)=>i!==index)});
    setActive(0);
  }

  useEffect(() => {
    let live = true;
    db.getSchoolLabels().then(items => { if (live) setSaved(items.sort((a,b) => b.updated-a.updated)); })
      .catch(() => { if (live) notify(failure); });
    Promise.all(["Nunito", "Noto Sans Sinhala", "Noto Sans Tamil"].flatMap(f =>
      [500,700].map(w => document.fonts.load(w + ' 36px "' + f + '"', "Aසිத"))))
      .finally(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [failure]);
  useEffect(() => {
    if (!d.logo) return;
    let live = true;
    const image = new Image();
    image.src = d.logo;
    image.decode().then(() => { if (live) setLogo(image); }).catch(() => { if (live) notify(failure); });
    return () => { live = false; };
  }, [d.logo, failure]);
  useEffect(() => {
    if (!canvas.current || !paper.current || !ready || !logoReady) return;
    const image = d.logo ? logo : undefined;
    drawSchoolLabel(canvas.current, preview, image);
    if (sheet) {
      const page = schoolSheet(cards, image);
      paper.current.width = page.width; paper.current.height = page.height;
      paper.current.getContext("2d")!.drawImage(page, 0, 0);
    }
    gallery.current?.querySelectorAll("canvas").forEach((item,i) => drawSchoolLabel(item, {...preview,...styles[i]}, image, 360));
  }, [d, logo, ready, sheet, cards, preview, logoReady]);

  async function upload(file: File) {
    setBusy(true);
    try {
      const image = await readPortrait(file);
      change({logo:image.toDataURL("image/png"), showLogo:true});
      select(-1); setSheet(false);
    } catch { notify(failure); } finally { setBusy(false); }
  }
  async function save(update: boolean) {
    setBusy(true);
    try {
      const thumb = document.createElement("canvas");
      drawSchoolLabel(thumb, cards[0], d.logo ? logo : undefined, 440);
      const item = {id:update && id ? id : crypto.randomUUID(), name:name.trim() || preview.school.trim() || "School", updated:Date.now(),
        design:{...d,medium,subjectRow}, copies, thumbnail:thumb.toDataURL("image/webp",.92)};
      await db.putSchoolLabel(item);
      onTemplate(item);
      setSaved(prev => [item,...prev.filter(entry => entry.id !== item.id)]);
      setName(item.name); setId(item.id);
      notify(t("Saved on this device.", "මෙම උපාංගයේ සුරැකුණා.", "இந்தச் சாதனத்தில் சேமிக்கப்பட்டது."));
    } catch { notify(failure); } finally { setBusy(false); }
  }
  async function output(pdf: boolean) {
    if (!canvas.current || !logoReady || busy) return;
    setBusy(true);
    const root = document.createElement("div");
    root.className = "coloring-sheet-print-root";
    try {
      const image = new Image();
      image.src = schoolSheet(cards, d.logo ? logo : undefined).toDataURL();
      await image.decode();
      root.append(image); document.body.append(root);
      document.documentElement.classList.add("coloring-sheet-print-mode");
      const options = {paperSize:"A4", orientation:"portrait"} as const;
      if (pdf) await saveCurrentPagePdf(name || d.school || "School labels", options);
      else await printCurrentPage(options);
    } catch { notify(failure); } finally {
      document.documentElement.classList.remove("coloring-sheet-print-mode"); root.remove(); setBusy(false);
    }
  }
  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*1000/rect.width, y:(event.clientY-rect.top)*580/rect.height};
  }
  const range = (label:string, value:number, min:number, max:number, onChange:(v:number)=>void) =>
    <label className="field-label block">{label} · {value}<input type="range" className="block w-full" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)}/></label>;
  return <div translate="no" className="mx-auto max-w-6xl space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="page-title">{t("School logo labels","පාසල් ලාංඡන ස්ටිකර්","பாடசாலை இலச்சினை ஸ்டிக்கர்கள்")}</h1>
      <select className="text-input !w-auto max-w-64" aria-label={t("Saved templates","සුරැකි සැකිලි","சேமித்த மாதிரிகள்")} value={id} onChange={e => {
        const item = saved.find(entry => entry.id === e.target.value);
        setActive(0); onTemplate(item); setCopies(item?.copies ?? 10);
        set(item?.design ?? schoolLabel(language)); setId(item?.id ?? ""); setName(item?.name ?? ""); select(-1); setSheet(false); notify("");
      }}><option value="">{t("New template","නව සැකිල්ල","புதிய மாதிரி")}</option>
        {saved.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </div>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <section className="soft-card space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button className="secondary-button" onClick={() => setSheet(!sheet)}>{sheet ? t("Edit label","ස්ටිකරය සකසන්න","திருத்து") : t("Preview A4","A4 පෙරදසුන","A4 முன்னோட்டம்")}</button>
            <label className="field-label flex items-center gap-2">{t("Copies","පිටපත්","பிரதிகள்")}
              {total ? <b>{total} / 10</b> : <select className="text-input !w-auto" value={copies} onChange={e => setCopies(+e.target.value)}>{Array.from({length:10},(_,i)=><option key={i}>{i+1}</option>)}</select>}
            </label>
            <button data-paid-feature className="secondary-button ml-auto" disabled={busy || !ready || !logoReady} onClick={() => void output(true)}><Download size={15}/>PDF</button>
            <button data-paid-feature className="primary-button" disabled={busy || !ready || !logoReady} onClick={() => void output(false)}><Printer size={15}/>{t("Print","මුද්‍රණය","அச்சிடு")}</button>
          </div>
          <canvas ref={canvas} className={sheet ? "hidden" : "block w-full cursor-move touch-none rounded-sm shadow-sm"}
            onPointerDown={e => {
              const p=point(e);
              let index=d.shapes.length-1;
              for (;index>=0;index--) {
                const s=d.shapes[index], a=s.angle*Math.PI/180, dx=p.x-s.x, dy=p.y-s.y;
                if (Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<=s.width/2+8 && Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<=s.height/2+8) break;
              }
              if (index<0 && (!d.showLogo || Math.abs(p.x-d.logoX)>d.logoWidth/2 || Math.abs(p.y-d.logoY)>245)) return;
              select(index); e.currentTarget.setPointerCapture(e.pointerId);
              drag.current={index, pointer:e.pointerId, x:p.x-(d.shapes[index]?.x ?? d.logoX), y:p.y-(d.shapes[index]?.y ?? d.logoY)};
            }}
            onPointerMove={e => {
              const start=drag.current;
              if (!start || start.pointer!==e.pointerId) return;
              const p=point(e), x=clamp(p.x-start.x,1000), y=clamp(p.y-start.y,580);
              if (start.index<0) change({logoX:x,logoY:y}); else edit(start.index,{x,y});
            }} onLostPointerCapture={()=>{drag.current=null;}}/>
          <canvas ref={paper} className={sheet ? "mx-auto block w-full max-w-sm bg-white p-3" : "hidden"}/>
          <p className="text-xs">{t("Drag the logo or shapes to position them.","ලාංඡනය හෝ හැඩතල අල්ලා කැමති තැනට අදින්න.","இலச்சினை அல்லது வடிவங்களை இழுத்து நகர்த்தவும்.")}</p>
        </section>
        <section className="soft-card space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <strong>{t("Subjects on this sheet","මේ කොළයේ විෂයන්","இந்தத் தாளின் பாடங்கள்")}</strong>
            <label className="text-xs"><input type="checkbox" checked={!!d.subjectColors} onChange={e=>change({subjectColors:e.target.checked})}/> {t("Subject colours","විෂය අනුව පාට","பாட நிறங்கள்")}</label>
          </div>
          {batch.length>0 && <div className="flex max-h-44 flex-wrap gap-2 overflow-auto">
            {batch.map((row,i)=>{
              const subject=catalog.find(item=>item.id===row.id);
              const label=subject ? subjectCardLabel(subject,schoolMedium[medium]) : row.id==="empty" ? t("Blank details","සියල්ල හිස්","வெற்று விவரங்கள்")
                : row.id==="none" ? t("No subject","විෂය නැතිව","பாடமின்றி") : row.id==="blank" ? t("Blank subject","හිස් විෂය","வெற்றுப் பாடம்") : portraitText(row.custom ?? "",mode);
              return <div key={row.id} className="flex items-center gap-1">
                <button className={`subject-pill ${active===i?"chosen":""}`} onClick={()=>{setActive(i);setSheet(false);}}>{label}</button>
                <select aria-label={label} className="text-input !w-auto !p-1" value={row.copies} onChange={e=>change({batch:batch.map((r,j)=>j===i?{...r,copies:+e.target.value}:r)})}>
                  {Array.from({length:10-total+row.copies},(_,n)=><option key={n}>{n+1}</option>)}
                </select>
                <button className="small-action" aria-label={t("Remove ","ඉවත් කරන්න ","நீக்கு ")+label} onClick={()=>removeSubject(i)}>×</button>
              </div>;
            })}
          </div>}
          <div className="flex flex-wrap gap-2">
            {["blank","empty","none"].map((key,i)=><button className="small-action" key={key} disabled={total>=10||batch.some(row=>row.id===key)} onClick={()=>addSubject(key)}>
              + {t("Blank subject line|All fields blank|No subject row","විෂයට හිස් ඉරක්|විස්තර සියල්ල හිස්|විෂය පේළිය නැතිව","பாடம் வெற்று|அனைத்தும் வெற்று|பாட வரியின்றி").split("|")[i]}
            </button>)}
          </div>
          <input type="search" className="text-input" placeholder={t("Search subjects","විෂය සොයන්න","பாடத்தைத் தேடு")} value={query} onChange={e=>setQuery(e.target.value)}/>
          <div className="flex max-h-36 flex-wrap gap-2 overflow-auto">
            {catalog.filter(item=>[item.en,item.si,subjectCardLabel(item,schoolMedium[medium])].some(label=>label.toLowerCase().includes(query.trim().toLowerCase()))).map(item=>{
              const index=batch.findIndex(row=>row.id===item.id);
              return <button key={item.id} className={`subject-pill ${index>=0?"chosen":""}`} disabled={index<0&&total>=10} aria-pressed={index>=0}
                onClick={()=>index<0?addSubject(item.id):removeSubject(index)}>{index>=0?"✓ ":""}{subjectCardLabel(item,schoolMedium[medium])}</button>;
            })}
          </div>
          <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(custom.trim()&&total<10){addSubject(onAddSubject(portraitText(custom.trim(),mode)),custom.trim());setCustom("");}}}>
            <LabelInput className="text-input min-w-0 flex-1" lang={medium} raw={custom} mode={mode} onValue={setCustom} placeholder={t("Custom subject","වෙනත් විෂයක්","வேறு பாடம்")}/>
            <button disabled={!custom.trim()||total>=10} className="secondary-button">+ {t("Add","එක් කරන්න","சேர்")}</button>
          </form>
          {total===10 && <p className="text-xs">{t("Sheet full. Reduce copies to add more.","කොළය පිරී ඇත. තවත් එක් කිරීමට පිටපත් අඩු කරන්න.","தாள் நிறைந்தது. பிரதிகளைக் குறைக்கவும்.")}</p>}
        </section>
        <div ref={gallery} className="grid grid-cols-3 gap-2">
          {styles.map((style,i)=><button key={style.frame} className="rounded-xl border-2 p-1 text-xs" style={{borderColor:d.frame===style.frame?"#47af96":"transparent"}}
            aria-pressed={d.frame===style.frame} onClick={()=>{change(style);setSheet(false);}}><canvas className="mb-1 block w-full"/>{frameNames[i]}</button>)}
        </div>
        <section className="soft-card space-y-2 p-3">
          <input className="text-input" placeholder={t("Template name","සැකිල්ලේ නම","மாதிரியின் பெயர்")} value={name} onChange={e=>setName(e.target.value)}/>
          <div className="flex flex-wrap items-center gap-2">
            <button disabled={busy||!ready||!logoReady} className="primary-button" onClick={()=>void save(false)}><Save size={15}/>{t("Save as new","අලුතින් සුරකින්න","புதிதாகச் சேமி")}</button>
            {id && <button disabled={busy||!ready||!logoReady} className="secondary-button" onClick={()=>void save(true)}>{t("Update","යාවත්කාලීන කරන්න","புதுப்பி")}</button>}
            <span role="status" className="text-xs">{message}</span>
          </div>
        </section>
      </div>
      <section className="soft-card space-y-4 p-4">
        <label className="field-label block">{t("Label language","ස්ටිකරයේ භාෂාව","ஸ்டிக்கர் மொழி")}
          <select className="text-input mt-1" value={medium} onChange={e=>change(switchSchoolMedium({...d,medium},e.target.value as Language))}>
            <option value="si">සිංහල</option><option value="en">English</option><option value="ta">தமிழ்</option>
          </select>
        </label>
        <label className="field-label block">{t("Typing","අකුරු ඇතුළත් කිරීම","தட்டச்சு")}
          <select className="text-input mt-1" value={mode} onChange={e=>change({typing:e.target.value as SchoolLabel["typing"]})}>
            <option value="direct">{t("As typed","ලියන විදිහටම","தட்டச்சு செய்தபடி")}</option>
            <option value="sinhala" disabled={!singlishReady}>Singlish → සිංහල</option>
            <option value="english" disabled={!singlishReady}>සිංහල → English</option>
          </select>
        </label>
        <details className="space-y-3">
          <summary className="cursor-pointer text-sm font-bold">{t("Custom border","රාමුව වෙනස් කරන්න","விளிம்பை மாற்று")}</summary>
          <select className="text-input" value={d.frame} onChange={e=>change({frame:e.target.value})}>
            {styles.map((style,i)=><option key={style.frame} value={style.frame}>{frameNames[i]}</option>)}
          </select>
          {d.frame!=="none" && <>
            <label className="flex justify-between text-sm">{t("Border colour","රාමුවේ පාට","விளிம்பு நிறம்")}
              <input type="color" value={d.borderColor||d.primary} onChange={e=>change({borderColor:e.target.value,subjectColors:false})}/>
            </label>
            <select className="text-input" value={d.borderStyle??"solid"} onChange={e=>change({borderStyle:e.target.value as SchoolLabel["borderStyle"]})}>
              {["solid","dash","dots"].map((key,i)=><option key={key} value={key}>{t("Solid|Dashed|Dotted","තනි ඉර|කඩ ඉර|තිත් ඉර","கோடு|விட்ட கோடு|புள்ளிகள்").split("|")[i]}</option>)}
            </select>
            {range(t("Thickness","ඝනකම","தடிமன்"),d.borderWidth??(d.frame==="rounded"?8:3),1,16,borderWidth=>change({borderWidth}))}
            {range(t("Corner radius","කොන් වටකුරු කිරීම","மூலை வளைவு"),d.radius??(d.frame==="rounded"?54:0),0,100,radius=>change({radius}))}
          </>}
        </details>
        <label className="primary-button w-full cursor-pointer justify-center"><Upload size={16}/>{t("Upload school logo","පාසල් ලාංඡනය දාන්න","இலச்சினையைப் பதிவேற்று")}
          <input className="sr-only" type="file" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void upload(file);}}/>
        </label>
        <div className="flex flex-wrap gap-3 text-xs">
          <label><input type="checkbox" checked={d.showLogo} onChange={e=>change({showLogo:e.target.checked})}/> {t("Show logo","ලාංඡනය පෙන්වන්න","இலச்சினை")}</label>
          <label><input type="checkbox" checked={d.logoRight} onChange={e=>change({logoRight:e.target.checked,logoX:e.target.checked?769:231,logoY:292})}/> {t("Right side","දකුණට","வலப்புறம்")}</label>
          {d.logo && <button className="small-action" onClick={()=>change({logo:""})}>{t("Reset logo","මුල් ලාංඡනය","மீட்டமை")}</button>}
        </div>
        {range(t("Logo size","ලාංඡනයේ ප්‍රමාණය","இலச்சினை அளவு"),d.logoWidth,60,430,logoWidth=>change({logoWidth}))}
        <label className="field-label block">{t("School name","පාසලේ නම","பாடசாலைப் பெயர்")}<LabelInput className="text-input mt-1" lang={medium} mode={d.school===schoolLabel(medium).school?"direct":mode} raw={d.school} onValue={school=>change({school})}/></label>
        <label className="field-label block">{t("Second line","දෙවන පේළිය","இரண்டாம் வரி")}<LabelInput className="text-input mt-1" lang={medium} mode={d.subtitle===schoolLabel(medium).subtitle?"direct":mode} raw={d.subtitle} onValue={subtitle=>change({subtitle})}/></label>
        {range(t("Title size","මාතෘකාවේ ප්‍රමාණය","தலைப்பு அளவு"),d.titleSize,22,50,titleSize=>change({titleSize}))}
        <div className="space-y-2">
          <b className="text-sm">{t("Fields and optional values","විස්තර සහ අගයන්","புலங்களும் மதிப்புகளும்")}</b>
          <button className="small-action" onClick={()=>{change({values:d.values.map(()=>""),batch:[]});setActive(0);setSheet(false);}}>
            {t("Clear details and subjects","විස්තර සහ විෂයන් හිස් කරන්න","விவரங்களையும் பாடங்களையும் அழி")}
          </button>
          {d.captions.map((caption,i)=><div className="flex gap-1" key={i}>
            <input aria-label={String(i+1)} className="text-input min-w-0 flex-1" value={caption} onChange={e=>change({captions:d.captions.map((v,j)=>j===i?e.target.value:v)})}/>
            {i===subjectRow && total>0
              ? <input className="text-input min-w-0 flex-1" readOnly value={batch[active]?.id==="none"?"":preview.values[i]??""} placeholder="—"/>
              : <LabelInput className="text-input min-w-0 flex-1" lang={medium} mode={mode} placeholder={t("Write-in line","හිස් ඉර","வெற்றுக் கோடு")} raw={d.values[i]} onValue={value=>change({values:d.values.map((v,j)=>j===i?value:v)})}/>}
            <button className="small-action" disabled={i===subjectRow&&total>0} aria-label={t("Remove","ඉවත් කරන්න","நீக்கு")} onClick={()=>change({captions:d.captions.filter((_,j)=>j!==i),values:d.values.filter((_,j)=>j!==i),
              subjectRow:subjectRow===i?-1:subjectRow>i?subjectRow-1:subjectRow})}>×</button>
          </div>)}
          {d.captions.length<4 && <button className="small-action" onClick={()=>change({captions:[...d.captions,t("Field","විස්තරය","புலம்")],values:[...d.values,""]})}>+ {t("Add field","පේළියක් එක් කරන්න","வரி சேர்")}</button>}
          <label className="field-label block">{t("Subject row","විෂය පේළිය","பாட வரி")}
            <select className="text-input mt-1" value={subjectRow} onChange={e=>change({subjectRow:+e.target.value})}>
              <option value={-1} disabled={batch.some(row=>!["empty","none"].includes(row.id))}>—</option>
              {d.captions.map((caption,i)=><option value={i} key={i}>{i+1}. {caption}</option>)}
            </select>
          </label>
          <select className="text-input" value={d.ruling} onChange={e=>change({ruling:e.target.value})}>
            {["solid","dots","dash","none"].map((value,i)=><option key={value} value={value}>{t("Solid line|Dotted line|Dashed line|No line","තනි ඉර|තිත් ඉර|කඩ ඉර|ඉරි නැතිව","கோடு|புள்ளிக் கோடு|விட்ட கோடு|கோடின்றி").split("|")[i]}</option>)}
          </select>
          {range(t("Text size","අකුරු ප්‍රමාණය","எழுத்தளவு"),d.fontSize,20,44,fontSize=>change({fontSize}))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(["primary","accent","gold","ink","paper"] as const).map((key,i)=><label className="text-xs" key={key}>
            {t("Frame|Accent|Detail|Text|Paper","රාමුව|දෙවන පාට|සැරසිලි|අකුරු|පසුබිම","விளிம்பு|துணை|அலங்காரம்|எழுத்து|தாள்").split("|")[i]}
            <input type="color" className="block w-full" value={d[key]} onChange={e=>change({[key]:e.target.value})}/>
          </label>)}
        </div>
        <b className="block text-sm">{t("Add shapes","හැඩතල එක් කරන්න","வடிவங்களைச் சேர்")}</b>
        <div className="flex flex-wrap gap-1">{decorations.map((kind,i)=><button key={kind} className="small-action" onClick={()=>{
          const bar=kind==="dots"||kind==="stripe";
          change({shapes:[...d.shapes,{kind,x:500,y:bar?520:75,width:bar?360:54,height:bar?10:54,color:d.accent,angle:0}]});
          select(d.shapes.length);setSheet(false);
        }}>+ {labels[i]}</button>)}</div>
        {d.shapes.length>0 && <select className="text-input" value={selected} onChange={e=>select(+e.target.value)}>
          <option value={-1}>{t("Select shape","හැඩය තෝරන්න","வடிவத்தைத் தேர்வு செய்")}</option>
          {d.shapes.map((item,i)=><option key={i} value={i}>{i+1}. {labels[decorations.indexOf(item.kind)]}</option>)}
        </select>}
        {shape && <>
          {range(t("Width","පළල","அகலம்"),shape.width,6,1000,width=>edit(selected,{width}))}
          {range(t("Height","උස","உயரம்"),shape.height,4,580,height=>edit(selected,{height}))}
          {range(t("Rotation","භ්‍රමණය","சுழற்சி"),shape.angle,-180,180,angle=>edit(selected,{angle}))}
          <div className="flex flex-wrap gap-2"><input type="color" value={shape.color} onChange={e=>edit(selected,{color:e.target.value})}/>
            <button className="small-action" onClick={()=>{change({shapes:[...d.shapes,{...shape,x:clamp(shape.x+32,990),y:clamp(shape.y+32,570)}]});select(d.shapes.length);}}>{t("Duplicate","පිටපතක්","நகல்")}</button>
            <button className="small-action" onClick={()=>{change({shapes:d.shapes.filter((_,i)=>i!==selected)});select(-1);}}>{t("Remove","ඉවත් කරන්න","நீக்கு")}</button>
          </div>
        </>}
      </section>
    </div>
  </div>;
}
