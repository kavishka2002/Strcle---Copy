"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Download, ImagePlus, Printer, RotateCcw, Save, Undo2, Redo2 } from "lucide-react";
import { alphabetTemplates, englishAlphabet, sinhalaAlphabet, type AlphabetEntry, type AlphabetLanguage } from "@/data/alphabet-picture-cards";
import { printCurrentPage, saveCurrentPagePdf } from "@/lib/print-page";

const key = "paperbloom-alphabet-designs";
const source = (language: AlphabetLanguage) => language === "si" ? sinhalaAlphabet : englishAlphabet;
export function AlphabetPictureCards() {
  const [language, setLanguage] = useState<AlphabetLanguage>("si");
  const [selected, setSelected] = useState<string[]>([sinhalaAlphabet[0].letter]);
  const [template, setTemplate] = useState<string>(alphabetTemplates[0]);
  const [entryIndex, setEntryIndex] = useState(0);
  const [entries, setEntries] = useState<Record<string, AlphabetEntry>>({});
  const [open, setOpen] = useState<string | null>("design");
  const [saved, setSaved] = useState<string[]>([]);
  const [history, setHistory] = useState<Record<string, AlphabetEntry>[]>([]);
  const [future, setFuture] = useState<Record<string, AlphabetEntry>[]>([]);
  const letters = source(language);
  const current = entries[letters[entryIndex]?.letter] ?? letters[entryIndex] ?? letters[0];
  const pictureLibrary = useMemo(() => Array.from(new Set(letters.flatMap(item => item.icons))), [letters]);
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem(key) || "[]")); } catch {} }, []);
  useEffect(() => { setEntryIndex(0); setSelected([source(language)[0].letter]); }, [language]);
  const update = (next: AlphabetEntry) => { setHistory(h => [...h.slice(-19), entries]); setFuture([]); setEntries(e => ({ ...e, [next.letter]: next })); };
  const toggle = (letter: string) => setSelected(s => s.includes(letter) ? s.filter(x => x !== letter) : [...s, letter]);
  const save = () => { const next = [...saved.filter(x => x !== template), template]; setSaved(next); localStorage.setItem(key, JSON.stringify(next)); };
  const print = async (pdf = false) => { if (pdf) await saveCurrentPagePdf(`alphabet-picture-cards-${language}`, { paperSize: "A4", orientation: "landscape" }); else await printCurrentPage({ paperSize: "A4", orientation: "landscape" }); };
  const cards = useMemo(() => letters.filter(l => selected.includes(l.letter)).map(l => entries[l.letter] ?? l), [letters, selected, entries]);
  return <div className="alphabet-module">
    <div className="alphabet-header"><div><div className="eyebrow">PAPERBLOOM LEARNING STUDIO</div><h1>Alphabet Picture Cards <span>අකුරු හා පින්තූර</span></h1><p>Create gentle, print-ready learning cards in three simple steps.</p></div><div className="alphabet-actions"><button className="secondary-button" onClick={() => void print()}><Printer size={16}/> Print</button><button className="primary-button" onClick={() => void print(true)}><Download size={16}/> Save PDF</button></div></div>
    <div className="alphabet-steps"><b>1 Select language & letters</b><b>2 Choose a design</b><b>3 Preview, print or save</b></div>
    <section className="alphabet-panel"><div className="alphabet-tabs">{([["si", "Sinhala Alphabet", "සිංහල අකුරු"], ["en", "English Alphabet", "A–Z"], ["custom", "Custom Picture Cards", ""]] as const).map(([id, label, sub]) => <button className={language === id ? "active" : ""} key={id} onClick={() => id !== "custom" && setLanguage(id)}>{label}<small>{sub}</small></button>)}</div><div className="alphabet-letter-picker"><button onClick={() => setSelected(letters.map(l => l.letter))}>Select all</button>{letters.map((l, i) => <button key={l.letter} className={selected.includes(l.letter) ? "selected" : ""} onClick={() => { toggle(l.letter); setEntryIndex(i); }}>{l.letter}</button>)}</div></section>
    <div className="alphabet-workspace"><section className="alphabet-preview"><div className="preview-toolbar"><b>Live preview · {selected.length} card{selected.length === 1 ? "" : "s"}</b><span>{template}</span></div><div className={`alphabet-sheet template-${template.toLowerCase().replaceAll(" ", "-")}`}>{cards.length ? cards.map(card => <article className="alphabet-card" key={card.letter}><div className="alphabet-pictures">{card.icons.slice(0, 2).map((icon, i) => <div key={i}><span>{icon}</span><Word word={card.words[i]}/></div>)}</div><div className="alphabet-round">{card.letter}</div><div className="alphabet-pictures">{card.icons.slice(2, 4).map((icon, i) => <div key={i}><span>{icon}</span><Word word={card.words[i + 2]}/></div>)}</div></article>) : <div className="empty-strip">Choose at least one letter.</div>}</div></section>
      <aside className="alphabet-settings">{[["design", "Template & paper"], ["words", "Edit words"], ["style", "Colours & sizes"], ["assets", "Picture library"]].map(([id, label]) => <div className="alphabet-setting" key={id}><button onClick={() => setOpen(open === id ? null : id)}><span>{label}</span><ChevronDown size={15}/></button>{open === id && id === "design" && <div className="setting-body"><label>Template<select value={template} onChange={e => setTemplate(e.target.value)}>{alphabetTemplates.map(t => <option key={t}>{t}</option>)}</select></label><label>Cards per A4<select><option>4 Cards per A4</option><option>2 Cards per A4</option><option>6 Cards per A4</option><option>8 Cards per A4</option></select></label><label><input type="checkbox" defaultChecked/> Dotted cutting border</label><label><input type="checkbox" defaultChecked/> Rounded corners</label><button className="small-action" onClick={save}><Save size={14}/> Save design</button></div>}{open === id && id === "words" && <div className="setting-body"><p>Editing: <b>{current?.letter}</b></p>{current?.words.map((word, i) => <input key={i} value={word} onChange={e => update({ ...current, words: current.words.map((w, j) => j === i ? e.target.value : w) })}/>)}</div>}{open === id && id === "style" && <div className="setting-body"><label>Letter size<input type="range" min="32" max="100" defaultValue="68"/></label><label>Background<input type="color" defaultValue="#fffdf8"/></label><label>Highlight colour<input type="color" defaultValue="#d85a58"/></label><button className="small-action" onClick={() => { setEntries({}); setHistory([]); setFuture([]); }}><RotateCcw size={14}/> Reset to default</button></div>}{open === id && id === "assets" && <div className="setting-body"><p>Built-in offline picture library · {current?.icons.length || 0} pictures</p><button className="small-action"><ImagePlus size={14}/> Add your own picture</button></div>}</div>)}</aside></div>
    <div className="alphabet-footer"><button className="secondary-button" disabled={!history.length} onClick={() => { const previous = history.at(-1)!; setFuture(f => [...f, entries]); setEntries(previous); setHistory(h => h.slice(0, -1)); }}><Undo2 size={15}/> Undo</button><button className="secondary-button" disabled={!future.length} onClick={() => { const next = future.at(-1)!; setHistory(h => [...h, entries]); setEntries(next); setFuture(f => f.slice(0, -1)); }}><Redo2 size={15}/> Redo</button><span>Offline-ready · Sinhala Unicode supported · {saved.length} saved design{saved.length === 1 ? "" : "s"}</span></div>
    <div className="alphabet-picture-manager"><b>Pictures for {current?.letter}</b><div>{current?.icons.map((icon, i) => <button type="button" key={`${icon}-${i}`} title="Remove picture" onClick={() => update({ ...current, icons: current.icons.filter((_, index) => index !== i), words: current.words.filter((_, index) => index !== i) })}>{icon} ×</button>)}{pictureLibrary.slice(0, 8).map((icon, i) => <button type="button" key={`add-${icon}-${i}`} title="Add picture" onClick={() => update({ ...current, icons: [...current.icons, icon], words: [...current.words, "Picture"] })}>+{icon}</button>)}</div></div>
  </div>;
}
function firstSinhalaGrapheme(word: string) {
  const chars = Array.from(word.normalize("NFC"));
  if (!chars.length) return ["", ""] as const;
  let split = 1;
  while (split < chars.length && /[\u0DCA-\u0DFF\u200D]/u.test(chars[split])) split += 1;
  return [chars.slice(0, split).join(""), chars.slice(split).join("")] as const;
}
function Word({ word }: { word: string }) {
  const [first, rest] = firstSinhalaGrapheme(word);
  return <small lang="si"><em>{first}</em>{rest}</small>;
}
