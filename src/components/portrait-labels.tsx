"use client";

import { useCallback, useMemo, useEffect, useRef, useState } from "react";
import { ImagePlus, Printer, RotateCcw } from "lucide-react";
import { cutout, readPortrait } from "@/lib/portrait-cutout";
import { mascot, paintLabel, paintSheet, themes } from "@/lib/portrait-art";
import { printCurrentPage } from "@/lib/print-page";
import { LabelInput } from "./label-input";
import { portraitText, type PortraitTyping } from "@/lib/sinhala";
import { portraitGrade, portraitSubject } from "@/lib/portrait-subject";
import type { SubjectOption } from "@/lib/subject-presets";
import { getSubjectCardCatalog, subjectCardSubjects, subjectCardLabel } from "@/data/subject-card-templates";

const artworkUrls = [
  ...themes.map((_, i) => mascot(i)),
  ...subjectCardSubjects.map(item => "/stickers/subject-cards/" + item.id + "-emblem.webp")
];
const mediums = { si: "Sinhala", en: "English", ta: "Tamil" } as const;
const fonts = ["Nunito", "Noto Sans Sinhala", "Abhaya Libre", "Gemunu Libre", "Yaldevi", "Noto Sans Tamil", "Arial"];
const newGroup = { auto: true, placement: "auto", subject: "blank", custom: "", copies: 1, theme: 0, color: "",
  plain: false, background: "#ffffff", ink: "#152047", font: "Nunito", size: 32, bold: true, title: "", border: true };
