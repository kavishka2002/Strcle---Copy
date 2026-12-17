"use client";

import { BookOpen, Download, Leaf, Maximize2, Printer, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { translateUiText, useAppLanguage } from "@/components/app-language";
import { useTrialAccess } from "@/components/trial-access";
import { findEnvironmentSheets, type EnvironmentSheet, type PictureSheetFilter } from "@/lib/environment-sheets";
import { printCurrentPage } from "@/lib/print-page";
import { initializeSinglish, transliterateSinglish } from "@/lib/sinhala";

const PAGE_SIZE = 24;

export function ColoringSheetLibrary() {
  const { language } = useAppLanguage();
  const trial = useTrialAccess();
  const sinhala = language === "si";
  const tr = (en: string, si: string) => sinhala ? si : translateUiText(en, language);
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState<PictureSheetFilter>(0);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [singlishReady, setSinglishReady] = useState(false);
  const [selected, setSelected] = useState<EnvironmentSheet | null>(null);
  const [printing, setPrinting] = useState<EnvironmentSheet | null>(null);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const printLock = useRef(false);

  useEffect(() => {
    let active = true;
    void initializeSinglish().then(() => {
      if (active) setSinglishReady(true);
    }).catch(cause => console.error("Could not load Singlish search.", cause));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (selected && element && !element.open) element.showModal();
  }, [selected]);

  const results = useMemo(() => findEnvironmentSheets(
    query, grade, singlishReady ? transliterateSinglish(query) : ""
  ), [grade, query, singlishReady]);

  const updateQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
  };

  const original = (sheet: EnvironmentSheet) => "/api/picture-sheet?file=" + encodeURIComponent(sheet.image.slice(1));
  const saveSheet = async (sheet: EnvironmentSheet) => {
    if (printLock.current) return;
    printLock.current = true;
    setError("");
    try {
      const response = await fetch(original(sheet));
      if (!response.ok) throw new Error("Sheet unavailable");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = sheet.sinhala + ".webp";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      setError(tr("Could not save. Check your connection and retry.", "අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න."));
    } finally { printLock.current = false; }
  };

  const printSheet = async (sheet: EnvironmentSheet) => {
    if (printLock.current) return;
    printLock.current = true;
    setPrinting(sheet);
    setError("");
    const image = new window.Image();
    const paper = document.createElement("div");
    paper.className = sheet.landscape ? "coloring-sheet-print-root landscape" : "coloring-sheet-print-root";
    try {
      image.src = original(sheet);
      await image.decode();
      paper.append(image);
      document.body.append(paper);
      document.documentElement.classList.add("coloring-sheet-print-mode");
      await printCurrentPage({ paperSize: "A4", orientation: sheet.landscape ? "landscape" : "portrait" });
    } catch (cause) {
      console.error("Could not print the environment sheet.", cause);
      setError(tr("Could not print this sheet. Please try again.", "මෙම පත්‍රය මුද්‍රණය කළ නොහැකි විය. නැවත උත්සාහ කරන්න."));
    } finally {
      document.documentElement.classList.remove("coloring-sheet-print-mode");
      paper.remove();
      printLock.current = false;
      setPrinting(null);
    }
  };

  const gradeLabel = (value: number) => language === "ta" ? `தரம் ${value}` : tr(`Grade ${value}`, `${value} ශ්‍රේණිය`);
  const additionalLabel = tr("Additional pictures", "අමතර පින්තූර");
  const collectionLabel = (sheet: EnvironmentSheet) => sheet.grade === null ? additionalLabel : gradeLabel(sheet.grade);
  const sheetName = (sheet: EnvironmentSheet) => tr(sheet.english, sheet.sinhala);
  const lessonName = (sheet: EnvironmentSheet) => tr(sheet.lessonEnglish, sheet.lesson);

  const printButton = (sheet: EnvironmentSheet) => <button
    type="button" className="env-action env-action-primary" data-paid-feature
    disabled={printing !== null} onClick={() => void printSheet(sheet)}
  >
    <Printer size={16} aria-hidden="true"/>
    {printing?.id === sheet.id ? tr("Preparing…", "සූදානම් කරමින්…") : tr("Print sheet", "පත්‍රය මුද්‍රණය කරන්න")}
  </button>;

  return <div className="environment-library">
    <section className="env-hero">
      <div className="env-hero-content">
        <span className="env-hero-icon"><Leaf size={23} aria-hidden="true"/></span>
        <h1>{tr("Environment picture sheets", "පරිසරය පින්තූර පත්‍ර")}</h1>
        <p>{tr(
          "Find a picture sheet by lesson or title and print the one you need.",
          "පාඩම හෝ මාතෘකාව අනුව පින්තූර පත්‍රයක් සොයා මුද්‍රණය කරන්න."
        )}</p>
        <div className="env-search">
          <Search size={20} aria-hidden="true"/>
          <input type="search" data-trial-allow aria-label={tr("Search by lesson or sheet", "පාඩමේ හෝ පත්‍රයේ නම සොයන්න")}
            placeholder={tr("Search by lesson or sheet name", "පාඩම හෝ පත්‍රය සොයන්න")}
            value={query} onChange={event => updateQuery(event.target.value)}/>
          {query && <button type="button" data-trial-allow className="env-icon-button"
            aria-label={tr("Clear search", "සෙවුම මකන්න")} onClick={() => updateQuery("")}><X size={19}/></button>}
        </div>
      </div>
      <div className="env-hero-art" aria-hidden="true">
        {[["3", "28"], ["4", "66"], ["1", "51"]].map(([artGrade, page]) =>
          <Image key={page} src={`/environment-sheets/${artGrade}/${page}-preview.webp`} alt=""
            width={164} height={232} unoptimized/>
        )}
      </div>
    </section>

    <div className="env-toolbar">
      <div className="env-grades" role="group" aria-label={tr("Filter picture sheets", "පින්තූර පත්‍ර පෙරහන් කරන්න")}>
        {([0, 1, 2, 3, 4, "additional"] as const).map(value => <button type="button" key={value} data-trial-allow aria-pressed={grade === value}
          onClick={() => { setGrade(value); setLimit(PAGE_SIZE); }}>
          {value === "additional" ? additionalLabel : value ? gradeLabel(value) : tr("All sheets", "සියලු පත්‍ර")}
        </button>)}
      </div>
      <p className="env-count" role="status">{language === "ta" ? `${results.length} படத் தாள்கள்` : tr(
        `${results.length} picture ${results.length === 1 ? "sheet" : "sheets"}`, `පින්තූර පත්‍ර ${results.length}`
      )}</p>
    </div>
    {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    {results.length ? <div className="env-gallery">
      {results.slice(0, limit).map(sheet => <article className="env-card" data-grade={sheet.grade ?? "additional"} key={sheet.id}>
        <button type="button" className="env-card-image env-preview-stage" data-trial-allow
          aria-label={`${tr("Preview", "බලන්න")} · ${sheetName(sheet)}`} onClick={() => setSelected(sheet)}
        >
          <span className="env-grade-label">{collectionLabel(sheet)}</span>
          <Image src={sheet.thumbnail} alt="" width={248} height={350} unoptimized/>
          <span className="env-enlarge"><Maximize2 size={16} aria-hidden="true"/></span>
        </button>
        <div className="env-card-content">
          {sheet.grade !== null && <p>{lessonName(sheet)}</p>}
          <h2>{sheetName(sheet)}</h2>
          <div className="env-card-actions">
            <button type="button" className="env-action" data-trial-allow onClick={() => setSelected(sheet)}>
              <BookOpen size={16} aria-hidden="true"/>{tr("Preview", "බලන්න")}
            </button>
            {printButton(sheet)}
          </div>
        </div>
      </article>)}
    </div> : <div className="env-empty">
      <Search size={26} aria-hidden="true"/>
      <h2>{tr("No picture sheets found", "ගැළපෙන පින්තූර පත්‍ර හමු නොවීය")}</h2>
      <button type="button" className="env-action" data-trial-allow onClick={() => { setGrade(0); updateQuery(""); }}>
        {tr("Clear filters", "සෙවුම මකන්න")}
      </button>
    </div>}
    {limit < results.length && <button type="button" className="env-action env-more" data-trial-allow onClick={() => setLimit(limit + PAGE_SIZE)}>
      {tr("Show more sheets", "තවත් පත්‍ර බලන්න")}
    </button>}

    <dialog ref={dialog} onClose={() => setSelected(null)} aria-labelledby="environment-preview-title"
      className="env-dialog">
      {selected && <>
        <header className="env-dialog-header">
          <div>
            <p className="env-dialog-meta">{collectionLabel(selected)}{selected.grade !== null && ` · ${lessonName(selected)}`}</p>
            <h2 id="environment-preview-title" className="env-dialog-title">{sheetName(selected)}</h2>
          </div>
          <button type="button" className="env-icon-button" data-trial-allow aria-label={tr("Close preview", "පෙරදසුන වසන්න")} onClick={() => dialog.current?.close()}>
            <X size={22}/>
          </button>
        </header>
        <div className="env-dialog-image env-preview-stage">
          <Image src={selected.thumbnail} alt={sheetName(selected)} width={800} height={1132} unoptimized/>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
        {!trial && <div className="env-dialog-actions">
          {printButton(selected)}
          <button type="button" className="env-action" onClick={() => void saveSheet(selected)}>
            <Download size={16} aria-hidden="true"/>{tr("Save sheet", "පත්‍රය සුරකින්න")}
          </button>
        </div>}
      </>}
    </dialog>
  </div>;
}
