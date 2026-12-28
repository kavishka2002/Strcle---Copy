"use client";

import { useCallback, useMemo, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ImagePlus, Printer, RotateCcw } from "lucide-react";
import { cutout, readPortrait } from "@/lib/portrait-cutout";
import { badgeTemplates, labelsPerPageFor, portraitPage, paintLabel, paintSheet, themes, type BadgeTemplate } from "@/lib/portrait-art";
import { printCurrentPage } from "@/lib/print-page";
import { SinhalaInsert } from "./sinhala-keys";
import { LabelInput } from "./label-input";
import { portraitText, type PortraitTyping } from "@/lib/sinhala";
import { isEnglishCardSubject } from "@/lib/subject-labels";
import { classNames, portraitGradeLines, portraitSubject, type PortraitGradeFormat } from "@/lib/portrait-subject";
import type { SubjectOption } from "@/lib/subject-presets";
import { getSubjectCardCatalog, subjectCardSubjects, subjectCardLabel } from "@/data/subject-card-templates";

const artworkUrls = [
  ...subjectCardSubjects.map(item => "/stickers/subject-cards/" + item.id + "-emblem.webp")
];
const mediums = { si: "Sinhala", en: "English", ta: "Tamil" } as const;
const fonts = ["Nunito", "Noto Sans Sinhala", "Abhaya Libre", "Gemunu Libre", "Yaldevi", "Noto Sans Tamil", "Arial"];
const newGroup = {
  medium: "auto" as "auto" | keyof typeof mediums,
  edits: {} as Record<number,string>, captions: {} as Record<number,string>,
  showCaptions: true, auto: true, placement: "auto", subject: "blank", custom: "", copies: 1, theme: 0, color: "",
  plain: false, background: "#ffffff", ink: "#152047", font: "Nunito", size: 32, sizes: [32,32,32,32], captionSize: 35, headingSize: 65, emblem: true, bold: true, title: "", border: true, badgeTemplate: "classic" as BadgeTemplate | undefined };
const initial = { zoom: 1, x: 0, y: 0 };
const fields = {
  si: ["නම", "විෂය", "පාසල", "ශ්‍රේණිය"],
  en: ["Name", "Subject", "School", "Grade"],
  ta: ["பெயர்", "பாடம்", "பாடசாலை", "தரம்"]
};

function FontSize({value, max, onChange}: {value:number; max:number; onChange:(size:number)=>void}) {
  const sliderMax = Math.max(max, Math.ceil(value * 2));
  return <span className="flex items-center gap-2">
    <input type="range" className="min-w-0 flex-1" min={6} max={sliderMax} step={0.5} value={value}
      onChange={e=>onChange(e.target.valueAsNumber)}/>
    <input type="number" key={value} className="text-input max-w-24" min={6} step="any" defaultValue={value}
      onKeyDown={e=>{if(e.key==="Enter") e.currentTarget.blur();}}
      onBlur={e=> {
        const entered = e.target.valueAsNumber;
        const next = e.target.value && Number.isFinite(entered) ? Math.max(6, entered) : value;
        e.target.value=String(next);
        if (next !== value) onChange(next);
      }}/>
  </span>;
}