const initial = { zoom: 1, x: 0, y: 0 };
const fields = {
  si: ["නම", "විෂය", "පාසල", "ශ්‍රේණිය"],
  en: ["Name", "Subject", "School", "Grade"],
  ta: ["பெயர்", "பாடம்", "பாடசாலை", "தரம்"]
};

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
  const catalog = useMemo(() => getSubjectCardCatalog(options), [options]);
  const subjects = useMemo(() => new Map(catalog.map(item => [item.id, subjectCardLabel(item, mediums[language])])), [language, catalog]);
  const update = (patch: Partial<typeof newGroup>) => {
    if (patch.subject !== undefined || patch.copies !== undefined) setStarter(false);
    setGroups(previous => previous.map((group, i) => i === active ? { ...group, ...patch } : group));
  };
  const add = (subject: string, text = "") => {
    if (total >= 10) return;
    const next = { ...current, subject, custom: text, copies: 1, title: "" };
    setGroups(starter ? [next] : [...groups, next]);
    setActive(starter ? 0 : groups.length);
    setStarter(false);
    setSheetView(false);
  };
  const discard = (index: number) => {
    if (groups.length === 1) {
      setGroups([{ ...current, subject: "blank", custom: "", copies: 1 }]);
      setStarter(true);
    } else {
      setGroups(groups.filter((_, i) => i !== index));
      setActive(index < active ? active - 1 : Math.min(active, groups.length - 2));
    }
  };
  const drag = useRef<{ id: number; left: number; top: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [grade, setGrade] = useState("2");
  const [division, setDivision] = useState("");
  const [customGrade, setCustomGrade] = useState("");
  const [values, setValues] = useState(["", "", ""]);
  const [position, setPosition] = useState(initial);
  const [mirror, setMirror] = useState(false);
  const [original, setOriginal] = useState<HTMLCanvasElement>();
  const [portrait, setPortrait] = useState<HTMLCanvasElement>();
  const [remove, setRemove] = useState(true);
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);

  const [sheetView, setSheetView] = useState(false);
  const [error, setError] = useState("");
  const [art, setArt] = useState<HTMLImageElement[]>([]);
  const preview = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLCanvasElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const photo = remove && portrait ? portrait : original;
  const needsPhoto = !photo && groups.some(group => !group.plain);
  const heading = portraitGrade(grade, division, customGrade, t("Grade " + grade, grade + " වසර", "தரம் " + grade));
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
    const name = group.subject === "custom" ? typed(group.custom) : subjects.get(group.subject) ?? "";
    const match = portraitSubject(group.subject, name, group.auto && !group.plain,
      group.placement !== "top", typed(group.title), heading, group.placement === "bottom");
    return {
      ...group, title: match.heading, grade: heading, labels: fields[language],
      theme: match.theme ?? group.theme, color: group.color || match.color || "",
      artwork: match.index < 0 ? group.theme : themes.length + match.index,
      values: [typed(values[0]), name, typed(values[2])],
      omitSubject: match.omitSubject, gradeOnTop: match.gradeOnTop, photo, mirror, ...position
    };
  }, [heading, language, values, subjects, photo, mirror, position, typed]);
  const renderSheet = useCallback((paper: HTMLCanvasElement) => {
    paintSheet(paper, starter ? [] : groups.map(group => {
      const label = document.createElement("canvas");
      const settings = settingsFor(group);
      paintLabel(label, settings, art[settings.artwork], 1128);
      return { label, copies: group.copies };
    }));
  }, [art, groups, settingsFor, starter]);
  useEffect(() => {
    if (!art.length || !preview.current || !sheet.current) return;
    const settings = settingsFor(current);
    paintLabel(preview.current, settings, art[settings.artwork]);
    if (dragging) return;
    if (sheetView) renderSheet(sheet.current);
    gallery.current?.querySelectorAll("canvas").forEach((canvas, index) => {
      paintLabel(canvas, { ...settings, plain: false, theme: index, color: "" }, art[index], 400);
    });
  }, [art, current, dragging, renderSheet, settingsFor, sheetView, theme]);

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
    if (!sheet.current || starter || needsPhoto || busy || printing || dragging) return;
    setPrinting(true);
    const paper = document.createElement("div");
    paper.className = "coloring-sheet-print-root";
    try {
      renderSheet(sheet.current);
      const image = new Image();
      image.src = sheet.current.toDataURL();
      await image.decode();
      paper.append(image); document.body.append(paper);
      document.documentElement.classList.add("coloring-sheet-print-mode");
      await printCurrentPage({ paperSize: "A4", orientation: "portrait" });
    } catch { setError(t("Printing failed.", "මුද්‍රණය අසාර්ථකයි.", "அச்சிட முடியவில்லை.")); }
    finally {
      document.documentElement.classList.remove("coloring-sheet-print-mode");
      paper.remove(); setPrinting(false);
    }
  }
  return <div translate="no" className="mx-auto max-w-6xl space-y-5">
    <h1 className="page-title">{t("Photo labels", "ඡායාරූප ස්ටිකර්", "புகைப்பட ஸ்டிக்கர்கள்")}</h1>
    <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <section className="soft-card space-y-4 p-4">
        <label className="primary-button w-full cursor-pointer justify-center">
          <ImagePlus size={17}/>{busy ? t("Removing background…", "පසුබිම ඉවත් කරමින්…", "பின்னணி நீக்கப்படுகிறது…") : t("Choose photo", "ඡායාරූපය තෝරන්න", "படத்தைத் தேர்வு செய்")}
          <input className="sr-only" disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
            const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file);
          }}/>
        </label>
        <p className="text-xs leading-5">{t("Background removal runs on this device. Leave fields empty for dotted lines.", "පසුබිම මෙම උපාංගයේම ඉවත් වේ. තිත් ඉරි සඳහා විස්තර හිස්ව තබන්න.", "இந்தச் சாதனத்திலேயே பின்னணி நீக்கப்படும். புள்ளிக் கோடுகளுக்கு விவரங்களை வெறுமையாக விடவும்.")}</p>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        {portrait && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remove} onChange={e => setRemove(e.target.checked)}/>{t("Remove background", "පසුබිම ඉවත් කරන්න", "பின்னணியை நீக்கு")}</label>}
        <label className="field-label block">{t("Medium", "මාධ්‍යය", "மொழிமூலம்")}
          <select className="text-input mt-1" value={language} onChange={e => setOverride(e.target.value as keyof typeof fields)}>
            <option value="si">සිංහල</option><option value="en">English</option><option value="ta">தமிழ்</option>
          </select>
        </label>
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
        <label className="field-label block">{t("Class / Division", "පන්ති අංශය", "வகுப்புப் பிரிவு")}
          <select className="text-input mt-1" value={division} onChange={e => setDivision(e.target.value)}>
            <option value="">{t("Grade only", "ශ්‍රේණිය පමණයි", "தரம் மட்டும்")}</option>
            {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", letter => <option key={letter} value={letter}>{grade}-{letter}</option>)}
            <option value="custom">{t("Custom class", "කැමති පන්තියක් ලියන්න", "வகுப்பை உள்ளிடு")}</option>
          </select>
          {division === "custom" && <input className="text-input mt-1" placeholder={grade + " - Rose"} value={customGrade} onChange={e => setCustomGrade(e.target.value)}/>}
        </label>
        {values.map((value, i) => i === 1 ? null : <label key={i} className="field-label block">{fields[language][i]}
          <LabelInput className="text-input mt-1" lang={language} mode={mode} raw={value} onValue={text => setValues(values.map((v, j) => i === j ? text : v))}/>
        </label>)}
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
          <LabelInput mode={mode} className="text-input mt-1" lang={language} placeholder={settingsFor({...current, title: ""}).title} raw={current.title} onValue={title => update({title})}/>
        </label>
        <details className="space-y-3">
          <summary className="cursor-pointer text-sm font-bold">{t("Text and colours", "අකුරු සහ පාට", "எழுத்தும் நிறங்களும்")}</summary>
          <label className="field-label block">{t("Font", "අකුරු රටාව", "எழுத்துரு")}
            <select className="text-input mt-1" value={current.font} onChange={e => update({font: e.target.value})}>
              {fonts.map(font => <option key={font}>{font}</option>)}
            </select>
          </label>
          <label className="field-label block">{t("Text size", "අකුරු ප්‍රමාණය", "எழுத்தளவு")} · {current.size}
            <input className="block w-full" type="range" min={20} max={48} value={current.size} onChange={e => update({size: Number(e.target.value)})}/>
          </label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={current.bold} onChange={e => update({bold:e.target.checked})}/>{t("Bold", "තද අකුරු", "தடித்த எழுத்து")}</label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={current.border} onChange={e => update({border:e.target.checked})}/>{t("Border", "රාමුව", "விளிம்பு")}</label>
          <label className="flex justify-between text-sm">{t("Text colour", "අකුරුවල පාට", "எழுத்து நிறம்")}<input type="color" value={current.ink} onChange={e => update({ink:e.target.value})}/></label>
          {current.plain && <label className="flex justify-between text-sm">{t("Background", "පසුබිම", "பின்னணி")}<input type="color" value={current.background} onChange={e => update({background:e.target.value})}/></label>}
        <label className="flex items-center justify-between gap-2 text-sm">{t("Label colour", "ස්ටිකරයේ පාට", "ஸ்டிக்கர் நிறம்")}
          <input type="color" value={settingsFor(current).color || (current.plain ? "#111111" : themes[theme][0])} onChange={e => update({ color: e.target.value })}/>
        </label>
        </details>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mirror} onChange={e => setMirror(e.target.checked)}/>{t("Photo on right", "ඡායාරූපය දකුණට", "படம் வலப்புறம்")}</label>
        {photo && <>
          {(["zoom", "x", "y"] as const).map((key, i) => <label key={key} className="field-label block">
            {[t("Zoom", "විශාලනය", "அளவு"), t("Horizontal", "වම / දකුණ", "இடம் / வலம்"), t("Vertical", "ඉහළ / පහළ", "மேல் / கீழ்")][i]}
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
            <strong>{t("Labels on this sheet", "මේ කොළයේ ස්ටිකර්", "இந்தத் தாளிலுள்ள ஸ்டிக்கர்கள்")}</strong>
            <b>{total} / 10</b>
          </div>
          <div className="flex flex-wrap gap-2">
            {starter && <p className="text-xs">{t("Choose subjects below, or add a label without a subject.", "පහතින් විෂයන් තෝරන්න හෝ විෂය නැති ස්ටිකරයක් එක් කරන්න.", "பாடங்களைத் தேர்வு செய்யவும் அல்லது பாடமின்றி ஒரு ஸ்டிக்கரைச் சேர்க்கவும்.")}</p>}
            {!starter && groups.map((group, i) => <button key={i} type="button" aria-pressed={i === active}
              className={`subject-pill ${active === i ? "chosen" : ""}`} onClick={() => { setActive(i); setSheetView(false); }}>
              <span className="inline-block h-3 w-3 rounded-full" style={{background: settingsFor(group).color || (group.plain ? "#111111" : themes[group.theme][0])}}/> {i + 1}. {
                group.subject === "none" ? t("No subject", "විෂය නැතිව", "பாடம் இல்லாமல்")
                : group.subject === "blank" ? t("Blank line", "හිස් ඉර", "வெற்றுக் கோடு")
                : subjects.get(group.subject) || typed(group.custom) || fields[language][1]} × {group.copies}
            </button>)}
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="field-label min-w-36 flex-1">{fields[language][1]}
              <select className="text-input mt-1" value={starter ? "" : current.subject} onChange={e => update({ subject: e.target.value })}>
                {starter && <option value="" disabled>{t("Choose a subject", "විෂය තෝරන්න", "பாடத்தைத் தேர்வு செய்")}</option>}
                <option value="blank">{t("Blank subject line", "විෂයට හිස් ඉරක්", "பாடத்திற்கான வெற்றுக் கோடு")}</option>
                <option value="none">{t("No subject row", "විෂය පේළිය නැතිව", "பாட வரி இல்லாமல்")}</option>
                <option value="custom">{t("Type a subject", "විෂයක් ලියන්න", "பாடத்தை உள்ளிடு")}</option>
                {[...subjects].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label className="field-label">{t("Copies", "පිටපත්", "பிரதிகள்")}
              <select className="text-input mt-1" disabled={starter} value={current.copies} onChange={e => update({copies: Number(e.target.value)})}>
                {Array.from({length: starter ? 1 : 10 - total + current.copies}, (_, i) => <option key={i}>{i + 1}</option>)}
              </select>
            </label>
            {!starter && <button className="secondary-button" onClick={() => discard(active)}>{t("Remove", "ඉවත් කරන්න", "நீக்கு")}</button>}
          </div>
          {current.subject === "custom" && <LabelInput mode={mode} className="text-input" lang={language} placeholder={fields[language][1]}
            raw={current.custom} onValue={custom => update({custom})}/>}
          <div className="flex flex-wrap gap-2">
            <button className="small-action" disabled={total >= 10} onClick={() => add("none")}>+ {t("Without subject", "විෂය නැතිව", "பாடமின்றி")}</button>
            <button className="small-action" disabled={total >= 10} onClick={() => add("blank")}>+ {t("Blank subject line", "විෂයට හිස් ඉරක්", "பாடத்திற்கான வெற்றுக் கோடு")}</button>
          </div>
          <details className="space-y-3" open>
            <summary className="cursor-pointer text-sm font-bold">{t("Select multiple subjects", "විෂයන් කිහිපයක් තෝරන්න", "பல பாடங்களைத் தேர்வு செய்")}</summary>
            <input type="search" className="text-input" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Search subjects", "විෂය සොයන්න", "பாடங்களைத் தேடு")}/>
            <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {catalog.filter(item => [item.en, item.si, subjects.get(item.id)!].some(label => queries.some(term => label.toLowerCase().includes(term)))).map(item => {
                const selected = groups.findIndex(group => group.subject === item.id);
                return <button type="button" key={item.id} aria-pressed={selected >= 0} disabled={selected < 0 && total >= 10}
                  className={`subject-pill ${selected >= 0 ? "chosen" : ""}`}
                  onClick={() => selected >= 0 ? discard(selected) : add(item.id)}>{selected >= 0 ? "✓ " : ""}{subjects.get(item.id)}</button>;
              })}
            </div>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (custom.trim() && total < 10) { add(onAddSubject(typed(custom.trim()))); setCustom(""); } }}>
              <LabelInput mode={mode} lang={language} className="text-input min-w-0 flex-1" raw={custom} onValue={setCustom}
                placeholder={t("Type a missing subject", "ලැයිස්තුවේ නැති විෂයක්", "புதிய பாடத்தை உள்ளிடு")}/>
              <button type="submit" disabled={!custom.trim() || total >= 10} className="secondary-button">+ {t("Add", "එක් කරන්න", "சேர்")}</button>
            </form>
          </details>
          {total === 10 && <p className="text-xs">{t("Sheet full. Reduce copies to add more.", "කොළය පිරී ඇත. තවත් එක් කිරීමට පිටපත් අඩු කරන්න.", "தாள் நிரம்பியது. பிரதிகளைக் குறைக்கவும்.")}</p>}
          <div className="flex flex-wrap gap-2">
            <button className={`subject-pill ${current.auto && !current.plain ? "chosen" : ""}`} onClick={() => update({auto:true, plain:false, color:"", ink:"#152047"})}>{t("Match subject", "විෂයට ගැළපෙන මෝස්තරය", "பாடத்திற்கேற்ற வடிவம்")}</button>
            <button className={`subject-pill ${!current.auto && !current.plain ? "chosen" : ""}`} onClick={() => update({auto:false, plain:false, color:"", ink:"#152047"})}>{t("Illustrated", "චිත්‍ර සහිත", "படங்களுடன்")}</button>
            <button className={`subject-pill ${current.plain ? "chosen" : ""}`} onClick={() => update({plain:true, background:"#ffffff", color:"#111111", ink:"#111111"})}>{t("Plain white", "සරල සුදු", "வெள்ளை மாதிரி")}</button>
            {groups.length > 1 && <button className="small-action" onClick={() => setGroups(groups.map(group => ({
              ...current, subject: group.subject, custom: group.custom, copies: group.copies
            })))}>{t("Apply design to all", "මෝස්තරය සියල්ලට යොදන්න", "அனைத்திற்கும் வடிவத்தைப் பயன்படுத்து")}</button>}
          </div>
        </div>
        <div className="soft-card space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button className="secondary-button" onClick={() => setSheetView(!sheetView)}>{sheetView ? t("Single label", "තනි ස්ටිකරය", "ஒரு ஸ்டிக்கர்") : t("Preview A4", "A4 පෙරදසුන", "A4 முன்னோட்டம்")}</button>

            <button className="primary-button" data-paid-feature disabled={starter || needsPhoto || !art.length || busy || printing || dragging} onClick={() => void print()}><Printer size={16}/>{t("Print A4", "A4 මුද්‍රණය", "A4 அச்சிடு")}</button>
          </div>
          {photo && !sheetView && <p className="text-xs">{t("Drag the photo to reposition it.", "ඡායාරූපය අල්ලා කැමති තැනට අදින්න.", "படத்தை இழுத்து நகர்த்தவும்.")}</p>}
          <canvas ref={preview} className={sheetView ? "hidden" : "block w-full"}
            style={{ touchAction: photo ? "none" : "auto", cursor: photo ? dragging ? "grabbing" : "grab" : "default" }}
            onPointerDown={e => {
              if (!photo || e.button !== 0 || drag.current) return;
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
          <canvas ref={sheet} className={sheetView ? "mx-auto block w-full max-w-md border bg-white p-3" : "hidden"}/>
        </div>
        <h2 className="font-bold">{t("Designs", "මෝස්තර", "வடிவங்கள்")} · {themes.length}</h2>
        <div ref={gallery} className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {themes.map(([color], index) => <button key={color} aria-label={t("Design", "මෝස්තරය", "வடிவம்") + " " + (index + 1)} aria-pressed={!current.auto && !current.plain && theme === index}
            className="rounded-xl border-2 p-1 transition hover:shadow-md" style={{borderColor: !current.auto && !current.plain && theme === index ? color : "transparent"}}
            onClick={() => update({theme: index, color: "", plain: false, auto:false})}><canvas width={400} height={216} className="block w-full"/></button>)}
        </div>
      </section>
    </div>
  </div>;
}