export function PortraitLabels({ language: appLanguage, singlishReady, options, onAddSubject }: { options: SubjectOption[]; onAddSubject: (text: string) => string; language: keyof typeof fields; singlishReady: boolean }) {
  const [override, setOverride] = useState<keyof typeof fields>();
  const language = override ?? appLanguage;
  const t = (en: string, si: string, ta: string) => language === "si" ? si : language === "ta" ? ta : en;
  const [groups, setGroups] = useState([newGroup]);
  const [typing, setTyping] = useState<Record<keyof typeof fields, PortraitTyping>>({
    si: "sinhala", en: "english", ta: "direct"
  });
  const mode = singlishReady ? typing[language] : "direct";
  const [query, setQuery] = useState("");
  const [custom, setCustom] = useState("");
  const [starter, setStarter] = useState(true);
  const typed = useCallback((text: string) => portraitText(text, mode), [mode]);
  const queries = [query, typed(query)].map(text => text.trim().toLowerCase());
  const [active, setActive] = useState(0);
  const current = groups[active];
  const { theme } = current;
  const total = starter ? 0 : groups.reduce((sum, group) => sum + group.copies, 0);
  const [labelWidthIn, setLabelWidthIn] = useState(2.5);
  const [labelHeightIn, setLabelHeightIn] = useState(1.5);
  const perPage = labelsPerPageFor(labelWidthIn, labelHeightIn);
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const [requestedPage, setPage] = useState(0);
  const page = Math.min(requestedPage, pageCount - 1);
  const catalog = useMemo(() => getSubjectCardCatalog(options), [options]);
  const subjects = useMemo(() => new Map(catalog.map(item => [item.id, subjectCardLabel(item, mediums[language])] as const).sort((a,b) => a[1].localeCompare(b[1], language))), [language, catalog]);
  const matches = catalog.filter(item =>
    [item.en, item.si, subjects.get(item.id)!].some(label => queries.some(term => label.toLowerCase().includes(term)))
  ).sort((a,b) => subjects.get(a.id)!.localeCompare(subjects.get(b.id)!, language));
  const update = (patch: Partial<typeof newGroup>) => {
    if (patch.subject !== undefined || patch.copies !== undefined || patch.badgeTemplate !== undefined) setStarter(false);
    setGroups(previous => previous.map((group, i) => i === active ? { ...group, ...patch } : group));
  };
  const add = (subject: string, text = "") => {

    const next = { ...current, medium: "auto" as const, edits: {}, captions: {}, subject, custom: text, copies: 1, title: "" };
    setGroups(starter ? [next] : [...groups, next]);
    setActive(starter ? 0 : groups.length);
    setStarter(false);
    setSheetView(false);
  };
  const discard = (index: number) => {
    if (groups.length === 1) {
      setGroups([{ ...current, medium:"auto", edits:{}, captions:{}, subject: "blank", custom: "", copies: 1 }]);
      setStarter(true);
    } else {
      setGroups(groups.filter((_, i) => i !== index));
      setActive(index < active ? active - 1 : Math.min(active, groups.length - 2));
    }
  };
  const drag = useRef<{ id: number; left: number; top: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [grade, setGrade] = useState("2");
  const [division, setDivision] = useState("A");
  const [customGrade, setCustomGrade] = useState({si:"",en:"",ta:""});
  const [gradeFormat, setGradeFormat] = useState<PortraitGradeFormat>("full");
  const [manualGrade, setManualGrade] = useState({si:"",en:"",ta:""});
  const gradeLines = useMemo(() => portraitGradeLines(grade,division,gradeFormat,customGrade,manualGrade),
    [grade,division,gradeFormat,customGrade,manualGrade]);
  const manual = gradeFormat === "manual";
  const languages: (keyof typeof mediums)[] = language === "ta" || current.medium === "ta" ? ["ta","si","en"] : ["si","en"];
  const [values, setValues] = useState(["", "", ""]);
  const [position, setPosition] = useState(initial);
  const [mirror, setMirror] = useState(false);
  const [original, setOriginal] = useState<HTMLCanvasElement>();
  const [portrait, setPortrait] = useState<HTMLCanvasElement>();
  const [remove, setRemove] = useState(true);
  const [badgeArt, setBadgeArt] = useState<HTMLImageElement>();
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);

  const [sheetView, setSheetView] = useState(false);
  const [error, setError] = useState("");
  const [art, setArt] = useState<HTMLImageElement[]>([]);
  const preview = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLCanvasElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const badgeGallery = useRef<HTMLDivElement>(null);
  const photo = remove && portrait ? portrait : original;
  const showPhotoControls = Boolean(photo && current.badgeTemplate !== "sinhala");
  const needsPhoto = !photo && groups.some(group => !group.plain && group.badgeTemplate !== "sinhala");
  const needsBadgeArt = groups.some(group => group.badgeTemplate === "sinhala");
  const [english, setEnglish] = useState(["","","",""]);
  const byId = useMemo(() => new Map(catalog.map(item => [item.id,item])), [catalog]);
  useEffect(() => {
    let live = true;
    const image = new Image();
    image.src = "/stickers/school-badges/sinhala-school-badge.webp";
    void image.decode().then(() => { if (live) setBadgeArt(image); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    let live = true;
    const images = artworkUrls.map(url => {
      const image = new Image();
      image.src = url;
      return image;
    });
    Promise.all([...images.map(image => image.decode()), document.fonts.ready,
      ...fonts.flatMap(font => [400, 700].map(weight => document.fonts.load(weight + ' 35px "' + font + '"', "Aසිத")))
    ]).then(() => { if (live) setArt(images); }).catch(() => { if (live) setError("Designs unavailable"); });
    return () => { live = false; };
  }, []);
  const settingsFor = useCallback((group: typeof newGroup) => {
    const item = byId.get(group.subject);
    const lang = group.medium === "auto"
      ? isEnglishCardSubject(item?.en ?? group.edits[1] ?? group.custom) ? "en" : language
      : group.medium;
    const labelMode: PortraitTyping = lang === "en" ? "english" : lang === language ? mode : "direct";
    const localize = (text:string) => portraitText(text, labelMode);
    const fallback = (i:number, text:string) => lang === "en" && english[i].trim() ? english[i] : localize(text);
    const name = group.edits[1] ?? (item ? subjectCardLabel(item, mediums[lang]) : group.subject === "custom" ? localize(group.custom) : "");
    const heading = group.edits[3] ?? gradeLines[lang];
    const match = portraitSubject(group.subject, name, group.auto && !group.plain,
      group.placement !== "top", localize(group.title), heading, group.placement === "bottom");
    return {
      ...group, labelMode, title: match.heading, grade: heading, lang, labels: fields[lang].map((label,i)=>group.captions[i] ?? label),
      fullGradeRow: group.captions[3] === undefined && group.edits[3] === undefined && gradeFormat !== "compact",
      theme: match.theme ?? group.theme, color: group.color || match.color || "",
      artwork: group.emblem ? match.index : -1,
      values: [group.edits[0] ?? fallback(0,values[0]), name, group.edits[2] ?? fallback(2,values[2])],
      omitSubject: match.omitSubject, gradeOnTop: match.gradeOnTop, photo, mirror, ...position,
      badgeTemplate: group.badgeTemplate, badgeArt, widthIn: labelWidthIn, heightIn: labelHeightIn
    };
  }, [gradeLines, gradeFormat, english, language, values, byId, photo, mirror, position, mode, labelWidthIn, labelHeightIn, badgeArt]);
  const selected = settingsFor(current);
  const renderSheet = useCallback((paper: HTMLCanvasElement, index: number) => {
    paintSheet(paper, starter ? [] : portraitPage(groups,index,perPage).map(group => {
      const label = document.createElement("canvas");
      const settings = settingsFor(group);
      paintLabel(label, settings, art[settings.artwork], labelWidthIn * 25.4 * 12);
      return { label, copies: group.copies };
    }), labelWidthIn, labelHeightIn);
  }, [art, groups, settingsFor, starter, perPage, labelWidthIn, labelHeightIn]);
  useEffect(() => {
    if (!art.length || !preview.current || !sheet.current) return;
    const settings = settingsFor(current);
    paintLabel(preview.current, settings, art[settings.artwork]);
    if (dragging) return;
    if (sheetView) renderSheet(sheet.current, page);
    gallery.current?.querySelectorAll("canvas").forEach((canvas, index) => {
      if (index === themes.length) {
        paintLabel(canvas, { ...settings, badgeTemplate: "sinhala" }, undefined, 400);
      } else {
        paintLabel(canvas, { ...settings, badgeTemplate: undefined, plain: false, theme: index, color: "" }, undefined, 400);
      }
    });
    badgeGallery.current?.querySelectorAll("canvas").forEach((canvas, index) => {
      const badgeTemplate = badgeTemplates[index]?.id;
      if (badgeTemplate) paintLabel(canvas, { ...settings, badgeTemplate }, undefined, 400);
    });
  }, [art, current, dragging, renderSheet, page, settingsFor, sheetView, theme]);

  async function upload(file: File) {
    setBusy(true); setError(""); setSheetView(false);
    try {
      const image = await readPortrait(file);
      setOriginal(image); setPortrait(undefined); setPosition(initial); setRemove(true);
      try { setPortrait(await cutout(image)); }
      catch { setError(t("Could not isolate the person. Showing the original. Try a clear portrait.", "පසුබිම ඉවත් කළ නොහැකි නිසා මුල් රූපය පෙන්වයි. පැහැදිලි ඡායාරූපයක් යොදන්න.", "பின்னணியை நீக்க முடியவில்லை. அசல் படம் காட்டப்படுகிறது. தெளிவான படத்தைப் பயன்படுத்தவும்.")); }
    } catch { setError(t("Cannot open this photo.", "මෙම ඡායාරූපය විවෘත කළ නොහැක.", "படத்தைத் திறக்க முடியவில்லை.")); }
    finally { setBusy(false); }
  }
  async function print() {
    if (!sheet.current || starter || needsPhoto || (needsBadgeArt && !badgeArt) || busy || printing || dragging) return;
    setPrinting(true);
    const pages: HTMLDivElement[] = [];
    try {
      const canvas = document.createElement("canvas");
      for (let index = 0; index < pageCount; index++) {
        renderSheet(canvas, index);
        const paper = document.createElement("div");
        paper.className = "coloring-sheet-print-root";
        if (index) paper.style.breakBefore = "page";
        const image = new Image();
        image.src = canvas.toDataURL();
        await image.decode();
        paper.append(image);
        pages.push(paper);
      }
      document.body.append(...pages);
      document.documentElement.classList.add("coloring-sheet-print-mode");
      await printCurrentPage({ paperSize: "A4", orientation: "portrait" });
    } catch { setError(t("Printing failed.", "මුද්‍රණය අසාර්ථකයි.", "அச்சிட முடியவில்லை.")); }
    finally {
      document.documentElement.classList.remove("coloring-sheet-print-mode");
      pages.forEach(paper => paper.remove()); setPrinting(false);
    }
  }
  return <div translate="no" className="mx-auto max-w-6xl space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
    <h1 className="page-title">{t("Photo labels", "ඡායාරූප ස්ටිකර්", "புகைப்பட ஸ்டிக்கர்கள்")}</h1>
      <div className="flex flex-wrap gap-2">
        {(["si","en","ta"] as const).map((lang,i) => <button key={lang} type="button" aria-pressed={language === lang}
          className={`subject-pill ${language === lang ? "chosen" : ""}`} onClick={() => { setOverride(lang); setQuery(""); }}>
          {["සිංහල", "English", "தமிழ்"][i]}
        </button>)}
      </div>
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <section className="soft-card space-y-4 p-4 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
        <label className="primary-button w-full cursor-pointer justify-center">
          <ImagePlus size={17}/>{busy ? t("Removing background…", "පසුබිම ඉවත් කරමින්…", "பின்னணி நீக்கப்படுகிறது…") : t("Choose photo", "ඡායාරූපය තෝරන්න", "படத்தைத் தேர்வு செய்")}
          <input className="sr-only" disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
            const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file);
          }}/>
        </label>
        <p className="text-xs leading-5">{t("Background removal runs on this device. Leave fields empty for dotted lines.", "පසුබිම මෙම උපාංගයේම ඉවත් වේ. තිත් ඉරි සඳහා විස්තර හිස්ව තබන්න.", "இந்தச் சாதனத்திலேயே பின்னணி நீக்கப்படும். புள்ளிக் கோடுகளுக்கு விவரங்களை வெறுமையாக விடவும்.")}</p>
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-current/15 p-3">
          <label className="field-label">{t("Length (in)", "දිග (අඟල්)", "நீளம் (அங்குலம்)")}
            <input className="text-input mt-1" type="number" min="1" max="7.4" step="0.1" value={labelWidthIn}
              onChange={e => { const value = e.target.valueAsNumber; if (Number.isFinite(value) && value >= 1 && value <= 7.4) setLabelWidthIn(value); }}/>
          </label>
          <label className="field-label">{t("Width (in)", "පළල (අඟල්)", "அகலம் (அங்குலம்)")}
            <input className="text-input mt-1" type="number" min="1" max="10.8" step="0.1" value={labelHeightIn}
              onChange={e => { const value = e.target.valueAsNumber; if (Number.isFinite(value) && value >= 1 && value <= 10.8) setLabelHeightIn(value); }}/>
          </label>
          <p className="col-span-2 text-[10px] text-slate-500">{labelWidthIn} × {labelHeightIn} in · {perPage} {t("labels per A4 page", "A4 පිටුවකට ස්ටිකර්", "ஸ்டிக்கர்கள் / A4 பக்கம்")}</p>
        </div>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        {portrait && current.badgeTemplate !== "sinhala" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remove} onChange={e => setRemove(e.target.checked)}/>{t("Remove background", "පසුබිම ඉවත් කරන්න", "பின்னணியை நீக்கு")}</label>}
        <label className="field-label block">{t("Typing mode", "අකුරු ඇතුළත් කිරීම", "தட்டச்சு முறை")}
          <select className="text-input mt-1" value={mode} onChange={e => setTyping({...typing, [language]: e.target.value as PortraitTyping})}>
            <option value="sinhala" disabled={!singlishReady}>Singlish → සිංහල</option>
            <option value="english" disabled={!singlishReady}>සිංහල → English</option>
            <option value="direct">{t("As typed", "ලියන විදිහටම", "தட்டச்சு செய்தபடி")}</option>
          </select>
        </label>
        <label className="field-label block">{fields[language][3]}
          <select className="text-input mt-1" value={grade} onChange={e => setGrade(e.target.value)}>
            {Array.from({length: 13}, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
        <label className="field-label block">{t("Grade format","ශ්‍රේණිය ලියන ආකාරය","தர வடிவம்")}
          <select className="text-input mt-1" value={gradeFormat} onChange={e=>setGradeFormat(e.target.value as PortraitGradeFormat)}>
            {(["full","dash","compact","grade"] as const).map(format =>
              <option key={format} value={format}>{portraitGradeLines(grade,division || "A",format,customGrade,manualGrade)[language]}</option>)}
            <option value="manual">{t("Write the full line","සම්පූර්ණ පේළිය ලියන්න","முழு வரியை எழுதவும்")}</option>
          </select>
        </label>
        {!manual && gradeFormat !== "grade" && <label className="field-label block">{t("Class / Division", "පන්ති අංශය", "வகுப்புப் பிரிவு")}
          <select className="text-input mt-1" value={division} onChange={e=>setDivision(e.target.value)}>
            <option value="custom">{t("Class name","පන්තියේ නම","வகுப்புப் பெயர்")}</option>
            {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", letter => <option key={letter} value={letter}>{letter}</option>)}
          </select>
        </label>}
        {(manual || (division==="custom" && gradeFormat!=="grade")) && <div className="space-y-2">
          {!manual && <div className="flex flex-wrap gap-1">{Object.values(classNames).map(name =>
            <button type="button" className="small-action" key={name.en} onClick={()=>setCustomGrade(name)}>{name[language]}</button>)}</div>}
          {languages.map(lang=><label key={lang} className="field-label block">
            {manual ? fields[lang][3] : {si:"පන්තියේ නම",en:"Class name",ta:"வகுப்புப் பெயர்"}[lang]}
            <SinhalaInsert disabled={lang!=="si"}>
              <input className="text-input mt-1" lang={lang} placeholder={manual ? gradeLines[lang] : classNames.rose[lang]}
                value={(manual?manualGrade:customGrade)[lang]}
                onChange={e=>{const value=e.target.value; (manual?setManualGrade:setCustomGrade)(prev=>({...prev,[lang]:value}));}}/>
            </SinhalaInsert>
          </label>)}
        </div>}
        <div className="space-y-1 rounded-lg bg-teal-500/10 p-3" aria-live="polite">
          {languages.map(lang=><output key={lang} className="flex flex-wrap items-center justify-between gap-2" lang={lang}>
            <small>{mediums[lang]}</small><b>{gradeLines[lang]}</b>
          </output>)}
          {current.edits[3] !== undefined && <button className="small-action" onClick={()=>{const edits={...current.edits};delete edits[3];update({edits});}}>
            {t("Use shared grade","පොදු ශ්‍රේණිය යොදන්න","பொதுத் தரத்தைப் பயன்படுத்து")} · {selected.grade}
          </button>}
        </div>
        {values.map((value, i) => i === 1 ? null : <label key={i} className="field-label block">{fields[language][i]}
          <SinhalaInsert disabled={language !== "si"}><LabelInput className="text-input mt-1" lang={language} mode={mode} raw={value} onValue={text => setValues(values.map((v, j) => i === j ? text : v))}/></SinhalaInsert>
        </label>)}
        <details className="space-y-2" open={selected.lang === "en" && language !== "en"}>
          <summary className="cursor-pointer font-bold">English · {t("Shared details","පොදු විස්තර","பொது விவரங்கள்")}</summary>
          {[0,2].map(i=><label key={i} className="field-label block">{fields.en[i]}
            <input lang="en" className="text-input mt-1" value={english[i]} placeholder={portraitText(values[i],"english")}
              onChange={e=>setEnglish(english.map((text,j)=>i===j?e.target.value:text))}/>
          </label>)}
        </details>
        <label className="field-label block">{t("Grade position", "ශ්‍රේණිය පෙන්වන තැන", "தரத்தின் இடம்")}
          <select className="text-input mt-1" value={current.title.trim() ? "custom" : current.placement}
            onChange={e => update({placement:e.target.value, title:""})}>
            {current.title.trim() && <option value="custom" disabled>{t("Custom heading", "වෙනත් මාතෘකාවක්", "விருப்பத் தலைப்பு")}</option>}
            <option value="auto">{t("Automatic", "ස්වයංක්‍රීය", "தானியங்கி")}</option>
            <option value="top">{t("Grade above · Subject below", "උඩ ශ්‍රේණිය · යට විෂය", "மேலே தரம் · கீழே பாடம்")}</option>
            <option value="bottom">{t("Subject above · Grade below", "උඩ විෂය · යට ශ්‍රේණිය", "மேலே பாடம் · கீழே தரம்")}</option>
          </select>
        </label>
        <label className="field-label block">{t("Custom heading", "කැමති මාතෘකාවක්", "விருப்பத் தலைப்பு")}
          <SinhalaInsert disabled={selected.lang !== "si"}><LabelInput mode={selected.labelMode} className="text-input mt-1" lang={selected.lang} placeholder={settingsFor({...current, title: ""}).title} raw={current.title} onValue={title => update({title})}/></SinhalaInsert>
        </label>
        <details open className="space-y-3">
          <summary className="cursor-pointer text-sm font-bold">{t("Text and colours", "අකුරු සහ පාට", "எழுத்தும் நிறங்களும்")}</summary>
          <label className="field-label block">{t("Font", "අකුරු රටාව", "எழுத்துரு")}
            <select className="text-input mt-1" value={current.font} onChange={e => update({font: e.target.value})}>
              {fonts.map(font => <option key={font}>{font}</option>)}
            </select>
          </label>
          <label className="field-label block">{t("Text size", "අකුරු ප්‍රමාණය", "எழுத்தளவு")} · {current.size}
            <FontSize max={48} value={current.size} onChange={size=>update({size, sizes:current.sizes.map(()=>size),headingSize:size*2,captionSize:size})}/>
          </label>
          {fields[selected.lang].map((field,index) => (current.badgeTemplate === "sinhala" ? index === 1 : current.badgeTemplate ? index !== 0 : (index === 1 && selected.omitSubject) || (index === 3 && selected.gradeOnTop)) ? null : <label className="field-label block" key={field}>
            {field} · {current.sizes[index]}
            <FontSize max={48} value={current.sizes[index]} onChange={n=>update({sizes:current.sizes.map((size,i)=>i===index?n:size)})}/>
          </label>)}
          <label className="field-label block">{selected.gradeOnTop ? fields[selected.lang][3] : selected.title && selected.title === selected.values[1] ? fields[selected.lang][1] : t("Top heading", "ඉහළ මාතෘකාව", "தலைப்பு")} · {current.headingSize}
            <FontSize max={70} value={current.headingSize} onChange={headingSize=>update({headingSize})}/>
          </label>
          {(!current.badgeTemplate || current.badgeTemplate === "sinhala") && <label className="field-label block">{t("Field labels", "පේළි නාම", "புலப் பெயர்கள்")} · {current.captionSize}
            <FontSize max={42} value={current.captionSize} onChange={captionSize=>update({captionSize})}/>
          </label>}
          <button className="small-action" onClick={()=>update({size:32,sizes:newGroup.sizes,headingSize:65,captionSize:35})}>{t("Reset sizes","මුල් ප්‍රමාණ","அளவுகளை மீட்டமை")}</button>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={current.bold} onChange={e => update({bold:e.target.checked})}/>{t("Bold", "තද අකුරු", "தடித்த எழுத்து")}</label>
          {!current.badgeTemplate && <label className="flex gap-2 text-sm"><input type="checkbox" checked={current.border} onChange={e => update({border:e.target.checked})}/>{t("Border", "රාමුව", "விளிம்பு")}</label>}
          {!current.badgeTemplate && <label className="flex justify-between text-sm">{t("Text colour", "අකුරුවල පාට", "எழுத்து நிறம்")}<input type="color" value={current.ink} onChange={e => update({ink:e.target.value})}/></label>}
          {current.plain && <label className="flex justify-between text-sm">{t("Background", "පසුබිම", "பின்னணி")}<input type="color" value={current.background} onChange={e => update({background:e.target.value})}/></label>}
        {!current.badgeTemplate && <label className="flex items-center justify-between gap-2 text-sm">{t("Label colour", "ස්ටිකරයේ පාට", "ஸ்டிக்கர் நிறம்")}
          <input type="color" value={settingsFor(current).color || (current.plain ? "#111111" : themes[theme][0])} onChange={e => update({ color: e.target.value })}/>
        </label>}
          {groups.length > 1 && <button className="secondary-button" onClick={() => {
            const {font,size,sizes,headingSize,captionSize,bold,ink} = current;
            setGroups(groups.map(group => ({...group,font,size,sizes,headingSize,captionSize,bold,ink})));
          }}>{t("Apply text style to all","අකුරු සැකසුම් සියල්ලට යොදන්න","எல்லாவற்றுக்கும் எழுத்து வடிவத்தைப் பயன்படுத்து")}</button>}
        </details>
        {current.badgeTemplate !== "sinhala" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mirror} onChange={e => setMirror(e.target.checked)}/>{t("Photo on right", "ඡායාරූපය දකුණට", "படம் வலப்புறம்")}</label>}
        {showPhotoControls && <>
          <div className="space-y-2">
            <span className="field-label">{t("Move photo", "ඡායාරූපය ගෙනයන්න", "படத்தை நகர்த்து")}</span>
            <div className="grid w-fit grid-cols-3 gap-1">
              <span/>
              <button type="button" className="small-action min-w-9" aria-label={t("Move photo up", "ඡායාරූපය ඉහළට", "படத்தை மேலே நகர்த்து")}
                onClick={() => setPosition(previous => ({...previous,y:Math.max(-250,previous.y-18)}))}><ArrowUp size={15}/></button>
              <span/>
              <button type="button" className="small-action min-w-9" aria-label={t("Move photo left", "ඡායාරූපය වමට", "படத்தை இடதுபுறம் நகர்த்து")}
                onClick={() => setPosition(previous => ({...previous,x:Math.max(-250,previous.x-18)}))}><ArrowLeft size={15}/></button>
              <span className="grid min-w-9 place-items-center text-[10px] text-slate-400">{t("Move", "ගෙනයන්න", "நகர்த்து")}</span>
              <button type="button" className="small-action min-w-9" aria-label={t("Move photo right", "ඡායාරූපය දකුණට", "படத்தை வலதுபுறம் நகர்த்து")}
                onClick={() => setPosition(previous => ({...previous,x:Math.min(250,previous.x+18)}))}><ArrowRight size={15}/></button>
              <span/>
              <button type="button" className="small-action min-w-9" aria-label={t("Move photo down", "ඡායාරූපය පහළට", "படத்தை கீழே நகர்த்து")}
                onClick={() => setPosition(previous => ({...previous,y:Math.min(250,previous.y+18)}))}><ArrowDown size={15}/></button>
              <span/>
            </div>
          </div>
          {(["zoom", "x", "y"] as const).map((key, i) => <label key={key} className="field-label block">
            {[t("Photo size", "ඡායාරූපයේ ප්‍රමාණය", "படத்தின் அளவு"), t("Horizontal", "වම / දකුණ", "இடம் / வலம்"), t("Vertical", "ඉහළ / පහළ", "மேல் / கீழ்")][i]}{key === "zoom" ? ` · ${position.zoom.toFixed(1)}×` : ""}
            <input className="block w-full" type="range" min={i ? -250 : 0.5} max={i ? 250 : 3} step={i ? 1 : 0.01} value={position[key]} onChange={e => setPosition({...position, [key]: Number(e.target.value)})}/>
          </label>)}
          <div className="flex flex-wrap gap-2">
            <button className="small-action" onClick={() => setPosition(initial)}><RotateCcw size={14}/>{t("Reset", "යළි සකසන්න", "மீட்டமை")}</button>
            <button disabled={busy} className="small-action" onClick={() => { setOriginal(undefined); setPortrait(undefined); setError(""); }}>{t("Remove photo", "රූපය ඉවත් කරන්න", "படத்தை நீக்கு")}</button>
          </div>
        </>}
      </section>
      <section className="min-w-0 space-y-4">
        <div className="soft-card space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <strong>{t("Selected labels", "තෝරාගත් ස්ටිකර්", "இந்தத் தாளிலுள்ள ஸ்டிக்கர்கள்")}</strong>
            <b>{total} · A4 × {starter ? 0 : pageCount}</b>
          </div>
          <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
            {starter && <p className="text-xs">{t("Choose subjects below, or add a label without a subject.", "පහතින් විෂයන් තෝරන්න හෝ විෂය නැති ස්ටිකරයක් එක් කරන්න.", "பாடங்களைத் தேர்வு செய்யவும் அல்லது பாடமின்றி ஒரு ஸ்டிக்கரைச் சேர்க்கவும்.")}</p>}
            {!starter && groups.map((group, i) => <button key={i} type="button" aria-pressed={i === active}
              className={`subject-pill ${active === i ? "chosen" : ""}`} onClick={() => { setActive(i); setSheetView(false); }}>
              <span className="inline-block h-3 w-3 rounded-full" style={{background: settingsFor(group).color || (group.plain ? "#111111" : themes[group.theme][0])}}/> {i + 1}. {
                group.subject === "none" ? t("No subject", "විෂය නැතිව", "பாடம் இல்லாமல்")
                : group.subject === "blank" ? t("Blank line", "හිස් ඉර", "வெற்றுக் கோடு")
                : settingsFor(group).values[1] || fields[language][1]} × {group.copies}
            </button>)}
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="field-label min-w-36 flex-1">{fields[language][1]}
              <select className="text-input mt-1" value={starter ? "" : current.subject} onChange={e => { const edits = {...current.edits}; delete edits[1]; update({subject:e.target.value, edits}); }}>
                {starter && <option value="" disabled>{t("Choose a subject", "විෂය තෝරන්න", "பாடத்தைத் தேர்வு செய்")}</option>}
                <option value="blank">{t("Blank subject line", "විෂයට හිස් ඉරක්", "பாடத்திற்கான வெற்றுக் கோடு")}</option>
                <option value="none">{t("No subject row", "විෂය පේළිය නැතිව", "பாட வரி இல்லாமல்")}</option>
                <option value="custom">{t("Type a subject", "විෂයක් ලියන්න", "பாடத்தை உள்ளிடு")}</option>
                {[...subjects].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label className="field-label">{t("Copies", "පිටපත්", "பிரதிகள்")}
              <input key={active + "-" + current.copies + "-" + current.subject} type="number" min={1} step={1} disabled={starter}
                className="text-input mt-1 max-w-24" defaultValue={current.copies}
                onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
                onBlur={e => {
                  const copies = e.currentTarget.valueAsNumber;
                  if (Number.isSafeInteger(copies) && copies > 0) update({copies});
                  else e.currentTarget.value = String(current.copies);
                }}/>
            </label>
            {!starter && <button className="secondary-button" onClick={() => discard(active)}>{t("Remove", "ඉවත් කරන්න", "நீக்கு")}</button>}
          </div>
          {!starter && <div className="space-y-3 rounded-xl border border-current/20 p-3">
            <label className="field-label block">{t("Language for this label","මේ ස්ටිකරයේ භාෂාව","இந்த ஸ்டிக்கரின் மொழி")}
              <select className="text-input mt-1" value={current.medium} onChange={e=>update({medium:e.target.value as typeof current.medium})}>
                <option value="auto">Auto · {mediums[settingsFor({...current,medium:"auto"}).lang]}</option>
                <option value="si">සිංහල</option><option value="en">English</option><option value="ta">தமிழ்</option>
              </select>
            </label>
            <details className="space-y-3" open={current.subject==="custom"}>
              <summary className="cursor-pointer font-bold">{t("Edit this label only","මේ ස්ටිකරයේ විස්තර වෙනස් කරන්න","இந்த ஸ்டிக்கரை மட்டும் திருத்து")}</summary>
              <label className="flex items-center gap-2"><input type="checkbox" checked={current.showCaptions} onChange={e=>update({showCaptions:e.target.checked})}/>{t("Show field labels","පේළි නාම පෙන්වන්න","புலப் பெயர்களைக் காட்டு")}</label>
              {fields[selected.lang].map((label,i)=>i===1 && current.subject==="none" ? null :
                <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr]">
                  {current.showCaptions && <input aria-label={label+" caption"} className="text-input" value={selected.labels[i]} onChange={e=>update({captions:{...current.captions,[i]:e.target.value}})}/>}
                  <SinhalaInsert disabled={selected.lang!=="si"}><input lang={selected.lang} className="text-input" aria-label={label} placeholder={label}
                    value={i===3?selected.grade:selected.values[i]} onChange={e=>update({edits:{...current.edits,[i]:e.target.value}})}/></SinhalaInsert>
                </div>)}
              <button className="small-action" onClick={()=>update({edits:{},captions:{},showCaptions:true})}>{t("Restore shared details","පොදු විස්තර නැවත යොදන්න","பொது விவரங்களை மீட்டமை")}</button>
            </details>
          </div>}
          <div className="flex flex-wrap gap-2">
            <button className="small-action" onClick={() => add("none")}>+ {t("Without subject", "විෂය නැතිව", "பாடமின்றி")}</button>
            <button className="small-action" onClick={() => add("blank")}>+ {t("Blank subject line", "විෂයට හිස් ඉරක්", "பாடத்திற்கான வெற்றுக் கோடு")}</button>
          </div>
          <details className="space-y-3" open>
            <summary className="cursor-pointer text-sm font-bold">{t("Select multiple subjects", "විෂයන් කිහිපයක් තෝරන්න", "பல பாடங்களைத் தேர்வு செய்")}</summary>
            <input type="search" className="text-input" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Search subjects", "විෂය සොයන්න", "பாடங்களைத் தேடு")}/>
            <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {matches.map(item => {
                const selected = groups.findIndex(group => group.subject === item.id);
                return <button type="button" key={item.id} aria-pressed={selected >= 0}
                  className={`subject-pill ${selected >= 0 ? "chosen" : ""}`}
                  onClick={() => selected >= 0 ? discard(selected) : add(item.id)}>{selected >= 0 ? "✓ " : ""}{subjects.get(item.id)}</button>;
              })}
            </div>
            {!matches.length && <p className="text-sm">{t("No matches. Add your own subject below.", "විෂය හමු නොවීය. පහතින් අලුත් විෂයක් එක් කරන්න.", "கீழே புதிய பாடத்தைச் சேர்க்கவும்.")}</p>}
            <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (custom.trim()) { const text = typed(custom.trim()); onAddSubject(text); add("custom", custom.trim()); setCustom(""); } }}>
              <SinhalaInsert disabled={language !== "si"}><LabelInput mode={mode} lang={language} className="text-input min-w-0 flex-1" raw={custom} onValue={setCustom}
                placeholder={t("Type a missing subject", "ලැයිස්තුවේ නැති විෂයක්", "புதிய பாடத்தை உள்ளிடு")}/></SinhalaInsert>
              <button type="submit" disabled={!custom.trim()} className="secondary-button">+ {t("Add", "එක් කරන්න", "சேர்")}</button>
            </form>
          </details>
          <div className="flex flex-wrap gap-2">
            <button className={`subject-pill ${current.auto && !current.plain && !current.badgeTemplate ? "chosen" : ""}`} onClick={() => update({auto:true, plain:false, color:"", ink:"#152047", badgeTemplate:undefined})}>{t("Match subject", "විෂයට ගැළපෙන මෝස්තරය", "பாடத்திற்கேற்ற வடிவம்")}</button>
            <button className={`subject-pill ${!current.auto && !current.plain && !current.badgeTemplate ? "chosen" : ""}`} onClick={() => update({auto:false, plain:false, color:"", ink:"#152047", badgeTemplate:undefined})}>{t("Illustrated", "චිත්‍ර සහිත", "படங்களுடன்")}</button>
            <button className={`subject-pill ${current.plain && !current.badgeTemplate ? "chosen" : ""}`} onClick={() => update({plain:true, background:"#ffffff", color:"#111111", ink:"#111111", badgeTemplate:undefined})}>{t("Plain white", "සරල සුදු", "வெள்ளை மாதிரி")}</button>
            {current.auto && !current.plain && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={current.emblem} onChange={e=>update({emblem:e.target.checked})}/>{t("Subject icon","විෂය සලකුණ","பாடச் சின்னம்")}</label>}
            {groups.length > 1 && <button type="button" className="small-action" onClick={() => setGroups(groups.map(group => ({
              ...current, medium:group.medium, edits:group.edits, captions:group.captions, title: group.title, subject: group.subject, custom: group.custom, copies: group.copies
            })))}>{t("Apply design to all", "මෝස්තරය සියල්ලට යොදන්න", "அனைத்திற்கும் வடிவத்தைப் பயன்படுத்து")}</button>}
          </div>
        </div>
        <div className="soft-card space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button className="secondary-button" onClick={() => {
              if (!sheetView) setPage(Math.floor(groups.slice(0,active).reduce((n,g)=>n+g.copies,0)/perPage));
              setSheetView(!sheetView);
            }}>{sheetView ? t("Single label", "තනි ස්ටිකරය", "ஒரு ஸ்டிக்கர்") : t("Preview A4", "A4 පෙරදසුන", "A4 முன்னோட்டம்")}</button>

            <button className="primary-button" data-paid-feature disabled={starter || needsPhoto || (needsBadgeArt && !badgeArt) || !art.length || busy || printing || dragging} onClick={() => void print()}><Printer size={16}/>{t("Print A4", "A4 මුද්‍රණය", "A4 அச்சிடு")}</button>
          </div>
          {showPhotoControls && !sheetView && <p className="text-xs">{t("Drag the photo to reposition it.", "ඡායාරූපය අල්ලා කැමති තැනට අදින්න.", "படத்தை இழுத்து நகர்த்தவும்.")}</p>}
          <canvas ref={preview} className={sheetView ? "hidden" : "block w-full"}
            style={{ touchAction: showPhotoControls ? "none" : "auto", cursor: showPhotoControls ? dragging ? "grabbing" : "grab" : "default" }}
            onPointerDown={e => {
              if (!showPhotoControls || e.button !== 0 || drag.current) return;
              const bounds = e.currentTarget.getBoundingClientRect();
              const u = (e.clientX - bounds.left) / bounds.width;
              if (mirror ? u < 0.6 : u > 0.4) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { id: e.pointerId, left: e.clientX, top: e.clientY, x: position.x, y: position.y };
              setDragging(true);
            }}
            onPointerMove={e => {
              const start = drag.current;
              if (!start || start.id !== e.pointerId) return;
              const scale = 1000 / e.currentTarget.getBoundingClientRect().width;
              const clamp = (n: number) => Math.max(-250, Math.min(250, Math.round(n)));
              setPosition({ zoom: position.zoom, x: clamp(start.x + (e.clientX - start.left) * scale),
                y: clamp(start.y + (e.clientY - start.top) * scale) });
            }}
            onLostPointerCapture={() => { drag.current = null; setDragging(false); }}/>
          {sheetView && pageCount > 1 && <div className="flex items-center justify-center gap-3">
            <button className="small-action" disabled={!page} onClick={()=>setPage(page-1)}>← {t("Previous","පෙර","முந்தைய")}</button>
            <b aria-live="polite">A4 · {page+1} / {pageCount}</b>
            <button className="small-action" disabled={page+1>=pageCount} onClick={()=>setPage(page+1)}>{t("Next","ඊළඟ","அடுத்து")} →</button>
          </div>}
          <canvas ref={sheet} className={sheetView ? "mx-auto block w-full max-w-md border bg-white p-3" : "hidden"}/>
        </div>
        <div className="soft-card space-y-3 p-4">
          <h2 className="font-bold">{t("Student badge templates", "ශිෂ්‍ය ලේබල් මෝස්තර", "மாணவர் ஸ்டிக்கர் வடிவங்கள்")}</h2>
          <div ref={badgeGallery} className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {badgeTemplates.map(template => <button key={template.id} type="button" aria-pressed={current.badgeTemplate === template.id}
              className={`rounded-xl border-2 p-2 text-left transition hover:shadow-md ${current.badgeTemplate === template.id ? "border-[#397b68] bg-[#f2faf5]" : "border-transparent"}`}
              onClick={() => update({badgeTemplate:template.id,auto:false,plain:false,color:""})}>
              <canvas width={400} height={240} className="block w-full rounded-md"/>
              <span className="mt-2 block text-xs font-semibold">{template.id === "classic"
                ? t("Classic", "සම්භාව්‍ය", "செம்மையான")
                : template.id === "navy" ? t("Navy", "නිල් පාසල්", "நீலப் பள்ளி")
                : template.id === "mint" ? t("Mint", "කොළ", "பச்சை")
                : template.id === "rose" ? t("Rose", "රෝස", "ரோஜா")
                : template.id === "gold" ? t("Gold", "රන්", "தங்கம்")
                : t("Sinhala emblem", "සිංහල ලාංඡනය", "சிங்களச் சின்னம்")}</span>
            </button>)}
          </div>
        </div>
        <h2 className="font-bold">{t("Designs", "මෝස්තර", "வடிவங்கள்")} · {themes.length + 1}</h2>
        <div ref={gallery} className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {themes.map(([color], index) => <button key={color} aria-label={t("Design", "මෝස්තරය", "வடிவம்") + " " + (index + 1)} aria-pressed={!current.badgeTemplate && !current.auto && !current.plain && theme === index}
            className="rounded-xl border-2 p-1 transition hover:shadow-md" style={{borderColor: !current.badgeTemplate && !current.auto && !current.plain && theme === index ? color : "transparent"}}
            onClick={() => update({theme: index, color: "", plain: false, auto:false, badgeTemplate:undefined})}><canvas width={400} height={216} className="block w-full"/></button>)}
          <button type="button" aria-label={t("Sinhala emblem", "සිංහල ලාංඡනය", "சிங்களச் சின்னம்")} aria-pressed={current.badgeTemplate === "sinhala"}
            className={`rounded-xl border-2 p-1 text-left transition hover:shadow-md ${current.badgeTemplate === "sinhala" ? "border-[#397b68] bg-[#f2faf5]" : "border-transparent"}`}
            onClick={() => update({badgeTemplate:"sinhala",auto:false,plain:false,color:""})}>
            <canvas width={400} height={240} className="block w-full rounded-md"/>
            <span className="mt-1 block px-1 text-xs font-semibold">{t("Sinhala emblem", "සිංහල ලාංඡනය", "சிங்களச் சின்னம்")}</span>
          </button>
        </div>
      </section>
    </div>
  </div>;
}
