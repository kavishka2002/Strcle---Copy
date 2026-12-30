"use client";

import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, Copy, Download, FileImage, Files, Megaphone,
  FileText, FileUser, Flower2, FolderHeart, Heart, Home, ImagePlus, Layers, LayoutGrid, Menu, Minus, Palette, Shapes,
  Plus, Printer, RotateCcw, Save, Search, Settings, Sparkles, Trash2, Upload, WandSparkles, X
} from "lucide-react";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { SinhalaInsert, SinhalaKeys } from "./sinhala-keys";
import { PortraitLabels } from "./portrait-labels";
import { SchoolLabels, SchoolTemplateGallery } from "./school-labels";
import type { SchoolTemplate } from "@/lib/school-label";
import { cutout, readPortrait } from "@/lib/portrait-cutout";
import { adjustStickerRows, stickerRowsFor, stickerEditTargets, sheetSelection } from "@/lib/printing";
import { createStarterAsset, englishBookSubjectOptions, starterArtwork, starterTemplates, writingBooks, languageBooks, schoolSubjectAdditions, subjectPresets } from "@/data/templates";
import { photoStickerAssets, photoStickerTemplates } from "@/data/photo-sticker-templates";
import { getKawaiiPhotoFrame, kawaiiSchoolAssets, kawaiiSchoolTemplateIds, kawaiiSchoolTemplates } from "@/data/kawaii-school-templates";
import {
  cartoonFullTemplates, cartoonSubjectTemplates, createSubjectPrintSet, getPremiumReferencePhotoFrame, illustratedSubjectTemplates, PREMIUM_REFERENCE_COLLECTION, premiumDefaultSubject, premiumReferenceAssetUrls,
  premiumReferenceAlternateBackgrounds, premiumReferenceBackgrounds, premiumReferenceCategories, premiumReferenceCategoryByBackground,
  premiumReferenceCharacters, premiumReferenceTemplateIds, premiumReferenceTemplates, subjectPrintSetLabel, subjectPrintSets
} from "@/data/premium-reference-templates";
import { downloadStickerPng } from "@/lib/sticker-png";
import { stickerFill, stickerTextPaint } from "@/lib/sticker-paint";
import { newDesignTemplateIds, newDesignTemplates } from "@/data/new-templates";
import { customArtworkAssets, customArtworkCoverTemplateIds, customArtworkCoverTemplates, customArtworkTemplateIds, customArtworkTemplates } from "@/data/custom-art-templates";
import { userPictureAssets, userPictureTemplateIds, userPictureTemplates } from "@/data/user-picture-templates";
import { customDesignTemplateIds, customDesignTemplates } from "@/data/custom-design-templates";
import { printableLabelGroupById, printableLabelGroups, printableLabelModeById, printableLabelTemplateIds, printableLabelTemplates, type PrintableLabelGroup } from "@/data/printable-label-templates";
import { CUSTOM_SIZE_ARTWORK_ID, CUSTOM_SIZE_TEMPLATE_ID, customSizeTemplate } from "@/data/custom-size-template";
import { compactPlainStickerText, createDesign, createSubjectDesign, getBlankStickerTextPosition, hasOnlyCustomText, templateFromDesign } from "@/lib/design";
import { plainStickerTemplate } from "@/data/plain-sticker-template";
import { blackAndWhiteLabelTemplateIds, blackAndWhiteLabelTemplates, studentLabelTemplates } from "@/data/black-and-white-label-templates";
import { db, getActiveTenantId, readRecentIds, writeRecentIds } from "@/lib/database";
import { isSupportedCustomSize, measurementToMillimeters, millimetersToMeasurement } from "@/lib/custom-size";
import { arrangeMixedSheets, calculateSheetLayout } from "@/lib/layout";
import { applySubjectTextStyles, createPrintSticker, createStyledPrintSticker, expandPrintSubjectCopies, getPrintSubjectCopies, getPrintSubjects, resizeSticker, resizeStickerSet, resizeTemplateStickers } from "@/lib/printing";
import { englishFonts, fontPreviewText, fontCategories, normalizeFontSelection, resolvedFontWeight, sinhalaFonts, textFontStack } from "@/lib/font-catalog";
import { initializeSinglish, transliterateSinglish, updateLiveTransliterationDraft } from "@/lib/sinhala";
import { cardRowKey, stickerExtraDetails, visibleStickerTexts, getDisplayText, getFittedFontSize, getStickerTextFit } from "@/lib/text-layout";
import { englishGradeLine, formatGradeAndClass, formatGradeForCard, type GradeClassFormat } from "@/lib/grade";
import { addMissingStarterSubjects, SUBJECT_PRESET_VERSION } from "@/lib/subject-presets";
import { schoolSubjectGroups } from "@/data/school-subjects";
import { lessonSubjects, writeInSubject, illustratedLayouts, createSubjectCardCollection, featuredSubjectCardIds, resolveSubjectEntries, getPrimarySubjectCardIds, getSubjectCardCatalog, subjectCardAssetUrls, subjectCardLabel, subjectCardLayouts, subjectCardTemplate, subjectCardTemplates, type SubjectCardLayout } from "@/data/subject-card-templates";
import { circleWriteInTemplate, createFillableSticker, emptyWriteInDetails, writeInAssetUrls, writeInTemplates, type FillableMode } from "@/data/write-in-templates";
import { usesEnglishDetails, isEnglishCardSubject, localizeEnteredSubject, subjectNameForLanguage } from "@/lib/subject-labels";
import { StickerDecoration } from "@/components/sticker-decoration";
import { NewYearBanner } from "@/components/new-year-banner";
import { CustomPrintStudio } from "@/components/custom-print-studio";
import { OlPastPapers } from "@/components/ol-past-papers";
import { GradePapers } from "@/components/grade-papers";
import { ColoringSheetLibrary } from "@/components/coloring-sheet-library";
import { CvBuilder } from "@/components/cv-builder";
import { DocumentLibrary } from "@/components/document-library";
import { A4NoticeLibrary } from "@/components/a4-notice-library";
import { SinhalaHodiya } from "@/components/sinhala-hodiya";
import { WorksheetMaker } from "@/components/worksheet-maker";
import { LanguageToggle, LocalizedUi, ThemeToggle, translateUiText, useAppLanguage } from "@/components/app-language";
import { AppToast } from "@/components/app-toast";
import { DesktopUpdateManager } from "@/components/desktop-update-manager";
import { useAppDialog } from "@/components/app-dialog";
import { useTrialAccess } from "@/components/trial-access";
import { printCurrentPage, saveCurrentPagePdf } from "@/lib/print-page";
import type { CardAdjustment, CardRow, AssetCategory, DesignImage, EnglishFontFamily, ImageAsset, LanguageMode, MeasurementUnit, SinhalaFontFamily, StickerDesign, StickerTemplate, SubjectPhotoLayout, SubjectTextStyles, TextElement, TextInputMode } from "@/types";

import { storyLabels } from "@/data/story-labels";
import { scholarAssets } from "@/data/templates";
import { princessAssets, princessTemplates } from "@/data/princess-templates";
import { PrintArtwork } from "./print-artwork";
import { AlphabetPictureCards } from "./alphabet-picture-cards";

type Section = "Illustrated name stickers" | "Notebook covers" | "Certificates" | "Number plates" | "Home" | "Create sticker" | "Templates" | "Subject-only stickers" | "Subject card designer" | "Photo labels" | "School logo labels" | "Blank & fillable stickers" | "Recent designs" | "Saved designs" | "PNG assets" | "Past Paper Finder" | "Grade 6–9 Papers" | "Picture Colouring Library" | "CV Builder" | "Documents & Forms" | "Kids Learning & Worksheet Maker" | "A4 print studio" | "A4 Notice & Advertisement Templates" | "Sinhala Hodiya" | "Custom Print Studio" | "Settings";
const navGroups: Array<{ label: string; items: Array<{ title: Section; icon: typeof Home }> }> = [
  { label: "Workspace", items: [{ title: "Home", icon: Home }, { title: "Create sticker", icon: Sparkles }, { title: "Templates", icon: LayoutGrid }, { title: "Illustrated name stickers", icon: ImagePlus }, { title: "Notebook covers", icon: BookOpen }, { title: "Subject-only stickers", icon: BookOpen }, { title: "Subject card designer", icon: Palette }, { title: "Photo labels", icon: ImagePlus }, { title: "School logo labels", icon: Shapes }, { title: "Blank & fillable stickers", icon: FileText }, { title: "Certificates", icon: FileText }, { title: "Number plates", icon: Shapes }] },
  { label: "Learning studio", items: [{ title: "Kids Learning & Worksheet Maker", icon: BookOpen }, { title: "Alphabet Picture Cards" as Section, icon: BookOpen }] },
  { label: "Your library", items: [{ title: "Recent designs", icon: RotateCcw }, { title: "Saved designs", icon: FolderHeart }, { title: "PNG assets", icon: FileImage }, { title: "Picture Colouring Library", icon: ImagePlus }, { title: "Past Paper Finder", icon: Files }, { title: "Grade 6–9 Papers", icon: BookOpen }, { title: "CV Builder", icon: FileUser }, { title: "Documents & Forms", icon: FileText }] },
  { label: "Production", items: [{ title: "A4 print studio", icon: Printer }, { title: "A4 Notice & Advertisement Templates", icon: Megaphone }, { title: "Sinhala Hodiya", icon: BookOpen }, { title: "Custom Print Studio", icon: Shapes }] },
  { label: "Preferences", items: [{ title: "Settings", icon: Settings }] }
];
const categories: AssetCategory[] = ["Cartoon", "Flowers", "Animals", "Nature", "School", "Sports", "Space", "Custom"];
const colors = ["#000000", "#34465e", "#397b68", "#c88a3d", "#754fa1", "#428e73", "#356dba"];
const emptyStudentDetails = {
  name: "", grade: "", classDivision: "", school: "", customSubject: "", stream: "", englishGrade: "", englishName: "", englishSchool: "",
  bookTitle: "", teacher: "", schoolYear: "", indexNumber: ""
};
const uid = () => crypto.randomUUID();
const allPrintTemplates = "all-templates";
const defaultStickerTemplateId = "user-picture-rumi-dream-pop";
const dashboardVehicleTemplates = premiumReferenceTemplates.filter(template =>
  template.labelMode === "full" && /^premium-reference-vehicles-\d+$/.test(template.id)
);
const allNewTemplateIds = new Set([...storyLabels.map(t=>t.id), ...Object.keys(scholarAssets), ...photoStickerTemplates.map(template => template.id), ...newDesignTemplateIds, ...customArtworkTemplateIds, ...userPictureTemplateIds, ...customArtworkCoverTemplateIds, ...customDesignTemplateIds, ...printableLabelTemplateIds, ...blackAndWhiteLabelTemplateIds, ...kawaiiSchoolTemplateIds, ...premiumReferenceTemplateIds, CUSTOM_SIZE_TEMPLATE_ID]);

const getLabelPhotoFrame = (backgroundAssetId?: string) =>
  getPremiumReferencePhotoFrame(backgroundAssetId) ?? getKawaiiPhotoFrame(backgroundAssetId);
function withSubjectPhoto(card: StickerDesign, assetId?: string | null, layout?: SubjectPhotoLayout, photoLayers: DesignImage[] = []): StickerDesign {
  const frame = getLabelPhotoFrame(card.backgroundAssetId);
  if (assetId === null) return frame ? { ...card, images: [...card.images.filter(image => image.shape !== "circle"), ...photoLayers.map(image => ({ ...image }))] } : { ...card, images: [...card.images, ...photoLayers.map(image => ({ ...image }))] };
  if (!assetId) return photoLayers.length ? { ...card, images: [...card.images, ...photoLayers.map(image => ({ ...image }))] } : card;
  const photo: DesignImage = {
    id: `subject-photo:${assetId}`, assetId, ...(layout ?? frame ?? { x: 85, y: 50, width: 23 }),
    rotation: 0, shape: layout?.shape ?? "circle"
  };
  const texts = card.templateId === "strcle-plain-black"
    ? card.texts.map(text => {
        const left = Math.max(3, text.x - text.width / 2);
        const right = Math.min(72, text.x + text.width / 2);
        return right > left ? { ...text, x: (left + right) / 2, width: right - left } : text;
      })
    : card.texts;
  return { ...card, texts, images: [...card.images.filter(image => !frame || image.shape !== "circle"), photo, ...photoLayers.map(image => ({ ...image }))] };
}

function resolveSubjectPhoto(design: StickerDesign, subject: string) {
  const assignment = design.printSubjectStyles?.find(item => item.subject === subject);
  return {
    assetId: assignment?.photoAssetId === undefined ? design.sharedSubjectPhotoAssetId : assignment.photoAssetId,
    layout: assignment?.photoLayout ?? (assignment?.photoAssetId === undefined ? design.sharedSubjectPhotoLayout : undefined),
    layers: assignment?.photoLayers?.map(image => ({ ...image })) ?? []
  };
}

const illustratedSubjectOptions = illustratedSubjectTemplates.flatMap(template => {
  const en = premiumDefaultSubject(template.id, true);
  const si = premiumDefaultSubject(template.id, false);
  return en && si ? [{ en, si, templateId: template.id }] : [];
});

function getIllustratedSubjectStyle(templateId: string, language: LanguageMode, ...values: string[]) {
  const names = values.map(name => name.trim().toLocaleLowerCase());
  const matches = (subject: { en: string; si: string }) =>
    [subject.en, subject.si, subjectNameForLanguage(subject, language)]
      .some(name => name && names.includes(name.toLocaleLowerCase()));
  if (matches({ en: premiumDefaultSubject(templateId, true), si: premiumDefaultSubject(templateId, false) })) return "";
  return illustratedSubjectOptions.find(matches)?.templateId ?? "";
}

const isPremiumDesign = (design: Pick<StickerDesign, "templateId" | "customStyleTemplateId" | "backgroundAssetId">) =>
  premiumReferenceTemplateIds.has(design.templateId)
  || premiumReferenceTemplateIds.has(design.customStyleTemplateId ?? "")
  || !!(design.backgroundAssetId && premiumReferenceAssetUrls[design.backgroundAssetId]);

function stickerImageStyle(image: DesignImage): CSSProperties {
  // Subject photos are displayed as normal/full images. They should not pick
  // up an old round-photo setting when a new PNG/photo is added.
  const displayImage = image.id.startsWith("subject-photo:") ? { ...image, shape: undefined } : image;
  return {
    position: "absolute",
    left: `${displayImage.x}%`,
    top: `${displayImage.y}%`,
    // Keep a round photo from unexpectedly covering the whole sticker. The
    // layer editor still lets the user resize it, but 60% is a safe maximum
    // for a circular portrait layer.
    width: `${displayImage.shape === "circle" ? Math.min(displayImage.width, 60) : displayImage.width}%`,
    transform: `translate(-50%,-50%) rotate(${displayImage.rotation}deg)`,
    ...(displayImage.shape === "circle" ? { aspectRatio: "1", borderRadius: "50%", objectFit: "cover" }
      : { maxHeight: "100%", height: "auto", objectFit: "contain" })
  };
}
const photoShowcaseUrls = Object.fromEntries(photoStickerAssets.map(asset => [asset.id, `/custom-art/${asset.file}`]));
const bundledAssetUrls = Object.fromEntries([
  ...starterArtwork.map(asset => [asset.id, `/starter-art/${asset.file}`] as const),
  ...[...customArtworkAssets, ...photoStickerAssets, ...kawaiiSchoolAssets, ...userPictureAssets].map(asset => [asset.id, `/${asset.folder ?? "custom-art"}/${asset.file}`] as const)
]);
const formatMeasurement = (millimeters: number, unit: MeasurementUnit) =>
  Number(millimetersToMeasurement(millimeters, unit).toFixed(3)).toString();
const formatMillimeters = (millimeters: number) => Number(millimeters.toFixed(2)).toString();
const textLanguage = (value: string, fallback = "en") => /[\u0B80-\u0BFF]/.test(value) ? "ta" : containsSinhala(value) ? "si" : fallback;
const containsLocalScript = (value: string) => textLanguage(value) !== "en";
const containsSinhala = (value: string) => /[\u0D80-\u0DFF]/.test(value);
const isCircularSticker = (design: Pick<StickerDesign, "widthMm" | "heightMm" | "radius">) =>
  design.widthMm === design.heightMm && design.radius * 0.2646 >= design.widthMm / 2 - 0.1;
const stickerCornerRadius = (design: StickerDesign) => isCircularSticker(design) ? "50%" : `${design.radius}px`;
const printCornerRadius = (design: StickerDesign) => isCircularSticker(design) ? "50%" : `${design.radius * 0.2646}mm`;
const outerCirclePadding = (design: Pick<StickerDesign, "outerCircle" | "outerCircleGap">) =>
  design.outerCircle ? (design.outerCircleGap ?? 30) / 2 : 0;
const tamilFieldLabels = (texts: TextElement[]) => texts.map(text => ({
  ...text,
  customLabel: text.customLabel && translateUiText(text.customLabel, "ta"),
  prefix: text.prefix && translateUiText(text.prefix, "ta")
}));
function SubjectQuantityRow({ subject, copies, onChange, onRemove }: {
  subject: string;
  copies: number;
  onChange: (copies: number) => void;
  onRemove?: () => void;
}) {
  return <LocalizedUi><div className="subject-quantity-row">
    <span className="subject-quantity-name" lang={subject ? textLanguage(subject) : undefined} translate={subject ? "no" : undefined} dir="auto">{subject || "No subject"}</span>
    <div className="subject-quantity-controls">
      <button type="button" aria-label={`Decrease ${subject} copies`} disabled={copies <= 1} onClick={() => onChange(Math.max(1, copies - 1))}><Minus size={13}/></button>
      <input type="number" min="1" max="1000" step="1" aria-label={`Copies for ${subject}`} value={copies} onFocus={event => event.currentTarget.select()} onChange={event => {
        const value = Number(event.target.value);
        onChange(Number.isFinite(value) ? Math.min(1000, Math.max(1, Math.trunc(value))) : 1);
      }}/>
      <button type="button" aria-label={`Increase ${subject} copies`} disabled={copies >= 1000} onClick={() => onChange(Math.min(1000, copies + 1))}><Plus size={13}/></button>
      {onRemove && <button type="button" aria-label={`Remove ${subject}`} onClick={onRemove}><X size={13}/></button>}
    </div>
  </div></LocalizedUi>;
}
function SubjectListInput({ onAdd }: { onAdd: (subjects: string[]) => void }) {
  const [value, setValue] = useState("");
  return <LocalizedUi><div className="mt-3 space-y-2">
    <label className="field-label block">Add several subjects
      <SinhalaInsert><textarea rows={3} className="text-input mt-2 w-full" placeholder="One subject per line" value={value}
        onChange={event => setValue(event.target.value)} dir="auto"/></SinhalaInsert>
    </label>
    <button type="button" className="secondary-button" disabled={!value.trim()} onClick={() => {
      onAdd(value.split(/\r?\n/)); setValue("");
    }}><Plus size={14}/> Add subject list</button>
  </div></LocalizedUi>;
}

function SubjectDesignPicker({ subject, selected, templates, assetUrls, mainPreview, onChange, allowMain = true, renderPreview, emptyLabel = "Use main design" }: {
  subject: string; selected?: string; templates: StickerTemplate[]; assetUrls: Record<string, string>;
  mainPreview: StickerDesign; onChange: (id: string) => void;
  allowMain?: boolean;
  renderPreview?: (template: StickerTemplate) => StickerDesign;
  emptyLabel?: string;
}) {
  const { language } = useAppLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(18);
  const listId = useId();
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selectedOption = useRef<HTMLButtonElement>(null);
  const template = templates.find(item => item.id === selected);
  const selectedId = template?.id ?? "";
  const getPreview = (option?: StickerTemplate) => option
    ? renderPreview?.(option) ?? previewForTemplate(option, language === "ta", subject)
    : mainPreview;
  const selectedDesign = getPreview(template);
  const needle = search.trim().toLocaleLowerCase();
  const options = open ? templates.filter(item => !needle || item.name.toLocaleLowerCase().includes(needle)
    || translateUiText(item.name, language).toLocaleLowerCase().includes(needle)) : [];
  const visible = options.slice(0, limit);
  if (open && !needle && template && !visible.includes(template)) visible.unshift(template);
  useEffect(() => {
    const item = selectedOption.current ?? picker.current?.querySelector<HTMLButtonElement>(".subject-template-options button");
    if (!open) return;
    if (item?.parentElement) {
      item.focus({ preventScroll: true });
      item.parentElement.scrollTop = item.offsetTop - (item.parentElement.clientHeight - item.offsetHeight) / 2;
    }
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !picker.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  return <LocalizedUi><div ref={picker}
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
    <div className="subject-template-selector">

      <div className="subject-template-thumbnail">
        <StickerPreview design={selectedDesign} assetUrls={assetUrls}/>
      </div>
      <button ref={trigger} type="button" className="text-input min-w-0 text-left"
        aria-label={`Design for ${subject}: ${template?.name ?? emptyLabel}`} aria-expanded={open} aria-controls={open ? listId : undefined}
        onClick={() => {
          setSearch("");
          setLimit(18);
          setOpen(current => !current);
        }}>
        <span className="flex min-w-0 items-center justify-between gap-2"><span className="truncate">{template?.name ?? emptyLabel}</span><ChevronDown size={15} className="shrink-0"/></span>
      </button>
    </div>
    {open && <div id={listId} className="template-chooser mt-2">
      <input type="search" className="text-input" value={search} placeholder="Search templates" aria-label="Search templates"
        onChange={event => { setSearch(event.target.value); setLimit(18); }}/>
      <div className="subject-template-options" role="group" aria-label={subject}>
        {(allowMain ? [undefined, ...visible] : visible).map(item => {
          const id = item?.id ?? "";
          return <button key={id} type="button" ref={id === selectedId ? selectedOption : undefined}
            aria-pressed={id === selectedId} title={item?.name ?? emptyLabel}
            onKeyDown={event => {
              const sibling = event.key === "ArrowDown" ? event.currentTarget.nextElementSibling
                : event.key === "ArrowUp" ? event.currentTarget.previousElementSibling : null;
              if (sibling instanceof HTMLButtonElement) { event.preventDefault(); sibling.focus(); }
            }}
            onClick={() => { if (id !== selectedId) onChange(id); close(); }}>
            <div className="subject-template-thumbnail"><StickerPreview design={getPreview(item)} assetUrls={assetUrls}/></div>
            <span>{item?.name ?? emptyLabel}</span>
            {id === selectedId && <Check size={16}/>}
          </button>;
        })}
        {!options.length && needle && <p className="col-span-full text-xs">No templates found</p>}
        {options.length > limit && <button type="button" className="col-span-full" onClick={() => setLimit(n => n + 18)}>Show more templates</button>}
      </div>
    </div>}
  </div></LocalizedUi>;
}

type StickerSize = Pick<StickerDesign, "widthMm" | "heightMm">;
const sizeChoices = [[60, 30], [70, 35], [80, 40], [90, 44], [90, 45], [100, 50]];
const savedSizesKey = "paperbloom.sticker-sizes.v1";
function StickerSizes({ size, change }: { size: Partial<StickerSize>; change: (size: Partial<StickerSize>) => void }) {
  const [saved, setSaved] = useState<number[][]>(() => {
    try {
      const items = JSON.parse(localStorage.getItem(savedSizesKey) ?? "[]");
      return Array.isArray(items) ? items.filter(item => Array.isArray(item) && item.length === 2 &&
        item.every(Number.isFinite) && isSupportedCustomSize(item[0], item[1])) : [];
    } catch { return []; }
  });
  const [failed, setFailed] = useState(false);
  const storeSizes = (items: number[][]) => {
    try { localStorage.setItem(savedSizesKey, JSON.stringify(items)); setFailed(false); }
    catch { setFailed(true); }
    setSaved(items);
  };
  const { widthMm, heightMm } = size;
  const current = ([w, h]: number[]) => w === widthMm && h === heightMm;
  const choices = [...sizeChoices, ...saved];
  return <LocalizedUi><div className="space-y-2">
    <div className="size-presets" role="group" aria-label="Sticker sizes in mm">
      {choices.map(([w, h]) => <button type="button" key={w + "x" + h}
        aria-pressed={current([w, h])} onClick={() => change({ widthMm: w, heightMm: h })}>
        {w} &times; {h}
      </button>)}
    </div>
    <SubjectStickerSize label="Custom dimensions" design={size} onChange={change}/>
    {widthMm && heightMm && !choices.some(current) && <button type="button" className="small-action"
      onClick={() => storeSizes([...saved, [widthMm, heightMm]])}><Plus size={14}/> Save this size</button>}
    {saved.some(current) && <button type="button" className="small-action" onClick={() => storeSizes(saved.filter(item => !current(item)))}>
      <Trash2 size={14}/> Remove saved size
    </button>}
    {failed && <p role="alert" className="text-xs">Size saved for this session only.</p>}
  </div></LocalizedUi>;
}

function SubjectStickerSize({ design, label = "Sticker size for this template", onChange }: {
  design: Partial<Pick<StickerDesign, "widthMm" | "heightMm">>;
  label?: string;
  onChange: (size: Partial<Pick<StickerDesign, "widthMm" | "heightMm">>) => void;
}) {
  return <fieldset>
    <legend className="field-label">{label}</legend>
    <div className="grid grid-cols-2 gap-3">
      {([
        { key: "widthMm", label: "Width", min: 20, max: 200 },
        { key: "heightMm", label: "Height", min: 15, max: 280 }
      ] as const).map(({ key, label, min, max }) => (
        <label className="field-label" key={key}>{label} (mm)
          <input key={design[key] ?? "mixed"} className="text-input mt-2" type="number" min={min} max={max} step="0.1"
            defaultValue={design[key] ?? ""} placeholder={design[key] === undefined ? "Mixed sizes" : undefined}
            onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
            onBlur={event => {
              const entered = event.currentTarget.valueAsNumber;
              const value = Number.isFinite(entered) ? Math.max(min, Math.min(max, entered)) : design[key];
              event.currentTarget.value = value === undefined ? "" : String(value);
              if (value !== design[key]) onChange({ [key]: value });
            }}/>
        </label>
      ))}
    </div>
  </fieldset>;
}

function SheetViewport({ orientation, children, compact = false }: {
  orientation: "portrait" | "landscape"; children: React.ReactNode; compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const landscape = orientation === "landscape";
      const scale = Math.min(1, entry.contentRect.width / ((landscape ? 297 : 210) * 96 / 25.4),
        entry.contentRect.height / ((landscape ? 210 : 297) * 96 / 25.4));
      if (scale > 0) el.style.setProperty("--sheet-scale", String(scale));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [orientation]);
  return <>
    <div className="no-print mb-2 flex justify-end">
      <button type="button" className="small-action" onClick={() => setActual(!actual)}>
        {actual ? "Fit page" : "100%"}
      </button>
    </div>
    <div ref={ref} className={["a4-preview sheet-viewport", compact && "sheet-editor", !actual && "sheet-fit"].filter(Boolean).join(" ")}>
      {children}
    </div>
  </>;
}

function CardStrip({ design, cards, assets, active, choose, copies }: {
  design: StickerDesign; cards: Map<string, StickerDesign> | null; assets: Record<string, string>;
  active: string; choose: (value: string) => void; copies: number;
}) {
  const items = getPrintSubjectCopies(design, copies);
  return <LocalizedUi><div className="card-strip" role="group" aria-label="Preview card">
    {items.map(({ subject, copies: count }) => {
      const card = cards?.get(subject) ?? createPrintSticker(design, subject);
      return <button type="button" key={subject} aria-pressed={active === subject}
        title={subject || "No subject"} onClick={() => choose(subject)}>
        <div className="card-miniature" style={{ width: Math.min(124, 68 * card.widthMm / card.heightMm) }}>
          <StickerPreview design={card} assetUrls={assets} measureText/>
        </div>
        <span className="flex w-full items-center justify-between gap-1"><b className="truncate">{subject || "No subject"}</b><small>&times;{count}</small></span>
      </button>;
    })}
  </div></LocalizedUi>;
}

function CardControls({ card, subject, change, selected, select, all, setAll, updateRow }: {
  all:boolean; setAll:(all:boolean)=>void; updateRow:(key:string,patch:Partial<CardRow>)=>void;
  selected: string; select: (key: string) => void;
  card: StickerDesign; subject: string; change: (items: CardAdjustment[]) => void;
}) {
  const fields = visibleStickerTexts(card);

  const field = fields.find(t => cardRowKey(t) === selected);
  if (!field) return null;
  const key = cardRowKey(field);
  const matches = (item: CardAdjustment) => !item.templateDefault && item.subject === subject && item.templateId === card.templateId;
  const other = card.cardAdjustments?.filter(item => !matches(item)) ?? [];
  const rows = stickerRowsFor(card, subject);
  const fit = getStickerTextFit(field, card);
  const update = (patch: Partial<CardRow>) => updateRow(key,patch);
  const controls = [
    ["fontSize", "Font size", field.field === "subject" ? 2 : 5, 96, fit.fontSize],
    ["x", "Horizontal position", 0, 100, field.x],
    ["y", "Vertical position", 0, 100, field.y],
    ["width", "Box width (%)", 5, 100, field.width],
    ["height", "Box height (%)", 2, 100, field.height ?? 20]
  ] as const;
  return <LocalizedUi><section className="soft-card space-y-3 p-4">
    <h3 className="text-sm font-bold">{all?"Edit all stickers":"Adjust this sticker only"}</h3>
    <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-teal-500/10 p-3 text-sm font-bold">
      <input type="checkbox" checked={all} onChange={event=>setAll(event.target.checked)}/> Apply edits to all stickers and templates
    </label>
    {all && <p className="text-xs">Clear the check to edit only this sticker. Subject names stay separate.</p>}
    <p className="break-words text-xs">{subject || "No subject"}</p>
    <select translate="no" className="text-input" aria-label="Field" value={key} onChange={e => select(e.target.value)}>
      {fields.map(t => <option key={cardRowKey(t)} value={cardRowKey(t)}>{getDisplayText(t) || t.field}</option>)}
    </select>
    <label className="field-label block">{all && key!=="subject"?"Text for all stickers":"Text for this sticker"}
      <SinhalaInsert><input id="selected-card-text" className="text-input mt-1" dir="auto" spellCheck={false}
        value={field.text} onChange={event => update({ text: event.target.value })}/></SinhalaInsert>
    </label>
    {rows[key]?.text !== undefined && <button type="button" className="small-action" onClick={() => {
      update({text:undefined});
    }}>Restore original text</button>}
    <label className="field-label block"><input type="checkbox" className="mr-2" checked={rows[key]?.fontSize === undefined}
      onChange={e => update({ fontSize: e.target.checked ? undefined : fit.fontSize })}/> Auto fit text</label>
    {controls.map(([prop, label, min, max, value]) => <label className="field-label block" key={prop}>
      {label}{prop==="fontSize" ? <input className="tiny-number float-right" type="number" min={min} max={max} step="0.5"
        key={value} defaultValue={Number(value.toFixed(1))}
        onKeyDown={event=>{if(event.key==="Enter") event.currentTarget.blur();}}
        onBlur={event=>{
          const size=event.currentTarget.valueAsNumber;
          const next=Number.isFinite(size)?Math.max(min,Math.min(max,size)):value;
          event.currentTarget.value=String(next);
          if(next!==value) update({fontSize:next});
        }}/> : <span className="float-right">{Number(value.toFixed(1))}</span>}
      <input type="range" className="block w-full accent-[#397b68]" min={min} max={max} step="0.5"
        value={value} onChange={e => update({ [prop]: Number(e.target.value) })}/>
    </label>)}
    {!fit.fits && <p role="alert" className="text-xs text-amber-600">Text may be clipped. Enable auto fit or increase the box size.</p>}
    <button type="button" className="small-action" disabled={!Object.keys(rows).length} onClick={() => change([...other,{subject,templateId:card.templateId,rows:{}}])}>Reset this sticker</button>
  </section></LocalizedUi>;
}

function WritingPanel({ card }: { card: StickerDesign }) {
  const area = card.writingAreas?.[card.templateId];
  if (!area) return null;
  return <div aria-hidden style={{
    position: "absolute", pointerEvents: "none", background: "#fff", printColorAdjust: "exact",
    left: area.left + "%", top: area.top + "%", width: area.width + "%", height: area.height + "%"
  }}/>;
}

type StickerDetails = Pick<StickerDesign, "phoneNumber" | "extraDetails">;
function ExtraDetails({ details, change }: { details: StickerDetails; change: (patch: StickerDetails) => void }) {
  const rows = details.extraDetails ?? [];
  return <LocalizedUi><section className="mt-4 space-y-3">
    <label className="field-label block">Phone number <span className="font-normal text-slate-400">&middot; optional</span>
      <input className="text-input mt-2" type="tel" dir="ltr" placeholder="077 123 4567" value={details.phoneNumber ?? ""}
        onChange={e => change({ phoneNumber: e.target.value })}/>
    </label>
    {rows.map((row, index) => <div key={index} className="flex items-center gap-2">
      <div className="min-w-0 flex-1 space-y-2">
      {(["label", "value"] as const).map(key => <SinhalaInsert key={key}><input className="text-input min-w-0" dir="auto"
        aria-label={key === "label" ? "Field caption" : "Field value"} placeholder={key === "label" ? "Field caption" : "Field value"}
        value={row[key]} onChange={e => change({ extraDetails: rows.map((item, i) => i === index ? { ...item, [key]: e.target.value } : item) })}/></SinhalaInsert>)}
      </div>
      <button type="button" className="icon-action" aria-label="Remove field" onClick={() => change({ extraDetails: rows.filter((_, i) => i !== index) })}><X size={16}/></button>
    </div>)}
    <button type="button" className="small-action" onClick={() => change({ extraDetails: [...rows, { label: "", value: "" }] })}><Plus size={14}/> Add field</button>
  </section></LocalizedUi>;
}

type Frame = Pick<StickerDesign, "borderWidth" | "borderStyle" | "innerBorder">;
function FrameControls({ frame, change }: { frame: Frame; change: (value: Frame) => void }) {
  return <LocalizedUi><section className="mt-4 grid grid-cols-2 gap-3">
    <label className="field-label">Border style
      <select className="text-input mt-2" value={frame.borderWidth ? frame.borderStyle : "none"} onChange={e => {
        const style = e.target.value;
        change(style === "none" ? { ...frame, borderWidth: 0, innerBorder: false }
          : { ...frame, borderWidth: frame.borderWidth || 0.5, borderStyle: style as Frame["borderStyle"] });
      }}>
        <option value="none">No border</option><option value="solid">Solid</option>
        <option value="dashed">Dashed</option><option value="dotted">Dotted</option>
      </select>
    </label>
    <label className="field-label">Border width (mm)
      <input className="block w-full accent-[#397b68]" type="range" min="0.2" max="3" step="0.1" disabled={!frame.borderWidth}
        value={frame.borderWidth || 0.2} onChange={e => change({ ...frame, borderWidth: Number(e.target.value) })}/>
      {frame.borderWidth} mm
    </label>
    <label className="field-label col-span-2"><input type="checkbox" className="mr-2" checked={!!frame.innerBorder}
      onChange={e => change({ ...frame, borderWidth: frame.borderWidth || 0.5, innerBorder: e.target.checked })}/> Inner border</label>
  </section></LocalizedUi>;
}

function studentVersion(template: StickerTemplate): StickerTemplate {
  const subject = template.texts?.find(t => t.field === "subject");
  if (!subject || template.labelMode !== "subject") return template;
  const height = Math.min(80, Math.max(28, subject.height ?? 40));
  const top = Math.max(4, Math.min(96 - height, subject.y - height / 2));
  return { ...template, labelMode: "full", texts: (["name", "grade", "school", "subject"] as const).map((field, index) => ({
    ...subject, id: field, field, prefix: undefined, placeholder: undefined, visible: true, fillTextBox: true,
    height: height / 4, y: top + (index + 0.5) * height / 4
  })) };
}

function WritingControls({ card, onChange }: { card: StickerDesign; onChange: (patch: Partial<StickerDesign>) => void }) {
  const area = card.writingAreas?.[card.templateId];
  const save = (next: typeof area) => onChange({ writingAreas: { ...card.writingAreas, [card.templateId]: next } });
  const controls = [
    ["width", "Width", 15, 100], ["height", "Height", 10, 100],
    ["left", "Left", 0, 100 - (area?.width ?? 0)], ["top", "Top", 0, 100 - (area?.height ?? 0)]
  ] as const;
  return <LocalizedUi><section className="soft-card space-y-3 p-4">
    <h2 className="text-sm font-bold">Writing area</h2>
    {card.labelMode === "full" && <label className="field-label flex items-center gap-2">
      <input type="checkbox" checked={!!card.hideCaptions} onChange={e => onChange({ hideCaptions: e.target.checked })}/>
      Hide field captions
    </label>}
    <label className="field-label flex items-center gap-2">
      <input type="checkbox" checked={!!area} onChange={e => save(e.target.checked ? { left: 6, top: 55, width: 88, height: 40 } : undefined)}/>
      Custom writing area
    </label>
    {area && <>
      <p className="text-xs">Text fits the white area automatically. Turn off to restore individual positions and sizes.</p>
      {controls.map(([key, label, min, max]) => <label key={key} className="field-label block">
        {label} <span className="float-right">{area[key]}%</span>
        <input type="range" className="block w-full accent-[#397b68]" min={min} max={max} disabled={!max}
          value={area[key]} onChange={e => {
            const next = { ...area, [key]: Number(e.target.value) };
            next.left = Math.min(next.left, 100 - next.width);
            next.top = Math.min(next.top, 100 - next.height);
            save(next);
          }}/>
      </label>)}
    </>}
  </section></LocalizedUi>;
}

function StickerTextBoxSize({ text, onChange }: {
  text: TextElement;
  onChange: (patch: Partial<Pick<TextElement, "width" | "height">>) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="field-label">Box width (%)
        <input className="text-input mt-2" type="number" min="10" max="100" value={text.width}
          onChange={e => onChange({ width: Math.max(10, Math.min(100, Number(e.target.value))) })}/>
      </label>
      <label className="field-label">Box height (%)
        <input className="text-input mt-2" type="number" min="5" max="80" value={text.height ?? 20}
          onChange={e => onChange({ height: Math.max(5, Math.min(80, Number(e.target.value))) })}/>
      </label>
    </div>
  );
}

function StickerFontSize({ field, design, onChange }: {
  field: TextElement;
  design: StickerDesign;
  onChange: (patch: Pick<TextElement, "fontSize" | "fillTextBox" | "manualFontSize">) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const fitted = getStickerTextFit(field, design);
  const size = field.fillTextBox ? fitted.fontSize : field.fontSize;
  const max = Math.max(120, Math.ceil(size));
  const setSize = (fontSize: number) => onChange({ fontSize, fillTextBox: false, manualFontSize: true });
  return <div className="space-y-2">
    <label className="field-label block">
      <input type="checkbox" className="mr-2 align-middle accent-[#397b68]" checked={field.fillTextBox === true}
        onChange={event => onChange({ fontSize: fitted.fontSize, fillTextBox: event.target.checked, manualFontSize: !event.target.checked })}/>
      Fill text box automatically
    </label>
    <label className="field-label flex items-center justify-between gap-2">Font size (px)
      <input className="tiny-number" type="number" min={1} max={max} step="0.5" value={draft ?? Number(size.toFixed(2))}
        onChange={event => {
          const { value, valueAsNumber } = event.currentTarget;
          setDraft(value);
          if (valueAsNumber >= 1 && valueAsNumber <= max) setSize(valueAsNumber);
        }}
        onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
        onBlur={event => {
          const entered = event.currentTarget.valueAsNumber;
          if (draft !== undefined && Number.isFinite(entered) && (entered < 1 || entered > max)) {
            setSize(Math.max(1, Math.min(max, entered)));
          }
          setDraft(undefined);
        }}/>
    </label>
    <input aria-label="Font size slider" type="range" min={1} max={max} step="0.5" value={size}
      className="w-full accent-[#397b68]" onChange={event => setSize(Number(event.target.value))}/>
    <p className="text-[10px] text-slate-500">Preview and print size: {Number(fitted.fontSize.toFixed(2))} px</p>
    {!fitted.fits && <p className="text-[10px] font-semibold text-amber-700">
      Text may be clipped at this size. Reduce the font size or turn on automatic fit.
    </p>}
  </div>;
}

function SubjectPhotoPicker({ subject, assetId, assets, assetUrls, hasSharedPhoto, onChange, onUpload, onAddLayer }: {
  assetUrls: Record<string, string>;
  subject?: string; assetId?: string | null; assets: ImageAsset[]; hasSharedPhoto?: boolean;
  onChange: (id?: string | null) => void; onUpload: (files: FileList | null) => void; onAddLayer?: (asset: ImageAsset) => void;
}) {
  const imageAssets = assets.filter(asset => asset.type.startsWith("image/"));
  return <LocalizedUi><div className="photo-chooser">
    <div className="photo-toolbar-heading"><b>Photos · ඡායාරූප</b>{subject && <span translate="no">{subject}</span>}</div>
    {imageAssets.length > 0 && <div className="photo-options" aria-label="Available PNG and photo assets">
      {imageAssets.map(asset => assetUrls[asset.id] && <button key={asset.id} type="button" aria-label={`Add ${asset.name}`} title={`Add ${asset.name}`} aria-pressed={false} onClick={() => { if (onAddLayer) onAddLayer(asset); else onChange(asset.id); }}>
        <img loading="lazy" src={assetUrls[asset.id]} alt=""/><small>{asset.name}</small><strong onClick={event => { event.stopPropagation(); onAddLayer?.(asset); }}>+</strong>
      </button>)}
    </div>}
    <label className="photo-upload-button secondary-button inline-flex cursor-pointer focus-within:ring-2 focus-within:ring-[#397b68]">
      <Upload size={14}/> Add photo(s)
      <input type="file" multiple aria-label="Upload photos" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={event => {
        onUpload(event.currentTarget.files);
        event.currentTarget.value = "";
      }}/>
    </label>
    {imageAssets.length === 0 && <p className="photo-chooser-empty">No PNG or photo assets yet. Upload one or more images to choose them here.</p>}
  </div></LocalizedUi>;
}

function BackgroundPhotoPicker({ assetId, assets, assetUrls, onChange, onUpload, onRemoveBackground, onClear, cuttingPhoto }: {
  assetId?: string;
  assets: ImageAsset[];
  assetUrls: Record<string, string>;
  onChange: (assetId: string | undefined) => void;
  onUpload: (files: FileList | null) => void | Promise<void>;
  onRemoveBackground: (assetId: string) => void | Promise<void>;
  onClear: () => void;
  cuttingPhoto: boolean;
}) {
  const imageAssets = assets.filter(asset => asset.type.startsWith("image/"));
  const selected = imageAssets.find(asset => asset.id === assetId);
  return <section className="mt-4 rounded-xl border border-[#e6ece9] bg-[#f8fbf9] p-3">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <b className="text-sm">Photo background</b>
        <p className="mt-1 text-[10px] leading-4 text-slate-500">Upload a photo for the sticker background, or cut out its subject first.</p>
      </div>
      {assetId && <button type="button" className="small-action danger" onClick={onClear}><Trash2 size={13}/> Clear</button>}
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <label className="secondary-button inline-flex cursor-pointer focus-within:ring-2 focus-within:ring-[#397b68]">
        <Upload size={14}/> Upload background photo
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={event => {
          void onUpload(event.currentTarget.files);
          event.currentTarget.value = "";
        }}/>
      </label>
      <select className="text-input min-w-0 flex-1" aria-label="Choose a saved background photo" value={assetId ?? ""}
        onChange={event => onChange(event.target.value || undefined)}>
        <option value="">Choose saved photo</option>
        {imageAssets.map(asset => <option key={asset.id} value={asset.id}>{asset.name}</option>)}
      </select>
    </div>
    {selected && assetUrls[selected.id] && <div className="mt-3 flex items-center gap-3 rounded-lg bg-white p-2">
      <img src={assetUrls[selected.id]} alt="" className="h-12 w-12 rounded-md object-contain"/>
      <div className="min-w-0 flex-1"><b className="block truncate text-xs">{selected.name}</b><span className="text-[10px] text-slate-500">This photo is behind the sticker text.</span></div>
      <button type="button" className="small-action" disabled={cuttingPhoto} onClick={() => void onRemoveBackground(selected.id)}>
        <WandSparkles size={13}/> {cuttingPhoto ? "Cutting out..." : "Remove photo background"}
      </button>
    </div>}
    {!imageAssets.length && <p className="mt-2 text-[10px] text-slate-500">Upload a PNG, JPG, JPEG, or WebP photo to get started.</p>}
  </section>;
}

const normalizeDesign = (design: StickerDesign): StickerDesign => {
  const subjects = design.printSubjects?.map(subject => subject.trim()).filter(Boolean) ?? [];
  const combinedSubject = subjects.join(" • ");
  return {
    ...design,
    hideCaptions: design.hideCaptions ?? true,
    texts: (design.texts ?? []).map(text => {
      const fontSelection = normalizeFontSelection(text.fontFamily, text.sinhalaFontFamily);
      return {
        ...text,
        ...(text.field === "subject" && combinedSubject && text.text.trim() === combinedSubject ? { text: subjects[0] } : {}),
        lineHeight: text.lineHeight ?? 1.18,
        letterSpacing: text.letterSpacing ?? 0,
        height: text.height ?? (text.field === "name" ? 22 : text.field === "school" ? 17 : 14),
        wrap: text.wrap ?? true,
        fontFamily: fontSelection.english,
        sinhalaFontFamily: fontSelection.sinhala
      };
    }),
    printSubjectStyles: Array.isArray(design.printSubjectStyles)
      ? design.printSubjectStyles.filter(item => item && typeof item.subject === "string" && typeof item.templateId === "string")
      : undefined,
    images: design.images ?? []
  };
};

function reflowForCustomFields(texts: TextElement[]): TextElement[] {
  if (hasOnlyCustomText(texts)) return texts;
  const customTexts = texts.filter(text => text.field === "custom" && text.visible && text.text.trim());
  const count = customTexts.length;
  if (count === 0) return texts;

  const layouts: Record<number, { standard: Record<"name" | "school" | "grade" | "subject", number>; custom: number[]; customHeight: number; customFontSize: number }> = {
    1: { standard: { name: 21, school: 39, grade: 56, subject: 70 }, custom: [89], customHeight: 12, customFontSize: 9 },
    2: { standard: { name: 18, school: 33, grade: 47, subject: 61 }, custom: [78, 92], customHeight: 10, customFontSize: 8 },
    3: { standard: { name: 15, school: 28, grade: 40, subject: 52 }, custom: [66, 79, 92], customHeight: 8, customFontSize: 7 }
  };
  const layout = layouts[count];
  if (!layout) return texts;

  let customIndex = 0;
  return texts.map(text => {
    if (text.field === "custom") {
      if (!text.visible || !text.text.trim()) return text;
      const index = customIndex++;
      return { ...text, y: layout.custom[index], height: layout.customHeight, fontSize: Math.min(text.fontSize, layout.customFontSize) };
    }
    return { ...text, y: layout.standard[text.field] };
  });
}

async function loadStarterAssets(existingAssets: ImageAsset[]): Promise<ImageAsset[]> {
  const assets = [...existingAssets];
  const existingIds = new Set(existingAssets.map(asset => asset.id));

  for (const artwork of starterArtwork) {
    if (existingIds.has(artwork.id)) continue;
    const response = await fetch(`/starter-art/${artwork.file}`);
    if (!response.ok) throw new Error(`Could not load starter illustration "${artwork.name}".`);
    const asset = createStarterAsset(artwork, await response.blob());
    await db.putAsset(asset);
    assets.push(asset);
  }

  if (!existingIds.has(CUSTOM_SIZE_ARTWORK_ID)) {
    const response = await fetch("/starter-art/custom-size-apple-pencil.png");
    if (!response.ok) throw new Error("Could not load the custom sticker apple-and-pencil illustration.");
    assets.push({
      id: CUSTOM_SIZE_ARTWORK_ID,
      name: "Apple & pencil",
      category: "School",
      type: "image/png",
      blob: await response.blob(),
      createdAt: 0,
      bundled: true
    });
    await db.putAsset(assets[assets.length - 1]);
    existingIds.add(CUSTOM_SIZE_ARTWORK_ID);
  }

  for (const artwork of [...customArtworkAssets, ...photoStickerAssets, ...kawaiiSchoolAssets, ...userPictureAssets]) {
    if (existingIds.has(artwork.id)) continue;
    const response = await fetch(`/${artwork.folder ?? "custom-art"}/${artwork.file}`);
    if (!response.ok) throw new Error(`Could not load supplied illustration "${artwork.name}".`);
    const asset: ImageAsset = {
      id: artwork.id,
      name: artwork.name,
      category: artwork.category,
      type: artwork.file.toLowerCase().endsWith(".webp") ? "image/webp"
        : artwork.file.toLowerCase().endsWith(".avif") ? "image/avif"
          : /\.(jpg|jpeg)$/i.test(artwork.file) ? "image/jpeg" : "image/png",
      blob: await response.blob(),
      createdAt: 0,
      bundled: true
    };
    await db.putAsset(asset);
    assets.push(asset);
    existingIds.add(artwork.id);
  }

  return assets;
}

function IllustratedGallery({only,medium,assetUrls,onChoose,designer}:{
  only:boolean; medium:"English"|"Sinhala"|"Tamil"; assetUrls:Record<string,string>;
  onChoose:(layout:SubjectCardLayout,only:boolean)=>void;
  designer?: {
    subjects:{id:string;label:string}[];
    layout:SubjectCardLayout;
    overrides:Record<string,SubjectCardLayout>;
    chooseOne:(id:string,layout:SubjectCardLayout)=>void;
    preview:(id:string,layout:SubjectCardLayout)=>StickerDesign;
  };
}) {
    const [target,setTarget]=useState("");
    const id=designer?.subjects.some(item=>item.id===target)?target:"";
    const selected=designer && (id ? designer.overrides[id]??designer.layout : designer.layout);
    const catalog=getSubjectCardCatalog();
    const samples=["science","mathematics","sinhala","english","geography","ict","music","buddhism","history","civics"];
    const grid=<>
      {designer && <label className="field-label flex flex-wrap items-center gap-2">
        {medium==="Sinhala"?"මෝස්තරය යොදන්න":medium==="Tamil"?"வடிவத்தைப் பயன்படுத்து":"Apply design to"}
        <select className="text-input !w-auto max-w-full" value={id} onChange={e=>setTarget(e.target.value)}>
          <option value="">{medium==="Sinhala"?"සියලුම විෂයන්":medium==="Tamil"?"எல்லா பாடங்களும்":"All subjects"}</option>
          {designer.subjects.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>}
      <div className="grid max-h-[30rem] grid-cols-2 gap-3 overflow-y-auto pr-1 xl:grid-cols-4">
        {illustratedLayouts.map((layout,index)=>{
          const subject=catalog.find(item=>item.id===samples[index % samples.length])!;
          const template=subjectCardTemplate(subject,layout.id,only);
          const previewId=id || designer?.subjects[0]?.id;
          const sample=designer && previewId ? designer.preview(previewId,layout.id) : createDesign(layout.label,{
            name:medium==="Sinhala"?"අමායා පෙරේරා":"Amaya Perera",
            school:medium==="Sinhala"?"මධ්‍ය මහා විද්‍යාලය":"Willow Primary School",
            grade:medium==="Sinhala"?"3 ශ්‍රේණිය A":"Grade 3 A",
            subject:subjectCardLabel(subject,medium)},template,medium);
          const chosen=selected===layout.id && (Boolean(id) || !designer?.subjects.some(item=>designer.overrides[item.id] && designer.overrides[item.id]!==layout.id));
          return <div className={`template-card min-w-0 space-y-2 p-2 ${chosen?"selected":""}`} key={layout.id}>
            <button className="block w-full" type="button" aria-pressed={designer?Boolean(chosen):undefined}
              onClick={()=>designer && id ? designer.chooseOne(id,layout.id) : onChoose(layout.id,only)}>
              <div className="subject-template-preview-stage" style={{height:144}}>
                <StickerPreview design={sample} assetUrls={assetUrls} measureText/>
              </div>
              <b className="mt-2 block text-sm">{chosen?"✓ ":""}{layout.label}</b>
            </button>
            {!designer && <div className="flex flex-wrap justify-center gap-1">
              {[only,!only].map(mode=><button type="button" key={String(mode)} className="small-action"
                onClick={()=>onChoose(layout.id,mode)}>{mode?"Subject only":"With student details"}</button>)}
            </div>}
          </div>;
        })}
      </div>
    </>;
    if(designer) return <details className="soft-card space-y-3 p-4">
      <summary className="cursor-pointer font-bold">
        {medium==="Sinhala"?"චිත්‍ර සහිත මෝස්තර තෝරන්න":medium==="Tamil"?"பட வடிவங்களைத் தேர்ந்தெடுக்கவும்":"Choose illustrated designs"} · {illustratedLayouts.length}
        <span className="ml-3 text-sm font-medium">{subjectCardLayouts.find(item=>item.id===selected)?.label}</span>
      </summary>
      {grid}
    </details>;
    return <section className="soft-card space-y-3 p-4">
      <h2 className="font-bold">{only?"Illustrated subject stickers":"Illustrated name stickers"}</h2>
      {grid}
    </section>;
  }

export function StickerStudio() {
  const { confirm, prompt, host: dialogHost } = useAppDialog();
  const isTrial = useTrialAccess();
  const [section, setSection] = useState<Section>("Home");
  const [sectionHistory, setSectionHistory] = useState<Section[]>([]);
  const [templates, setTemplates] = useState<StickerTemplate[]>([]);
  const [templateCollection, setTemplateCollection] = useState<"existing" | "new" | "bw" | "kawaii" | "premium" | "custom">("existing");
  const [premiumCategory, setPremiumCategory] = useState("");
  const [premiumMode, setPremiumMode] = useState("");
  const [premiumFavouritesOnly, setPremiumFavouritesOnly] = useState(false);
  const [printableLabelGroup, setPrintableLabelGroup] = useState<PrintableLabelGroup>("All Templates");
  const [customUnit, setCustomUnit] = useState<MeasurementUnit>("in");
  const [customWidthMm, setCustomWidthMm] = useState(customSizeTemplate.widthMm);
  const [customHeightMm, setCustomHeightMm] = useState(customSizeTemplate.heightMm);
  const [customWidthInput, setCustomWidthInput] = useState(formatMeasurement(customSizeTemplate.widthMm, "in"));
  const [customHeightInput, setCustomHeightInput] = useState(formatMeasurement(customSizeTemplate.heightMm, "in"));
  const [designWidthInput, setDesignWidthInput] = useState("");
  const [designHeightInput, setDesignHeightInput] = useState("");
  const [customStyleTemplateId, setCustomStyleTemplateId] = useState(CUSTOM_SIZE_TEMPLATE_ID);
  const [subjectOptions, setSubjectOptions] = useState<typeof subjectPresets>({ ...subjectPresets, shared: [] });
  const [mediumPrefs, setMediumPrefs] = useState<Record<string, "English" | "Local">>({});

  const usesEnglishMedium = useCallback((key: string) => mediumPrefs[key] ? mediumPrefs[key] === "English" : isEnglishCardSubject(key), [mediumPrefs]);
  const mediumPicker = (key: string) => <label className="field-label flex items-center gap-2">Subject medium
    <select aria-label={`Medium for ${key}`} className="text-input flex-1" value={mediumPrefs[key] ?? ""} onChange={event => {
      const next = { ...mediumPrefs };
      if (event.target.value) next[key] = event.target.value as "English" | "Local";
      else delete next[key];
      setMediumPrefs(next);
      if (section === "Subject card designer") setStalePrintId(currentDesign.current?.id);
      try { localStorage.setItem("subject-medium-v1", JSON.stringify(next)); }
      catch { setError("Could not save subject language preferences."); }
    }}>
      <option value="">Auto</option><option value="English">English</option><option value="Local">Use design language</option>
    </select></label>;
  const [subjectGroup, setSubjectGroup] = useState("shared");
  const [designs, setDesigns] = useState<StickerDesign[]>([]);
  const [assets, setAssets] = useState<ImageAsset[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [design, setDesignState] = useState<StickerDesign | null>(null);
  const currentDesign = useRef<StickerDesign | null>(null);
  const [undoHistory, setUndoHistory] = useState<StickerDesign[]>([]);
  const [redoHistory, setRedoHistory] = useState<StickerDesign[]>([]);
  const undoGesture = useRef<boolean | null>(null);
  const setDesign = useCallback((next: StickerDesign | null) => {
    if (currentDesign.current?.id !== next?.id) setUndoHistory([]);
    currentDesign.current = next;
    setDesignState(next);
  }, []);
  useEffect(() => {
    const endGesture = () => { undoGesture.current = null; };
    window.addEventListener("pointerup", endGesture);
    window.addEventListener("pointercancel", endGesture);
    return () => {
      window.removeEventListener("pointerup", endGesture);
      window.removeEventListener("pointercancel", endGesture);
    };
  }, []);
  const [previewSubject, setPreviewSubject] = useState<string | null>("");
  const [schoolTemplate, setSchoolTemplate] = useState<SchoolTemplate>();
  const [cuttingPhoto, setCuttingPhoto] = useState(false);
  const [singleEditId,setSingleEditId]=useState<string>();
  const [selectedText, setSelectedText] = useState<string>("name");
  const { language: appLanguage, selectLanguage } = useAppLanguage();
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageMode>("English");
  const [preferredTypingMode, setPreferredTypingMode] = useState<TextInputMode>("English");
  const [tamilWorkspaceLanguage, setTamilWorkspaceLanguage] = useState<LanguageMode>("Tamil");
  const [tamilWorkspaceTypingMode, setTamilWorkspaceTypingMode] = useState<TextInputMode>("Tamil Keyboard");
  const language = appLanguage === "ta" ? tamilWorkspaceLanguage : preferredLanguage;
  const typingMode = appLanguage === "ta" ? tamilWorkspaceTypingMode : preferredTypingMode;
  const setTypingMode = appLanguage === "ta" ? setTamilWorkspaceTypingMode : setPreferredTypingMode;
  const changeLanguage = (value: LanguageMode) => {
    if (value === "Tamil") {
      setTamilWorkspaceLanguage("Tamil");
      setTamilWorkspaceTypingMode("Tamil Keyboard");
      if (appLanguage !== "ta") selectLanguage("ta");
      return;
    }
    if (appLanguage === "ta") setTamilWorkspaceLanguage(value);
    else setPreferredLanguage(value);
    setTypingMode(value === "English" ? "English" : "Sinhala Keyboard");
  };
  const inputLanguage = typingMode === "Tamil Keyboard" ? "ta" : typingMode === "English" ? "en" : "si";
  const [transliterationStatus, setTransliterationStatus] = useState<"loading" | "ready" | "error">("loading");
  const [transliterationError, setTransliterationError] = useState("");
  const [student, setStudent] = useState(emptyStudentDetails);
  const [customTemplateText, setCustomTemplateText] = useState<Record<string, string>>({});
  const [showClassDivision, setShowClassDivision] = useState(true);
  const [classDivisionCustom, setClassDivisionCustom] = useState(false);
  const [gradeClassFormat, setGradeClassFormat] = useState<GradeClassFormat>("grade-class");
  const [subjectsSelected, setSubjectsSelected] = useState<string[]>([]);
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);
  const [detailsPreviewKey, setDetailsPreviewKey] = useState("");
  const [subjectPhotos, setSubjectPhotos] = useState<Map<string, string | null>>(() => new Map());
  const [sharedSubjectPhoto, setSharedSubjectPhoto] = useState<string>();
  const [draftBackgroundAssetId, setDraftBackgroundAssetId] = useState<string | null | undefined>();
  const [photoApplySelection, setPhotoApplySelection] = useState<string[]>([]);
  const [selectedPhotoLayerId, setSelectedPhotoLayerId] = useState<string | null>(null);
  const [editPhotoThisCardOnly, setEditPhotoThisCardOnly] = useState(true);
  const [addLayerPrompt, setAddLayerPrompt] = useState<{ asset: ImageAsset; subject: string }>();
  const [draftPhotoLayouts, setDraftPhotoLayouts] = useState<Map<string, SubjectPhotoLayout>>(() => new Map());
  const [draftSharedPhotoLayout, setDraftSharedPhotoLayout] = useState<SubjectPhotoLayout>();
  const [includeBlank, setIncludeBlank] = useState(false);
  const [studentMode, setStudentMode] = useState(false);
  const [draftFrames, setDraftFrames] = useState<Record<string, Frame>>({});
  const [draftLayout, setDraftLayout] = useState<Pick<StickerDesign, "cardAdjustments" | "writingAreas" | "hideCaptions" | "phoneNumber" | "extraDetails" | "omitSchoolWithoutSubject">>({});
  const [draftTemplateSizes, setDraftTemplateSizes] = useState<StickerDesign["templateStickerSizes"]>();
  const [printSizeTemplateId, setPrintSizeTemplateId] = useState(allPrintTemplates);
  const [openingSubjectSet, setOpeningSubjectSet] = useState(false);
  const [subjectCardIds, setSubjectCardIds] = useState<string[]>([]);
  const [cardLayouts, setCardLayouts] = useState<Record<string, SubjectCardLayout>>({});
  const [cardTemplateSources, setCardTemplateSources] = useState<Record<string, string>>({});
  const [cardPreviewLimit, setCardPreviewLimit] = useState(12);
  const [stalePrintId, setStalePrintId] = useState<string>();
  const [subjectCardDetails, setSubjectCardDetails] = useState({ name: "", school: "", grade: "", classDivision: "", tamilName: "", tamilSchool: "", englishName: "", englishSchool: "" });
  const [creatingSubjectCards, setCreatingSubjectCards] = useState(false);
  const [cardLanguage,setCardLanguage]=useState<"English"|"Tamil"|"Sinhala">();
  const [writeSubjectLater,setWriteSubjectLater]=useState(false);
  const [cardsOnly,setCardsOnly]=useState(false);
  const [subjectCardLayout, setSubjectCardLayout] = useState<SubjectCardLayout>("colourful");
  const [subjectCardGroup, setSubjectCardGroup] = useState("featured");
  const [subjectCardSearch, setSubjectCardSearch] = useState("");
  const [subjectCardTyping, setSubjectCardTyping] = useState<"Sinhala Keyboard" | "Singlish to Sinhala">("Sinhala Keyboard");
  const [singlePdfSize, setSinglePdfSize] = useState<{ cardKey: string; widthMm: number; heightMm: number }>();
  const [singlePdfCard, setSinglePdfCard] = useState<StickerDesign>();
  const [savingPdf, setSavingPdf] = useState(false);
  const photoDrag = useRef<{ pointerId: number; x: number; y: number; bounds: DOMRect; layout: SubjectPhotoLayout } | null>(null);
  const templateTextDrag = useRef<{ pointerId: number; x: number; y: number; bounds: DOMRect; originX: number; originY: number } | null>(null);
  const [subjectTextStyles, setSubjectTextStyles] = useState<Map<string, { templateId: string; textStyles: SubjectTextStyles }>>(() => new Map());
  const [subjectStyles, setSubjectStyles] = useState<Map<string, string>>(() => new Map());
  const subjectStyleOptions = useMemo(() => [...subjectCardTemplates, ...(templates.length ? templates : [
    ...starterTemplates, ...photoStickerTemplates, ...newDesignTemplates, ...customArtworkTemplates, ...userPictureTemplates,
    ...printableLabelTemplates, ...studentLabelTemplates, ...kawaiiSchoolTemplates, ...premiumReferenceTemplates, ...customDesignTemplates
  ])]
    .filter(template => template.kind === "sticker" && template.labelMode !== "name" && template.id !== CUSTOM_SIZE_TEMPLATE_ID && !hasOnlyCustomText(template.texts))
    .sort((a, b) => Number(b.favourite) - Number(a.favourite) || a.name.localeCompare(b.name)), [templates]);
  const subjectOnlyStyles = useMemo(() => subjectStyleOptions.filter(template => template.labelMode === "subject"), [subjectStyleOptions]);
  const [subjectCopies, setSubjectCopies] = useState<Record<string, number>>({});
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectCategory, setSubjectCategory] = useState("grade");
  const [kind, setKind] = useState<"sticker" | "cover">("sticker");
  const [selectedTemplateId, setSelectedTemplateId] = useState(defaultStickerTemplateId);
  const [generatedBatch, setGeneratedBatch] = useState<StickerDesign[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<AssetCategory | "All">("All");
  const [message, setMessage] = useState("");
  const [invalidDetail, setInvalidDetail] = useState<"englishName" | "englishSchool" | "englishGrade" | null>(null);
  const [error, setError] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copies, setCopies] = useState(1);
  const [manualCopyDesignId, setManualCopyDesignId] = useState("");
  const [writeInTemplateId, setWriteInTemplateId] = useState(writeInTemplates[0].id);
  const [writeInMode, setWriteInMode] = useState<FillableMode>("blank");
  const [writeInDetails, setWriteInDetails] = useState(emptyWriteInDetails);
  const [writeInCustomDetails, setWriteInCustomDetails] = useState<Record<string, string>>({});
  const [circleDiameter,setCircleDiameter]=useState(80);
  const [writeSizes,setWriteSizes]=useState<Record<string,Partial<Record<keyof typeof emptyWriteInDetails,number>>>>({});
  const [writeInIncludeSubject, setWriteInIncludeSubject] = useState(true);
  const [writeInShowLabels, setWriteInShowLabels] = useState(false);
  const [openingWriteInSheet, setOpeningWriteInSheet] = useState(false);
  const [margin, setMargin] = useState(4);
  const [gapX, setGapX] = useState(1);
  const [gapY, setGapY] = useState(1);
  const [printOrientation, setPrintOrientation] = useState<"portrait" | "landscape">("portrait");
  const [printPage, setPrintPage] = useState(0);
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const stickerTextInputRef = useRef<HTMLTextAreaElement>(null);
  const stickerTextSelectionRef = useRef<{ textId: string; start: number; end: number } | null>(null);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preferencesLoaded = useRef(false);
  const dragRef = useRef<{ id: string; type: "text" | "image"; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const transliterationDrafts = useRef<Record<string, { rawValue: string; displayedValue: string }>>({});
  const studentInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const composingStudentFields = useRef(new Set<string>());
  const [, setLoadedFontVersion] = useState(0);
  useEffect(() => {
    const updateFontMeasurements = () => setLoadedFontVersion(version => version + 1);
    document.fonts.addEventListener("loadingdone", updateFontMeasurements);
    return () => document.fonts.removeEventListener("loadingdone", updateFontMeasurements);
  }, []);
  const [uploadedAssetUrls, setUploadedAssetUrls] = useState<Record<string, string>>({});
  const assetUrls = useMemo(() => ({ ...uploadedAssetUrls, ...bundledAssetUrls, ...premiumReferenceAssetUrls, ...subjectCardAssetUrls, ...writeInAssetUrls, ...princessAssets, ...scholarAssets }), [uploadedAssetUrls]);

  const refresh = useCallback(async () => {
    try {
      const [storedDesigns, storedTemplates, storedAssets, storedSubjectPresets] = await Promise.all([db.getAllDesigns(), db.getAllTemplates(), db.getAllAssets(), db.getAllSubjectPresets()]);
      try { setMediumPrefs(JSON.parse(localStorage.getItem("subject-medium-v1") || "{}") ?? {}); }
      catch { setError("Could not read subject language preferences."); }
      const storedTemplateById = new Map(storedTemplates.map(template => [template.id, template]));
      const seededTemplates = starterTemplates.map(template => ({
        ...template,
        favourite: storedTemplateById.get(template.id)?.favourite ?? template.favourite
      }));
      const starterTemplateIds = new Set(starterTemplates.map(template => template.id));
      const seededNewTemplates = [...storyLabels, ...photoStickerTemplates, ...newDesignTemplates, ...kawaiiSchoolTemplates, ...premiumReferenceTemplates, ...customDesignTemplates, ...userPictureTemplates].map(template => ({
        ...template,
        favourite: storedTemplateById.get(template.id)?.favourite ?? template.favourite
      }));
      const seededArtworkTemplates = [...customArtworkTemplates, ...customArtworkCoverTemplates].map(template => ({
        ...template,
        favourite: storedTemplateById.get(template.id)?.favourite ?? template.favourite
      }));
      const seededPrintableLabelTemplates = [...printableLabelTemplates, ...studentLabelTemplates].map(template => ({
        ...template,
        favourite: storedTemplateById.get(template.id)?.favourite ?? template.favourite
      }));
      const seededCustomSizeTemplate = {
        ...customSizeTemplate,
        favourite: storedTemplateById.get(customSizeTemplate.id)?.favourite ?? customSizeTemplate.favourite
      };
      await Promise.all([...seededTemplates, ...seededNewTemplates, ...seededArtworkTemplates, ...seededPrintableLabelTemplates, seededCustomSizeTemplate].map(template => db.putTemplate(template)));
      const mergedTemplates = [
        ...seededTemplates,
        ...seededNewTemplates,
        ...seededArtworkTemplates,
        ...seededPrintableLabelTemplates,
        seededCustomSizeTemplate,
        ...storedTemplates.filter(template => template.userCreated && !starterTemplateIds.has(template.id) && !allNewTemplateIds.has(template.id))
      ];
      const mergedAssets = await loadStarterAssets(storedAssets);
      const storedPresetsByBand = new Map(storedSubjectPresets.map(preset => [preset.gradeBand, preset]));
      const mergedSubjects: typeof subjectPresets = { ...subjectPresets, shared: storedPresetsByBand.get("shared")?.subjects ?? [] };
      await Promise.all(Object.entries(subjectPresets).map(async ([gradeBand, starterSubjects]) => {
        const storedPreset = storedPresetsByBand.get(gradeBand);
        if (!storedPreset) {
          await db.putSubjectPreset({ gradeBand, subjects: starterSubjects, starterVersion: SUBJECT_PRESET_VERSION });
          return;
        }
        if ((storedPreset.starterVersion ?? 0) < SUBJECT_PRESET_VERSION) {
          const additions = storedPreset.starterVersion === 3 ? writingBooks : storedPreset.starterVersion === 2 ? languageBooks : storedPreset.starterVersion === 1 ? [...schoolSubjectAdditions[gradeBand], ...languageBooks] : starterSubjects;
          const subjects = addMissingStarterSubjects(storedPreset.subjects, additions);
          await db.putSubjectPreset({ ...storedPreset, subjects, starterVersion: SUBJECT_PRESET_VERSION });
          mergedSubjects[gradeBand] = subjects;
          return;
        }
        mergedSubjects[gradeBand] = storedPreset.subjects;
      }));
      setDesigns(storedDesigns.map(normalizeDesign).sort((a, b) => b.updatedAt - a.updatedAt));
      setTemplates(mergedTemplates);
      setSubjectOptions(mergedSubjects);
      setAssets(mergedAssets.sort((a, b) => b.createdAt - a.createdAt));
      setRecentIds(readRecentIds());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load local studio data.");
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    let active = true;
    void initializeSinglish().then(() => {
      if (active) setTransliterationStatus("ready");
    }).catch(e => {
      if (!active) return;
      setTransliterationStatus("error");
      setTransliterationError(e instanceof Error ? e.message : "Could not load Sinhala typing support.");
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    try {
      const tenantId = getActiveTenantId();
      const stored = localStorage.getItem(`little-paper-design-language:${tenantId}`) ?? localStorage.getItem(`little-paper-language:${tenantId}`);
      if (stored === "Tamil" || stored === "English" || stored === "Sinhala" || stored === "Sinhala + English") setPreferredLanguage(stored);
      const storedTypingMode = localStorage.getItem(`little-paper-typing-mode:${getActiveTenantId()}`);
      if (storedTypingMode === "Tamil Keyboard" || storedTypingMode === "English" || storedTypingMode === "Sinhala Keyboard" || storedTypingMode === "Singlish to Sinhala") {
        setPreferredTypingMode(storedTypingMode);
      }
      preferencesLoaded.current = true;
    } catch (e) {
      preferencesLoaded.current = true;
      setError(e instanceof Error ? e.message : "Could not read local preferences.");
    }
  }, []);
  useEffect(() => {
    if (!preferencesLoaded.current) return;
    try { localStorage.setItem(`little-paper-design-language:${getActiveTenantId()}`, preferredLanguage); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save the language preference."); }
  }, [preferredLanguage]);
  useEffect(() => {
    if (!preferencesLoaded.current) return;
    try { localStorage.setItem(`little-paper-typing-mode:${getActiveTenantId()}`, preferredTypingMode); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save the text input mode."); }
  }, [preferredTypingMode]);
  useEffect(() => {
    const next: Record<string, string> = {};
    for (const asset of assets) next[asset.id] = URL.createObjectURL(asset.blob);
    setUploadedAssetUrls(next);
    return () => Object.values(next).forEach(URL.revokeObjectURL);
  }, [assets]);
  useEffect(() => {
    if (!design) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      const saved = { ...design, updatedAt: Date.now(), lastUsedAt: Date.now() };
      try {
        await db.putDesign(saved);
        writeRecentIds(saved.id);
        setDesigns(prev => [saved, ...prev.filter(item => item.id !== saved.id)]);
        setRecentIds(readRecentIds());
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save the latest edit.");
      }
    }, 450);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  }, [design]);

  const sortedRecent = useMemo(() => recentIds.map(id => designs.find(d => d.id === id)).filter((d): d is StickerDesign => !!d), [recentIds, designs]);
  const visibleTemplates = templates.filter(t =>
    t.kind === kind &&
    (templateCollection === "premium" ? (premiumReferenceTemplateIds.has(t.id) || (premiumCategory === "Subject Badges" && t.labelMode==="subject" && t.id.startsWith("story-")))
        && (!premiumCategory || t.id.startsWith("story-") || premiumReferenceCategoryByBackground.get(t.backgroundAssetId ?? "") === premiumCategory)
        && (!premiumMode || t.labelMode === premiumMode)
        && (!premiumFavouritesOnly || t.favourite)
      : templateCollection === "kawaii" ? kawaiiSchoolTemplateIds.has(t.id)
      : templateCollection === "bw" ? blackAndWhiteLabelTemplateIds.has(t.id)
      : templateCollection === "custom" ? customDesignTemplateIds.has(t.id)
      : templateCollection === "new" ? allNewTemplateIds.has(t.id) && !blackAndWhiteLabelTemplateIds.has(t.id) && !customDesignTemplateIds.has(t.id)
        : !allNewTemplateIds.has(t.id)) &&
    (templateCollection !== "new" || printableLabelGroup === "All Templates" || (() => {
      if (kawaiiSchoolTemplateIds.has(t.id)) return printableLabelGroup === "Cartoon" || printableLabelGroup === "Full Details";
      const mode = printableLabelModeById.get(t.id) ?? t.labelMode;
      if (t.id.startsWith("story-") && printableLabelGroup === "Cartoon") return true;
      if (printableLabelGroup === "Full Details") return mode === "full";
      if (printableLabelGroup === "Name Only") return mode === "name";
      if (printableLabelGroup === "Subject Only") return mode === "subject";
      return printableLabelGroupById.get(t.id) === printableLabelGroup
        || printableLabelGroup === "Other Designs" && !printableLabelGroupById.has(t.id);
    })()) &&
    (t.name.toLowerCase().includes(search.toLowerCase()) || translateUiText(t.name, appLanguage).toLowerCase().includes(search.toLowerCase()))
  );
  const subjectTemplateId = selectedTemplateId === CUSTOM_SIZE_TEMPLATE_ID ? customStyleTemplateId : selectedTemplateId;
  const templateMode = templates.find(template => template.id === subjectTemplateId)?.labelMode
    ?? printableLabelModeById.get(subjectTemplateId)
    ?? "full";
  const useStudentVersion = studentMode && templateMode === "subject";
  const selectedLabelMode = useStudentVersion ? "full" : templateMode;
  const settingsSubjects = useMemo(() => {
    const defaults = new Set(Object.values(subjectPresets).flat().map(item => item.en.toLowerCase()));
    return addMissingStarterSubjects([], Object.values(subjectOptions).flat().filter(item => !defaults.has(item.en.trim().toLowerCase())));
  }, [subjectOptions]);
  const availableSubjects = useMemo(() => {
    const grade = Number(student.grade.replace(/\D/g, ""));
    const band = grade >= 12 ? "12-13" : grade >= 6 ? "6-11" : "1-5";
    const gradeSubjects = subjectOptions[band] ?? subjectOptions["1-5"];
    const subjectsByName = new Map(addMissingStarterSubjects(gradeSubjects, settingsSubjects).map(subject => [subject.en, subject]));
    for (const subject of englishBookSubjectOptions) subjectsByName.set(subject.en, subject);
    if (selectedLabelMode === "subject") {
      for (const subject of illustratedSubjectOptions) subjectsByName.set(subject.en, subject);
    }
    return [...subjectsByName.values()];
  }, [student.grade, subjectOptions, selectedLabelMode, settingsSubjects]);
  const allSubjectOptions = useMemo(() => addMissingStarterSubjects(
    addMissingStarterSubjects(availableSubjects, Object.values(subjectOptions).flat()),
    illustratedSubjectOptions
  ), [availableSubjects, subjectOptions]);
  const subjectCategories = [
    { id: "grade", label: "Current grade", subjects: availableSubjects },
    { id: "all", label: "All subjects", subjects: allSubjectOptions },
    { id: "primary", label: "Grades 1-5", subjects: subjectOptions["1-5"] },
    { id: "secondary", label: "Grades 6-11", subjects: subjectOptions["6-11"] },
    { id: "curriculum-2027", label: "New curriculum 2027", subjects: [
      ...schoolSubjectGroups["primary-books"], ...schoolSubjectGroups["curriculum-2027"]
    ] },
    { id: "ol-basket-1", label: "O/L Basket 1", subjects: schoolSubjectGroups["ol-basket-1"] },
    { id: "ol-basket-2", label: "O/L Basket 2", subjects: schoolSubjectGroups["ol-basket-2"] },
    { id: "ol-basket-3", label: "O/L Basket 3", subjects: schoolSubjectGroups["ol-basket-3"] },
    { id: "advanced-level", label: "Grades 12-13 / A/L", subjects: subjectOptions["12-13"] },
    { id: "additional-books", label: "Additional books", subjects: [
      ...schoolSubjectGroups["primary-books"], ...schoolSubjectGroups["additional-books"], ...writingBooks, ...englishBookSubjectOptions
    ] },
    { id: "custom", label: "Custom subject", subjects: [] }
  ];
  const browsedSubjects = addMissingStarterSubjects(subjectCategories.find(category => category.id === subjectCategory)?.subjects ?? availableSubjects, settingsSubjects);
  const selectedSubjectEntries = useMemo(() => [
    ...subjectsSelected.map(value => {
      const option = allSubjectOptions.find(subject => subject.en === value);
      const subject = usesEnglishMedium(value) ? value : option && mediumPrefs[value] === "Local" && language.startsWith("Sinhala")
        ? option.si.trim() || value : option ? subjectNameForLanguage(option, language) : localizeEnteredSubject(value, language);
      return { key: value, label: selectedLabelMode === "full" && student.stream ? `${student.stream} · ${subject}` : subject };
    }),
    ...customSubjects.map(subject => ({ key: subject, label: usesEnglishMedium(subject) ? subject : localizeEnteredSubject(subject, language) })),
    ...(student.customSubject.trim() && ![...subjectsSelected, ...customSubjects].some(subject => subject.toLocaleLowerCase() === student.customSubject.trim().toLocaleLowerCase())
      ? [{ key: student.customSubject.trim(), label: usesEnglishMedium(student.customSubject.trim()) ? student.customSubject.trim() : localizeEnteredSubject(student.customSubject, language) }]
      : [])
  ], [mediumPrefs, usesEnglishMedium, allSubjectOptions, customSubjects, language, selectedLabelMode, student.customSubject, student.stream, subjectsSelected]);
  const englishLabels = selectedSubjectEntries.filter(item => usesEnglishMedium(item.key)).map(item => item.label);
  const selectedSubjectLabels = useMemo(() => selectedSubjectEntries.map(item => item.label), [selectedSubjectEntries]);
  const defaultSubject = selectedLabelMode === "subject"
    ? premiumDefaultSubject(subjectTemplateId, language === "English" || language === "Tamil")
    : "";
  const labelSubjects = selectedLabelMode === "name" ? []
    : selectedSubjectLabels.length ? selectedSubjectLabels
      : defaultSubject ? [localizeEnteredSubject(defaultSubject, language)] : [];
  const getDetailsSubjectStyle = (key: string, label: string) => {
    const assigned = subjectStyles.get(key);
    if (assigned !== undefined || selectedLabelMode !== "subject") return assigned;
    return getIllustratedSubjectStyle(subjectTemplateId, language, key, label);
  };
  const rememberSubjects = (values: string[]) => {
    const { additions, selected } = resolveSubjectEntries(values, Object.values(subjectOptions).flat());
    if (additions.length) void saveSubjectGroup("shared", [...subjectOptions.shared, ...additions]);
    return selected;
  };
  const rememberSubject = (input: string) => rememberSubjects([input])[0]?.id ?? "";
  const addCustomSubject = () => {
    const value = student.customSubject.trim();
    if (!value) return;
    const existingSubjects = [...subjectsSelected, ...customSubjects].map(subject => subject.trim().toLocaleLowerCase());
    if (existingSubjects.includes(value.toLocaleLowerCase())) {
      setError("That subject has already been added.");
      return;
    }
    if (usesEnglishMedium(value)) {
      setStudent(previous => ({
        ...previous,
        englishName: previous.englishName || (containsLocalScript(previous.name) ? "" : previous.name),
        englishSchool: previous.englishSchool || (containsLocalScript(previous.school) ? "" : previous.school)
      }));
    }
    rememberSubjects([value]);
    setCustomSubjects(previous => [...previous, value]);
    setSubjectCopies(previous => ({ ...previous, [value]: previous[value] ?? 1 }));
    setStudent(previous => ({ ...previous, customSubject: "" }));
    transliterationDrafts.current.customSubject = { rawValue: "", displayedValue: "" };
    setError("");
  };
  const addSubjectList = (items: string[]) => {
    const known = new Set(selectedSubjectEntries.map(item => item.label.toLocaleLowerCase()));
    const additions = items.map(value => value.trim()).filter(value => {
      const label = localizeEnteredSubject(value, language).toLocaleLowerCase();
      if (!value || known.has(label)) return false;
      known.add(label);
      return true;
    });
    if (additions.length) {
      rememberSubjects(additions);
      setCustomSubjects(previous => [...previous, ...additions]);
      setError("");
    }
  };
  const toggleSubjectSelection = (value: string) => {
    if (usesEnglishMedium(value)) setInvalidDetail(null);
    if (customSubjects.includes(value)) {
      setCustomSubjects(previous => previous.filter(item => item !== value));
      return;
    }
    if (subjectsSelected.includes(value)) {
      setSubjectsSelected(previous => previous.filter(subject => subject !== value));
      setSubjectCopies(previous => {
        const next = { ...previous };
        delete next[value];
        return next;
      });
      return;
    }
    if (usesEnglishMedium(value)) {
      setStudent(previous => ({
        ...previous,
        englishName: previous.englishName || (containsLocalScript(previous.name) ? "" : previous.name),
        englishSchool: previous.englishSchool || (containsLocalScript(previous.school) ? "" : previous.school)
      }));
    }
    setSubjectsSelected(previous => [...previous, value]);
    setSubjectCopies(previous => ({ ...previous, [value]: previous[value] ?? 1 }));
  };
  const filteredSubjects = useMemo(() => {
    const queries = new Set([subjectSearch.toLocaleLowerCase()]);
    if (language === "Sinhala" && transliterationStatus === "ready") queries.add(transliterateSinglish(subjectSearch).toLocaleLowerCase());
    return browsedSubjects.filter(subject => {
      const labels = `${subject.en} ${subject.si} ${subjectNameForLanguage(subject, language)}`.toLocaleLowerCase();
      return [...queries].some(query => labels.includes(query));
    });
  }, [browsedSubjects, language, subjectSearch, transliterationStatus]);
  const printSubjects = useMemo(() => design ? getPrintSubjects(design) : [], [design]);
  const circleLayoutGap = design ? outerCirclePadding(design) : 0;
  const layoutWidth = (design?.widthMm ?? 0) + circleLayoutGap * 2;
  const layoutHeight = (design?.heightMm ?? 0) + circleLayoutGap * 2;
  // The circle expands the sticker footprint; keep the user's paper margin unchanged.
  // Adding the circle gap to both would reject otherwise valid A4 layouts.
  const layoutMargin = margin;
  const autoFillA4 = Boolean(design?.fillableMode) && !design?.printSubjects?.length && design?.id !== manualCopyDesignId;
  const sheetCopies = useMemo(() => {
    if (!design || !autoFillA4) return copies;
    const [width, height] = printOrientation === "portrait" ? [210, 297] : [297, 210];
    try {
      return calculateSheetLayout(layoutWidth, layoutHeight, 1, layoutMargin, gapX, gapY, width, height).perPage;
    } catch { return 1; }
  }, [autoFillA4, copies, design, gapX, gapY, margin, printOrientation, layoutWidth, layoutHeight, layoutMargin]);
  const printSubjectQuantities = useMemo(() => {
    try { return design ? getPrintSubjectCopies(design, sheetCopies) : []; }
    catch { return []; }
  }, [sheetCopies, design]);
  const printStickerSubjects = useMemo(() => {
    try { return expandPrintSubjectCopies(printSubjectQuantities); }
    catch { return []; }
  }, [printSubjectQuantities]);
  const totalPrintStickers = printStickerSubjects.length;
  const updateCopies = (value: string) => {
    const parsed = Number(value);
    setCopies(Number.isFinite(parsed) ? Math.min(1000, Math.max(1, Math.trunc(parsed))) : 1);
    setPrintPage(0);
  };
  const updatePrintSubjectQuantity = (subject: string, quantity: number) => {
    if (!design) return;
    const quantities = getPrintSubjectCopies(design, copies)
      .map(item => item.subject === subject ? { ...item, copies: quantity } : item);
    patchDesign({ printSubjectCopies: quantities });
    setPrintPage(0);
  };
  const assignedStyles = useMemo(() => new Map((design?.printSubjectStyles ?? [])
    .filter(item => item.templateId !== design?.templateId)
    .map(({ subject, templateId }) => [subject, subjectStyleOptions.find(template => template.id === templateId)] as const)
    .filter(entry => entry[1] !== undefined)), [design?.printSubjectStyles, design?.templateId, subjectStyleOptions]);
  const styledCards = useMemo(() => {
    if (!design || (!assignedStyles.size && !design.sharedSubjectPhotoAssetId && !design.printSubjectStyles?.some(item => item.photoAssetId !== undefined || item.photoLayers?.length)) || design.kind !== "sticker" || design.labelMode === "name") return null;
    return new Map(printSubjectQuantities.map(({ subject }) => {
      const { assetId, layout, layers } = resolveSubjectPhoto(design, subject);
      return [subject, withSubjectPhoto(createStyledPrintSticker(design, subject, assignedStyles.get(subject)), assetId, layout, layers)];
    }));
  }, [assignedStyles, design, printSubjectQuantities]);
  const sheetLayout = useMemo(() => {
    if (!design || !totalPrintStickers) return null;
    const [width, height] = printOrientation === "portrait" ? [210, 297] : [297, 210];
    try {
      if (styledCards && [...styledCards.values()].some(card => card.widthMm !== design.widthMm || card.heightMm !== design.heightMm)) {
        const mixed = arrangeMixedSheets(printStickerSubjects.map(subject => {
          const sticker = styledCards.get(subject)!;
          return { sticker, widthMm: sticker.widthMm + circleLayoutGap * 2, heightMm: sticker.heightMm + circleLayoutGap * 2 };
        }), layoutMargin, gapX, gapY, width, height).map(page => page.map(({ sticker, x, y }) => ({ sticker: sticker.sticker, x, y })));
        return { mixed, pages: mixed.length, columns: 0, rows: 0, perPage: 0 };
      }
      return { ...calculateSheetLayout(layoutWidth, layoutHeight, totalPrintStickers, layoutMargin, gapX, gapY, width, height), mixed: undefined };
    } catch { return null; }
  }, [design, styledCards, printStickerSubjects, totalPrintStickers, margin, gapX, gapY, printOrientation, layoutWidth, layoutHeight, layoutMargin, circleLayoutGap]);
  const updateSubjectStyle = (subject: string, templateId: string) => {
    if (!design) return;
    if (templateId === design.templateId) templateId = "";
    const styles = design.printSubjectStyles ?? [];
    const previous = styles.find(item => item.subject === subject);
    const photoAssetId = previous?.photoAssetId;
    const textStyles = design.independentSubjectText ? previous?.textStyles
      : templateId ? styles.find(item => item.templateId === templateId && item.textStyles)?.textStyles : undefined;
    const remaining = styles.filter(item => item.subject !== subject);
    patchDesign({ printSubjectStyles: templateId || photoAssetId !== undefined || previous?.photoLayout || design.labelMode === "subject"
      ? [...remaining, { ...previous, subject, templateId, textStyles }] : remaining });
    setPrintPage(0);
  };
  const resizeStickerTemplate = (
    size: Partial<Pick<StickerDesign, "widthMm" | "heightMm">>, template?: StickerTemplate, syncInputs = true
  ) => {
    if (!design) return;
    const current = template ? design.templateStickerSizes?.[template.id] ?? template : design;
    const next = resizeTemplateStickers(design, template?.id ?? design.templateId, current, size);
    patchDesign(next);
    if (syncInputs && !template && design.customDimensionUnit) {
      setDesignWidthInput(formatMeasurement(next.widthMm, design.customDimensionUnit));
      setDesignHeightInput(formatMeasurement(next.heightMm, design.customDimensionUnit));
    }
    setPrintPage(0);
  };
  const stickerSizePanel = (job: StickerDesign) => {
    const used = [...new Map([...assignedStyles.values()].filter(t => !!t).map(t => [t.id, t])).values()];
    const target = used.find(item => item.id === printSizeTemplateId);
    const all = printSizeTemplateId === allPrintTemplates || (printSizeTemplateId !== "" && !target);
    const sizeFor = (item: StickerTemplate) => job.templateStickerSizes?.[item.id] ?? item;
    const size = all ? {
      widthMm: used.every(t => sizeFor(t).widthMm === job.widthMm) ? job.widthMm : undefined,
      heightMm: used.every(t => sizeFor(t).heightMm === job.heightMm) ? job.heightMm : undefined
    } : target ? sizeFor(target) : job;
    const applyAll = (change: Partial<StickerSize>) => {
      const next = resizeStickerSet(job, used, change);
      patchDesign(next);
      if (job.customDimensionUnit) {
        setDesignWidthInput(formatMeasurement(next.widthMm, job.customDimensionUnit));
        setDesignHeightInput(formatMeasurement(next.heightMm, job.customDimensionUnit));
      }
      setPrintPage(0);
    };
    const set = subjectPrintSets.find(item => item.id === job.subjectPrintSetId);
    return <section className="sticker-sizes space-y-3" id="sticker-sizes">
      <h3 className="text-sm font-bold">Sticker sizes in mm</h3>
      {used.length > 0 && <label className="field-label block">Apply size to
        <select className="text-input mt-1" value={all ? allPrintTemplates : target?.id ?? ""} onChange={event => setPrintSizeTemplateId(event.target.value)}>
          <option value={allPrintTemplates}>All stickers</option>
          <option value="">{set ? subjectPrintSetLabel(set.templates[0], job.language) : "Main design"}</option>
          {used.map(t => <option key={t.id} value={t.id}>{set ? subjectPrintSetLabel(t, job.language) : t.name}</option>)}
        </select>
      </label>}
      {all && <p className="text-xs">Applies to all stickers on all pages.</p>}
      <StickerSizes size={size} change={all ? applyAll : value => resizeStickerTemplate(value, target)}/>
      {!all && used.length > 0 && <button type="button" className="small-action"
        onClick={() => { applyAll({ widthMm: size.widthMm, heightMm: size.heightMm }); setPrintSizeTemplateId(allPrintTemplates); }}>
        Use this size for the whole set
      </button>}
    </section>;
  };
  const updateSheetSubjects = (items: string[]) => {
    if (!design) return;
    const subjects = new Map(printSubjectQuantities.filter(item => item.subject.trim() || design.includeSubjectless)
      .map(item => [item.subject.toLocaleLowerCase(), item]));
    const englishSubjects = new Set(design.englishSubjects ?? getPrintSubjects(design).filter(isEnglishCardSubject));
    const addedStyles = [];
    let added = "";
    for (const value of items) {
      if (!value.trim()) continue;
      const english = usesEnglishMedium(value.trim());
      const subject = english ? value.trim() : localizeEnteredSubject(value.trim(), design.language);
      const key = subject.toLocaleLowerCase();
      if (subjects.has(key)) continue;
      if (english) englishSubjects.add(subject);
      subjects.set(key, { subject, copies: 1 });
      added ||= subject;
      if (design.labelMode === "subject") {
        const templateId = getIllustratedSubjectStyle(design.customStyleTemplateId ?? design.templateId, design.language, value, subject);
        addedStyles.push({ subject, templateId });
      }
    }
    const entries = [...subjects.values()];
    if (!added) return;
    const readDetail = (field: string) => design.texts.find(text => text.field === field)?.text ?? "";
    const name = design.englishCardName ?? readDetail("name");
    const school = design.englishCardSchool ?? readDetail("school");
    const needsEnglish = design.labelMode === "full" && entries.some(item => englishSubjects.has(item.subject));
    if (needsEnglish && (!name.trim() || containsLocalScript(name) || containsLocalScript(school))) {
      setError("Use Back to details / add subjects to enter the English name and school before adding this subject.");
      return;
    }
    const englishLine = englishGradeLine(design.defaultCardGrade ?? readDetail("grade"), "", design.englishGradeOverride ?? design.englishCardGrade ?? "", gradeClassFormat);
    if (needsEnglish && englishLine.invalid) {
      setError(translateUiText(gradeError, appLanguage));
      document.getElementById("added-english-grade")?.focus();
      return;
    }
    rememberSubjects(items);
    patchDesign({
      ...(needsEnglish ? {
        englishCardName: name, englishCardSchool: school,
        englishCardGrade: englishLine.value,
        defaultCardName: design.defaultCardName ?? readDetail("name"),
        defaultCardSchool: design.defaultCardSchool ?? readDetail("school"),
        defaultCardGrade: design.defaultCardGrade ?? readDetail("grade")
      } : {}),
      englishSubjects: [...englishSubjects],
      ...sheetSelection(design, entries),
      ...(addedStyles.length ? { printSubjectStyles: [...(design.printSubjectStyles ?? []), ...addedStyles] } : {}),
    });
    setPreviewSubject(added);
    setPrintPage(0);
  };
  const addSubjectless = () => {
    if (!design || design.includeSubjectless) return;
    patchDesign(sheetSelection(design, [...printSubjectQuantities.filter(item => item.subject), { subject: "", copies: 1 }]));
    setPreviewSubject(null);
    setPrintPage(0);
  };
  const removeSheetSubject = (subject: string) => {
    if (!design) return;
    const entries = printSubjectQuantities.filter(entry => entry.subject !== subject);
    if (design.independentSubjectText) {
      const medium = design.language === "Sinhala + English" ? "Sinhala" : design.language;
      const removed = getSubjectCardCatalog(Object.values(subjectOptions).flat())
        .find(item => subjectCardLabel(item, medium) === subject);
      if (removed) setSubjectCardIds(previous => previous.filter(id => id !== removed.id));
    }
    patchDesign(sheetSelection(design, entries));
    setPreviewSubject(entries[0]?.subject || null);
    setPrintPage(0);
  };

  const persistDesign = useCallback(async (next: StickerDesign, announce = false) => {
    const activeBeforeSave = currentDesign.current;
    const saved = { ...next, updatedAt: Date.now(), lastUsedAt: Date.now() };
    try {
      await db.putDesign(saved);
      writeRecentIds(saved.id);
      setDesigns(prev => [saved, ...prev.filter(d => d.id !== saved.id)]);
      setRecentIds(readRecentIds());
      const activeUnchanged = currentDesign.current === activeBeforeSave;
      if (activeUnchanged) {
        setGeneratedBatch(prev => prev.map(item => item.id === saved.id ? saved : item));
        setDesign(saved);
      }
      if (activeUnchanged && saved.customDimensionUnit) {
        setDesignWidthInput(formatMeasurement(saved.widthMm, saved.customDimensionUnit));
        setDesignHeightInput(formatMeasurement(saved.heightMm, saved.customDimensionUnit));
        setCustomUnit(saved.customDimensionUnit);
        setCustomWidthMm(saved.widthMm);
        setCustomHeightMm(saved.heightMm);
        setCustomWidthInput(formatMeasurement(saved.widthMm, saved.customDimensionUnit));
        setCustomHeightInput(formatMeasurement(saved.heightMm, saved.customDimensionUnit));
      }
      if (announce) setMessage("Design saved on this device.");
      setError("");
      return saved;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this design.");
    }
  }, [setDesign, setError, setMessage]);

  const showDesignEdit = (updated: StickerDesign) => {
    setDesign(updated);
    setGeneratedBatch(prev => prev.map(item => item.id === updated.id ? updated : item));
  };
  const editDesign = (update: (current: StickerDesign) => StickerDesign) => {
    const current = currentDesign.current;
    if (!current) return;
    const updated = update(current);
    if (updated === current) return;
    if (undoGesture.current !== true) {
      setUndoHistory(history => [...history.slice(-49), current]);
      setRedoHistory([]);
      if (undoGesture.current === false) undoGesture.current = true;
    }
    showDesignEdit(updated);
  };
  const patchDesign = (patch: Partial<StickerDesign>) => {
    editDesign(current => Object.entries(patch).every(([key, value]) => current[key as keyof StickerDesign] === value)
      ? current : { ...current, ...patch });
  };
  const undoDesignEdit = () => {
    const previous = undoHistory.at(-1);
    if (!previous || previous.id !== currentDesign.current?.id) return;
    setUndoHistory(history => history.slice(0, -1));
    setRedoHistory(history => [...history.slice(-49), currentDesign.current!]);
    showDesignEdit(previous);
    setSelectedTemplateId(previous.templateId);
    setPrintPage(0);
    if (previous.customDimensionUnit) {
      setDesignWidthInput(formatMeasurement(previous.widthMm, previous.customDimensionUnit));
      setDesignHeightInput(formatMeasurement(previous.heightMm, previous.customDimensionUnit));
    }
  };
  const redoDesignEdit = () => {
    const next = redoHistory.at(-1);
    const current = currentDesign.current;
    if (!next || !current || next.id !== current.id) return;
    setRedoHistory(history => history.slice(0, -1));
    setUndoHistory(history => [...history.slice(-49), current]);
    showDesignEdit(next);
    setSelectedTemplateId(next.templateId);
    setPrintPage(0);
  };
  const undoButton = () => <div className="flex gap-2">
    <button type="button" className="secondary-button !px-3" disabled={!undoHistory.length} onClick={undoDesignEdit}><RotateCcw size={15}/> Undo</button>
    <button type="button" className="secondary-button !px-3" disabled={!redoHistory.length} onClick={redoDesignEdit}><RotateCcw size={15} className="rotate-180"/> Redo</button>
  </div>;
  const updateCustomDesignDimension = (axis: "width" | "height", value: number, unit: MeasurementUnit, rawValue: string) => {
    if (!design) return;
    if (axis === "width") setDesignWidthInput(rawValue);
    else setDesignHeightInput(rawValue);
    const millimeters = measurementToMillimeters(value, unit);
    const preserveArtworkRatio = design.kind === "cover" && isPremiumDesign(design);
    const widthMm = axis === "width" ? millimeters : preserveArtworkRatio ? millimeters * design.widthMm / design.heightMm : design.widthMm;
    const heightMm = axis === "height" ? millimeters : preserveArtworkRatio ? millimeters * design.heightMm / design.widthMm : design.heightMm;
    if (!isSupportedCustomSize(widthMm, heightMm)) {
      setError(axis === "width"
        ? "Width must be between 20 and 200 mm (0.79–7.87 in or 2–20 cm)."
        : "Height must be between 15 and 280 mm (0.59–11.02 in or 1.5–28 cm).");
      return;
    }
    if (design.kind === "sticker") resizeStickerTemplate({ widthMm, heightMm }, undefined, false);
    else patchDesign({ widthMm, heightMm });
    if (preserveArtworkRatio) {
      if (axis === "width") setDesignHeightInput(formatMeasurement(heightMm, unit));
      else setDesignWidthInput(formatMeasurement(widthMm, unit));
    }
    setError("");
  };
  const updateCreationDimension = (axis: "width" | "height", rawValue: string) => {
    if (axis === "width") setCustomWidthInput(rawValue);
    else setCustomHeightInput(rawValue);
    const value = Number(rawValue);
    const millimeters = measurementToMillimeters(value, customUnit);
    const widthMm = axis === "width" ? millimeters : customWidthMm;
    const heightMm = axis === "height" ? millimeters : customHeightMm;
    if (rawValue.trim() && isSupportedCustomSize(widthMm, heightMm)) {
      if (axis === "width") setCustomWidthMm(millimeters);
      else setCustomHeightMm(millimeters);
      setError("");
    } else {
      setError(axis === "width"
        ? "Width must be between 20 and 200 mm (0.79–7.87 in or 2–20 cm)."
        : "Height must be between 15 and 280 mm (0.59–11.02 in or 1.5–28 cm).");
    }
  };
  const updateText = (textId: string, patch: Partial<TextElement>) => {
    if (!design) return;
    const target = design.texts.find(text => text.id === textId || text.field === textId);
    if (!target) return;
    const activeSubject = previewSubject === null ? "" : design.printSubjects?.includes(previewSubject)
      ? previewSubject
      : design.texts.find(text => text.field === "subject")?.text ?? "";
    const selectedSubjectIndex = target.field === "subject" && patch.text !== undefined
      ? design.printSubjects?.indexOf(activeSubject) ?? -1
      : -1;
    const selectedSubjects = selectedSubjectIndex >= 0 && design.printSubjects
      ? design.printSubjects.map((subject, index) => index === selectedSubjectIndex ? patch.text!.trim() : subject)
      : undefined;
    const selectedSubjectCopies = selectedSubjectIndex >= 0 && design.printSubjectCopies
      ? design.printSubjectCopies.map(item => item.subject === activeSubject ? { ...item, subject: patch.text!.trim() } : item)
      : undefined;
    const updatedTexts = design.texts.map(text => text.id === target.id ? { ...text, ...patch } : text);
    const previousCustomCount = design.texts.filter(text => text.field === "custom" && text.visible && text.text.trim()).length;
    const nextCustomCount = updatedTexts.filter(text => text.field === "custom" && text.visible && text.text.trim()).length;
    const englishPreview = usesEnglishDetails(design, activeSubject);
    patchDesign({
      texts: isPremiumDesign(design) || previousCustomCount === nextCustomCount ? updatedTexts : reflowForCustomFields(updatedTexts),
      ...(selectedSubjects && design.cardAdjustments ? {
        cardAdjustments: design.cardAdjustments.map(item => !item.templateDefault && item.subject === activeSubject ? { ...item, subject: patch.text!.trim() } : item)
      } : {}),
      ...(selectedSubjects ? { printSubjects: selectedSubjects, englishSubjects: design.englishSubjects?.map(label => label === activeSubject ? patch.text!.trim() : label) } : {}),
      ...(selectedSubjectCopies ? { printSubjectCopies: selectedSubjectCopies } : {}),
      ...(selectedSubjects && design.printSubjectStyles ? {
        printSubjectStyles: design.printSubjectStyles.map(item => item.subject === activeSubject ? { ...item, subject: patch.text!.trim() } : item)
      } : {}),
      ...(englishPreview && target.field === "name" && patch.text !== undefined ? { englishCardName: patch.text } : {}),
      ...(englishPreview && target.field === "grade" && patch.text !== undefined ? { englishCardGrade: patch.text, englishGradeOverride: patch.text } : {}),
      ...(englishPreview && target.field === "school" && patch.text !== undefined ? { englishCardSchool: patch.text } : {}),
      ...(!englishPreview && target.field === "name" && patch.text !== undefined ? { defaultCardName: patch.text } : {}),
      ...(!englishPreview && target.field === "grade" && patch.text !== undefined ? { defaultCardGrade: patch.text } : {}),
      ...(!englishPreview && target.field === "school" && patch.text !== undefined ? { defaultCardSchool: patch.text } : {})
    });
  };
  const updateStickerTextInput = (apply: (patch: Partial<CardRow>) => void, text: TextElement, nextValue: string, selectionStart: number, isComposing = false) => {
    const draftKey = `sticker:${text.id}`;
    if (typingMode !== "Singlish to Sinhala" || transliterationStatus !== "ready") {
      transliterationDrafts.current[draftKey] = { rawValue: nextValue, displayedValue: nextValue };
      apply({ text: nextValue, ...(!text.text.trim() ? { visible: !!nextValue.trim() } : {}) });
      return;
    }

    const currentDraft = transliterationDrafts.current[draftKey] ?? { rawValue: text.text, displayedValue: text.text };
    if (isComposing) {
      transliterationDrafts.current[draftKey] = { rawValue: nextValue, displayedValue: nextValue };
      apply({ text: nextValue, ...(!text.text.trim() ? { visible: !!nextValue.trim() } : {}) });
      return;
    }

    const result = updateLiveTransliterationDraft(currentDraft, nextValue, selectionStart);
    transliterationDrafts.current[draftKey] = result.draft;
    apply({ text: result.draft.displayedValue, ...(!text.text.trim() ? { visible: !!result.draft.displayedValue.trim() } : {}) });
    requestAnimationFrame(() => {
      const input = stickerTextInputRef.current;
      if (input && document.activeElement === input) input.setSelectionRange(result.caret, result.caret);
    });
  };
  const rememberStickerTextSelection = (textId: string, input: HTMLTextAreaElement) => {
    stickerTextSelectionRef.current = {
      textId,
      start: input.selectionStart,
      end: input.selectionEnd
    };
  };
  const beginStickerTextInput = (text: TextElement, currentText = text.text) => {
    transliterationDrafts.current[`sticker:${text.id}`] = { rawValue: currentText, displayedValue: currentText };
  };
  const addCustomText = () => {
    if (!design) return;
    const standalone = hasOnlyCustomText(design.texts);
    const customCount = design.texts.filter(text => text.field === "custom").length;
    if (!standalone && customCount >= 3) {
      setMessage("A sticker can have up to three extra fields to keep the printed text readable.");
      return;
    }
    const position = standalone ? getBlankStickerTextPosition(design.texts) : undefined;
    const text: TextElement = {
      id: uid(),
      field: "custom",
      customLabel: standalone ? undefined : "Student ID",
      text: "",
      visible: false,
      fontFamily: "Inter",
      fontSize: standalone ? 16 : 9,
      height: position?.height ?? 12,
      wrap: true,
      color: design.texts.find(item => item.field === "name")?.color ?? design.borderColor,
      bold: false,
      align: "center",
      x: standalone ? 50 : 66,
      y: position?.y ?? 89,
      width: standalone ? 84 : 62,
      rotation: 0,
      lineHeight: 1.12,
      letterSpacing: 0
    };
    const nextTexts = [...design.texts, text];
    patchDesign({ texts: isPremiumDesign(design) ? nextTexts : reflowForCustomFields(nextTexts) });
    setSelectedText(text.id);
    if (position?.overlaps) setMessage("Text added. Move or resize the text boxes to make room.");
    requestAnimationFrame(() => stickerTextInputRef.current?.focus());
  };
  const removeCustomText = (textId: string) => {
    if (!design) return;
    const remaining = design.texts.filter(text => text.id !== textId);
    patchDesign({ texts: isPremiumDesign(design) ? remaining : reflowForCustomFields(remaining) });
    setSelectedText("name");
  };
  const beginStudentInput = (field: keyof typeof student) => {
    transliterationDrafts.current[field] = { rawValue: student[field], displayedValue: student[field] };
  };
  const finishStudentComposition = (field: keyof typeof student, value: string, selectionStart: number) => {
    composingStudentFields.current.delete(field);
    updateStudentInput(field, value, selectionStart);
  };
  const updateStudentInput = (
    field: keyof typeof student,
    nextValue: string,
    selectionStart = nextValue.length,
    isComposing = false
  ): string => {
    const shouldTransliterate = typingMode === "Singlish to Sinhala"
      && transliterationStatus === "ready"
      && (field === "name" || field === "school" || field === "customSubject");
    if (!shouldTransliterate) {
      setStudent(previous => ({ ...previous, [field]: nextValue }));
      return nextValue;
    }

    const currentDraft = transliterationDrafts.current[field] ?? {
      rawValue: student[field],
      displayedValue: student[field]
    };
    if (isComposing) {
      transliterationDrafts.current[field] = { rawValue: nextValue, displayedValue: nextValue };
      setStudent(previous => ({ ...previous, [field]: nextValue }));
      return nextValue;
    }

    const result = updateLiveTransliterationDraft(currentDraft, nextValue, selectionStart);
    transliterationDrafts.current[field] = result.draft;
    setStudent(previous => ({ ...previous, [field]: result.draft.displayedValue }));
    requestAnimationFrame(() => {
      const input = studentInputRefs.current[field];
      if (input && document.activeElement === input) input.setSelectionRange(result.caret, result.caret);
    });
    return result.draft.displayedValue;
  };

  const openDesign = async (item: StickerDesign) => {
    const normalized = normalizeDesign(item);
    const settings = normalized.sheetSettings;
    setPrintSizeTemplateId(allPrintTemplates);
    setCopies(settings?.copies ?? 1);
    setManualCopyDesignId(settings && normalized.fillableMode && !settings.autoFill ? normalized.id : "");
    setPrintPage(0);
    setMargin(settings?.margin ?? 4);
    setGapX(settings?.gapX ?? 1);
    setGapY(settings?.gapY ?? 1);
    setPrintOrientation(settings?.orientation ?? "portrait");
    if (normalized.customDimensionUnit) {
      setDesignWidthInput(formatMeasurement(normalized.widthMm, normalized.customDimensionUnit));
      setDesignHeightInput(formatMeasurement(normalized.heightMm, normalized.customDimensionUnit));
      setCustomUnit(normalized.customDimensionUnit);
      setCustomWidthMm(normalized.widthMm);
      setCustomHeightMm(normalized.heightMm);
      setCustomWidthInput(formatMeasurement(normalized.widthMm, normalized.customDimensionUnit));
      setCustomHeightInput(formatMeasurement(normalized.heightMm, normalized.customDimensionUnit));
      setCustomStyleTemplateId(normalized.customStyleTemplateId ?? CUSTOM_SIZE_TEMPLATE_ID);
    }
    if (!generatedBatch.some(batchItem => batchItem.id === normalized.id)) setGeneratedBatch([]);
    setUndoHistory([]);
    setDesign(normalized);
    setDraftBackgroundAssetId(normalized.backgroundAssetId);
    setStalePrintId(undefined);
    setPreviewSubject("");
    setSelectedText(normalized.labelMode === "subject" ? "subject" : "name");
    changeSection("Create sticker");
    await persistDesign(normalized);
  };
  const backToSubjectSelection = async () => {
    if (!design) return;
    const savedSubjects = getPrintSubjects(design);
    const selectedOptions: string[] = [];
    const restoredCustomSubjects: string[] = [];
    const restoredSubjectCopies: Record<string, number> = {};
    const restoredStyles = new Map<string, string>();
    const restoredPhotos = new Map<string, string | null>();
    const restoredPhotoLayouts = new Map<string, SubjectPhotoLayout>();
    const restoredTextStyles = new Map<string, { templateId: string; textStyles: SubjectTextStyles }>();
    let restoredStream = "";
    setIncludeBlank(savedSubjects.includes("") && savedSubjects.length > 1);
    setStudentMode(design.labelMode === "full" && templates.find(t => t.id === design.templateId)?.labelMode === "subject");
    setDraftFrames({ [design.customStyleTemplateId ?? design.templateId]: { borderWidth: design.borderWidth, borderStyle: design.borderStyle, innerBorder: design.innerBorder } });
    for (const label of savedSubjects) {
      if (!label) {
        setCopies(design.printSubjectCopies?.find(item => !item.subject)?.copies ?? copies);
        continue;
      }
      const savedCopies = design.printSubjectCopies?.find(item => item.subject === label)?.copies;
      const matchingOption = allSubjectOptions.find(option => {
        const localizedName = subjectNameForLanguage(option, design.language);
        if (label === option.en || label === option.si || label === localizedName) return true;
        const streamLabel = ` · ${localizedName}`;
        if (label.endsWith(streamLabel)) {
          restoredStream = label.slice(0, -streamLabel.length);
          return true;
        }
        return false;
      });
      const style = design.printSubjectStyles?.find(item => item.subject === label);
      if (style) restoredStyles.set(matchingOption?.en ?? label, style.templateId);
      if (style?.photoAssetId !== undefined) restoredPhotos.set(matchingOption?.en ?? label, style.photoAssetId);
      if (style?.photoLayout) restoredPhotoLayouts.set(matchingOption?.en ?? label, style.photoLayout);
      if (style?.textStyles) restoredTextStyles.set(matchingOption?.en ?? label, { templateId: style.templateId, textStyles: style.textStyles });
      if (matchingOption) {
        selectedOptions.push(matchingOption.en);
        restoredSubjectCopies[matchingOption.en] = savedCopies ?? 1;
      } else {
        restoredCustomSubjects.push(label);
        restoredSubjectCopies[label] = savedCopies ?? 1;
      }
    }
    const textFor = (field: TextElement["field"]) => design.texts.find(text => text.field === field)?.text ?? "";
    const savedGrade = design.defaultCardGrade ?? textFor("grade");
    const savedClass = /^(.+?)(?:\s*[-–]\s*|\s*·\s*(?:class|வகுப்பு)\s+)(?:class\s+)?(.+)$/i.exec(savedGrade);
    setShowClassDivision(Boolean(savedClass));
    setClassDivisionCustom(Boolean(savedClass?.[2] && !["A", "B", "C", "D", "E", "F"].includes(savedClass[2].toUpperCase())));
    setStudent(previous => ({
      ...previous,
      name: design.defaultCardName ?? textFor("name"),
      grade: savedClass?.[1] ?? savedGrade,
      classDivision: savedClass?.[2] ?? "",
      school: design.defaultCardSchool ?? textFor("school"),
      bookTitle: design.texts.find(text => text.field === "custom" && text.customLabel === "Book title")?.text ?? "",
      teacher: design.texts.find(text => text.field === "custom" && text.customLabel === "Teacher")?.text ?? "",
      schoolYear: design.texts.find(text => text.field === "custom" && text.customLabel === "Year")?.text ?? "",
      indexNumber: design.texts.find(text => text.field === "custom" && text.customLabel === "Index number")?.text ?? "",
      englishName: design.englishCardName ?? "",
      englishGrade: design.englishGradeOverride ?? "",
      englishSchool: design.englishCardSchool ?? "",
      stream: restoredStream,
      customSubject: ""
    }));
    setSubjectsSelected(selectedOptions);
    setCustomSubjects(restoredCustomSubjects);
    setSubjectCopies(restoredSubjectCopies);
    setSubjectStyles(restoredStyles);
    setSubjectPhotos(restoredPhotos);
    setSharedSubjectPhoto(design.sharedSubjectPhotoAssetId);
    setDraftBackgroundAssetId(design.backgroundAssetId);
    setDraftPhotoLayouts(restoredPhotoLayouts);
    setDraftSharedPhotoLayout(design.sharedSubjectPhotoLayout);
    setDraftLayout({ cardAdjustments: design.cardAdjustments, writingAreas: design.writingAreas, hideCaptions: design.hideCaptions, phoneNumber: design.phoneNumber, extraDetails: design.extraDetails, omitSchoolWithoutSubject: design.omitSchoolWithoutSubject });
    setDraftTemplateSizes(design.kind === "sticker" ? {
      ...design.templateStickerSizes, [design.templateId]: { widthMm: design.widthMm, heightMm: design.heightMm }
    } : undefined);
    setSubjectTextStyles(restoredTextStyles);
    setKind(design.kind);
    if (language !== design.language) changeLanguage(design.language);
    setSelectedTemplateId(design.templateId);
    setPreviewSubject("");
    try {
      const saved = { ...design, updatedAt: Date.now(), lastUsedAt: Date.now() };
      await db.putDesign(saved);
      writeRecentIds(saved.id);
      setDesigns(previous => [saved, ...previous.filter(item => item.id !== saved.id)]);
      setRecentIds(readRecentIds());
      setDesign(null);
      setSelectedText("name");
      setError("");
      changeSection("Create sticker");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the current card before returning to subject selection.");
    }
  };
  const division = showClassDivision ? student.classDivision : "";
  const gradeLine = englishGradeLine(student.grade, division, student.englishGrade, gradeClassFormat);
  const automaticGrade = englishGradeLine(student.grade, division, "", gradeClassFormat);
  const gradeError = "The grade or class cannot be printed in English automatically. Enter the full English line, for example Grade 2 - Rose or Nursery.";
  const englishGradeInput = (design: StickerDesign) => design.labelMode === "full" && <label className="field-label mt-2 block">
      Grade and class in English
      <input id="added-english-grade" data-english-only="" className="text-input english-detail mt-1" dir="ltr" placeholder="Grade 2 - Rose"
        aria-invalid={error === translateUiText(gradeError, appLanguage)}
        value={design.englishGradeOverride ?? design.englishCardGrade ?? ""}
        onChange={event => {
          const value = event.target.value;
          patchDesign({ englishGradeOverride: value, englishCardGrade: value });
          if (value.trim() && !containsLocalScript(value)) setError("");
        }}/>
      {error === translateUiText(gradeError, appLanguage) && <span className="block text-xs text-red-600">{gradeError}</span>}
    </label>;
  const showDetailError = (field: "englishName" | "englishSchool" | "englishGrade", message: string) => {
    setInvalidDetail(field);
    setError(message);
    const input = studentInputRefs.current[field];
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
  };
  const generateDesign = async (template?: StickerTemplate) => {
    setInvalidDetail(null);
    const onlyEnglish = !(kind === "sticker" && includeBlank) && selectedLabelMode === "full" && englishLabels.length > 0 && englishLabels.length === labelSubjects.length;
    if (selectedLabelMode !== "subject" && !student.name.trim() && !onlyEnglish) { setError("Add the student name to create a sticker."); return; }
    const subjectLabels = labelSubjects;
    if (selectedLabelMode === "subject" && !subjectLabels.length) { setError("Add a subject to create this label."); return; }
    const englishSelected = selectedLabelMode === "full" && englishLabels.length > 0;
    const englishCardName = student.englishName.trim() || (!containsLocalScript(student.name) ? student.name.trim() : "");
    const englishCardSchool = student.englishSchool.trim() || (!containsLocalScript(student.school) ? student.school.trim() : "");
    const englishCardGrade = gradeLine.value;
    if (selectedLabelMode === "full" && englishSelected && (!englishCardName || containsLocalScript(englishCardName))) {
      showDetailError("englishName", "Enter the student name in English for the English subject card.");
      return;
    }
    if (selectedLabelMode === "full" && englishSelected && (containsLocalScript(englishCardSchool) || (student.school.trim() && !englishCardSchool))) {
      showDetailError("englishSchool", "Enter the school name in English for the English subject card.");
      return;
    }
    if (englishSelected && gradeLine.invalid) {
      showDetailError("englishGrade", translateUiText(gradeError, appLanguage));
      return;
    }
    if (selectedTemplateId === CUSTOM_SIZE_TEMPLATE_ID && (
      !customWidthInput.trim() || !customHeightInput.trim()
      || !isSupportedCustomSize(
        measurementToMillimeters(Number(customWidthInput), customUnit),
        measurementToMillimeters(Number(customHeightInput), customUnit)
      )
    )) {
      setError("Choose a custom sticker width from 20 to 200 mm and a height from 15 to 280 mm.");
      return;
    }
    const sourceTemplate = template ?? (selectedTemplateId === CUSTOM_SIZE_TEMPLATE_ID
      ? {
        ...(templates.find(item => item.id === customStyleTemplateId) ?? customSizeTemplate),
        id: CUSTOM_SIZE_TEMPLATE_ID,
        name: customSizeTemplate.name,
        customStyleTemplateId,
        customDimensionUnit: customUnit,
        widthMm: customWidthMm,
        heightMm: customHeightMm
      }
      : templates.find(t => t.id === selectedTemplateId && t.kind === kind) ?? userPictureTemplates.find(t => t.id === selectedTemplateId && t.kind === kind) ?? templates.find(t => t.kind === kind && t.favourite) ?? templates.find(t => t.kind === kind) ?? starterTemplates[0]);
    const selectedTemplate = useStudentVersion ? studentVersion(sourceTemplate) : sourceTemplate;
    const designName = selectedLabelMode === "subject" ? subjectLabels[0] : student.name.trim() || englishCardName;
    let nextDesign = createSubjectDesign(designName, {
      name: selectedLabelMode === "subject" ? "" : student.name.trim(),
      grade: selectedLabelMode === "full" ? formatGradeAndClass(student.grade, showClassDivision ? student.classDivision : "", language, false, gradeClassFormat) : "",
      school: selectedLabelMode === "full" ? student.school : ""
    }, subjectLabels, selectedTemplate, language, englishSelected
      ? { name: selectedLabelMode === "full" ? englishCardName : "", grade: selectedLabelMode === "full" ? englishCardGrade : "", school: selectedLabelMode === "full" ? englishCardSchool : "" }
      : undefined, selectedLabelMode === "full" ? englishLabels : undefined);
    const savedSize = draftTemplateSizes?.[selectedTemplate.id];
    if (savedSize && selectedTemplate.id !== CUSTOM_SIZE_TEMPLATE_ID) nextDesign = resizeSticker(nextDesign, savedSize);
    if (kind === "sticker") Object.assign(nextDesign, draftLayout, draftFrames[subjectTemplateId]);
    if (draftBackgroundAssetId !== undefined) {
      nextDesign.backgroundAssetId = draftBackgroundAssetId ?? undefined;
      nextDesign.stretchBackground = Boolean(draftBackgroundAssetId);
    }
    if (selectedLabelMode === "full") {
      nextDesign.englishGradeOverride = student.englishGrade.trim() || undefined;
      if (!englishSelected && (student.grade.trim() || division.trim())) nextDesign.englishCardGrade = gradeLine.value;
    }
    nextDesign.templateStickerSizes = draftTemplateSizes;
    const savedSubjectCopies = selectedLabelMode !== "name" && selectedSubjectEntries.length
      ? selectedSubjectEntries.map(({ key, label }) => ({ subject: label, copies: subjectCopies[key] ?? 1 }))
      : selectedLabelMode === "subject" && subjectLabels.length
        ? [{ subject: subjectLabels[0], copies }]
        : undefined;
    if (savedSubjectCopies?.length) {
      nextDesign.printSubjectCopies = savedSubjectCopies;
      if (kind === "sticker" && selectedLabelMode === "full" && includeBlank && selectedSubjectEntries.length) {
        nextDesign.includeSubjectless = true;
        nextDesign.printSubjectCopies.push({ subject: "", copies });
      }
    }
    if (!nextDesign.includeSubjectless) nextDesign.omitSchoolWithoutSubject = false;
    if (!savedSubjectCopies?.length) {
      nextDesign.sheetSettings = { autoFill: false, copies, margin, gapX, gapY, orientation: printOrientation };
    }
    if (kind === "sticker" && selectedLabelMode !== "name") {
      nextDesign.sharedSubjectPhotoAssetId = sharedSubjectPhoto;
      nextDesign.sharedSubjectPhotoLayout = draftSharedPhotoLayout;
      nextDesign.printSubjectStyles = selectedSubjectEntries.flatMap(({ key, label }) => {
        const assignedTemplate = getDetailsSubjectStyle(key, label);
        const templateId = assignedTemplate === selectedTemplate.id ? "" : assignedTemplate ?? "";
        const photoAssetId = subjectPhotos.get(key);
        const photoLayout = draftPhotoLayouts.get(key);
        const savedStyle = subjectTextStyles.get(key);
        const textStyles = savedStyle?.templateId === templateId ? savedStyle.textStyles : undefined;
        return templateId || photoAssetId !== undefined || photoLayout || selectedLabelMode === "subject" ? [{ subject: label, templateId, photoAssetId, photoLayout, textStyles }] : [];
      });
    }
    if (kind === "cover") fillCoverDetails(nextDesign);
    if (language === "Tamil" && !selectedTemplate.userCreated) nextDesign.texts = tamilFieldLabels(nextDesign.texts);
    if (selectedTemplate.id === CUSTOM_SIZE_TEMPLATE_ID) nextDesign.customDimensionUnit = customUnit;
    if (nextDesign.customDimensionUnit) {
      setDesignWidthInput(formatMeasurement(nextDesign.widthMm, nextDesign.customDimensionUnit));
      setDesignHeightInput(formatMeasurement(nextDesign.heightMm, nextDesign.customDimensionUnit));
    }
    try {
      const saved = { ...nextDesign, updatedAt: Date.now(), lastUsedAt: Date.now() };
      await db.putDesign(saved);
      writeRecentIds(saved.id);
      setDesigns(prev => [saved, ...prev.filter(item => item.id !== saved.id)]);
      setRecentIds(readRecentIds());
      setGeneratedBatch([saved]);
      setDesign(saved);
      setPreviewSubject("");
      setSelectedText(saved.labelMode === "subject" ? "subject" : "name");
      setError("");
      setMessage(subjectLabels.length > 1
        ? `The editor shows ${saved.texts.find(text => text.field === "subject")?.text || subjectLabels[0]}; A4 printing will include all ${subjectLabels.length} selected subjects.`
        : "Your sticker is ready to personalize.");
      changeSection("Create sticker");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the generated card.");
    }
  };
  const applyTemplate = (template: StickerTemplate) => {
    if (!design) {
      setKind(template.kind);
      changeSection("Create sticker");
      return;
    }
    const fieldText = (field: TextElement["field"]) => design.texts.find(text => text.field === field)?.text ?? "";
    const layoutDesign = createDesign(design.name, {
      name: fieldText("name"), grade: fieldText("grade"), subject: fieldText("subject"), school: fieldText("school")
    }, template, design.language);
    const existingCustomTexts = design.texts.filter(text => text.field === "custom");
    const templateCustomTexts = layoutDesign.texts.filter(text => text.field === "custom");
    const customTexts = existingCustomTexts.length
      ? existingCustomTexts.map((text, index) => templateCustomTexts[index]
        ? {
          ...templateCustomTexts[index],
          ...text,
          id: text.id,
          customLabel: text.customLabel,
          text: text.text,
          visible: text.visible
        }
        : text)
      : templateCustomTexts;
    const hasCustomDimensions = design.customDimensionUnit !== undefined;
    const becomesCustomSize = template.id === CUSTOM_SIZE_TEMPLATE_ID || template.customDimensionUnit !== undefined;
    const premium = isPremiumDesign({ templateId: template.id, backgroundAssetId: template.backgroundAssetId });
    const presetSubject = fieldText("subject").trim() ? "" : premiumDefaultSubject(template.id, design.language === "English");
    const photoFrame = getLabelPhotoFrame(template.backgroundAssetId);
    const currentPhoto = getLabelPhotoFrame(design.backgroundAssetId)
      ? design.images.find(image => image.shape === "circle")
      : undefined;
    const templateImages = template.images?.map(image => ({ ...image, id: uid() })) ?? design.images;
    const nextTexts = [
      ...layoutDesign.texts.filter(text => text.field !== "custom").map(text => {
        const existing = design.texts.find(item => item.field === text.field);
        if (premium) {
          const value = text.field === "subject" && presetSubject ? presetSubject : text.text;
          const visible = Boolean(value.trim()) && Boolean(template.texts?.find(field => field.field === text.field)?.visible);
          return { ...text, id: existing?.id ?? text.id, text: value, visible };
        }
        const mode = template.labelMode ?? "full";
        const primaryField = mode === "name" ? "name" : mode === "subject" ? "subject" : null;
        const visible = primaryField
          ? text.field === primaryField && Boolean(text.text.trim())
          : design.labelMode !== "full" ? Boolean(text.text.trim()) : existing?.visible ?? text.visible;
        return { ...text, id: existing?.id ?? text.id, text: existing?.text ?? text.text, visible };
      }),
      ...customTexts
    ];
    const next: StickerDesign = {
      ...design,
      templateId: hasCustomDimensions || becomesCustomSize ? CUSTOM_SIZE_TEMPLATE_ID : template.id,
      customDimensionUnit: hasCustomDimensions ? design.customDimensionUnit : becomesCustomSize ? template.customDimensionUnit ?? "in" : undefined,
      customStyleTemplateId: hasCustomDimensions
        ? template.id === CUSTOM_SIZE_TEMPLATE_ID ? CUSTOM_SIZE_TEMPLATE_ID : template.id
        : template.customStyleTemplateId,
      layout: template.layout, kind: template.kind,
      widthMm: hasCustomDimensions ? design.widthMm : template.widthMm,
      heightMm: hasCustomDimensions ? design.heightMm : template.heightMm,
      background: template.background,
      backgroundGradientEnd: template.backgroundGradientEnd,
      backgroundAssetId: template.backgroundAssetId,
      stretchBackground: hasCustomDimensions,
      decoration: template.decoration,
      borderColor: template.borderColor, borderStyle: template.borderStyle, radius: template.radius,
      borderWidth: template.borderWidth ?? design.borderWidth, innerBorder: template.innerBorder ?? design.innerBorder,
      showCutline: template.showCutline ?? design.showCutline,
      texts: premium ? nextTexts : reflowForCustomFields(nextTexts),
      ...(presetSubject ? { printSubjects: [presetSubject], printSubjectCopies: undefined } : {}),
      images: photoFrame && currentPhoto
        ? [...templateImages.filter(image => image.shape !== "circle"), { ...currentPhoto, ...photoFrame }]
        : templateImages,
      labelMode: template.labelMode ?? "full"
    };
    if (next.customDimensionUnit) {
      setDesignWidthInput(formatMeasurement(next.widthMm, next.customDimensionUnit));
      setDesignHeightInput(formatMeasurement(next.heightMm, next.customDimensionUnit));
      setCustomUnit(next.customDimensionUnit);
      setCustomWidthMm(next.widthMm);
      setCustomHeightMm(next.heightMm);
      setCustomWidthInput(formatMeasurement(next.widthMm, next.customDimensionUnit));
      setCustomHeightInput(formatMeasurement(next.heightMm, next.customDimensionUnit));
    }
    const savedSize = design.templateStickerSizes?.[next.templateId];
    editDesign(() => savedSize && !hasCustomDimensions ? resizeSticker(next, savedSize) : next);
    changeSection("Create sticker");
  };
  const deleteDesign = async (item: StickerDesign) => {
    if (!await confirm("Delete design", `Delete “${item.name}” from this device? This cannot be undone.`)) return;
    try {
      await db.deleteDesign(item.id);
      setDesigns(prev => prev.filter(d => d.id !== item.id));
      setRecentIds(prev => {
        const next = prev.filter(id => id !== item.id);
        localStorage.setItem(`little-paper-recent-ids:${getActiveTenantId()}`, JSON.stringify(next));
        return next;
      });
      if (design?.id === item.id) setDesign(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete this design."); }
  };
  const duplicateDesign = async (item: StickerDesign) => {
    const now = Date.now();
    await persistDesign({ ...item, id: uid(), name: `${item.name} copy`, createdAt: now, updatedAt: now, lastUsedAt: now, texts: item.texts.map(t => ({ ...t, id: uid() })), images: item.images.map(i => ({ ...i, id: uid() })) }, true);
  };
  const renameDesign = async (item: StickerDesign) => {
    const name = await prompt("Rename design", "Give this design a name", item.name);
    if (name?.trim()) await persistDesign({ ...item, name: name.trim() }, true);
  };
  const toggleFavourite = (item: StickerDesign) => void persistDesign({ ...item, favourite: !item.favourite });

  const onUpload = async (files: FileList | null): Promise<string[]> => {
    if (!files) return [];
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    const uploadedIds: string[] = [];
    for (const file of Array.from(files)) {
      if (!allowed.includes(file.type)) { setError(`${file.name}: use a PNG, JPG, JPEG, or WebP image.`); continue; }
      if (file.size > 12 * 1024 * 1024) { setError(`${file.name}: image must be 12 MB or smaller.`); continue; }
      try {
        const id = uid();
        await db.putAsset({ id, name: file.name, category: "Custom", type: file.type, blob: file, createdAt: Date.now() });
        uploadedIds.push(id);
      } catch (e) { setError(e instanceof Error ? e.message : "Could not store this image."); }
    }
    await refresh();
    return uploadedIds;
  };
  const setDesignSubjectPhoto = (designId: string, subject?: string, photoAssetId?: string | null) => {
    const update = (current: StickerDesign): StickerDesign => {
      if (current.id !== designId) return current;
      if (subject === undefined) {
        const previousAsset = current.sharedSubjectPhotoAssetId;
        const images = previousAsset && previousAsset !== photoAssetId
          ? current.images.filter(image => image.assetId !== previousAsset)
          : current.images;
        return { ...current, images, sharedSubjectPhotoAssetId: photoAssetId ?? undefined };
      }
      if (!getPrintSubjects(current).includes(subject)) return current;
      const styles = current.printSubjectStyles ?? [];
      const previous = styles.find(item => item.subject === subject);
      const templateId = previous?.templateId ?? "";
      const remaining = styles.filter(item => item.subject !== subject);
      const previousAsset = previous?.photoAssetId;
      // Choosing/uploading a subject photo replaces the current subject photo.
      // Additional artwork can still be added explicitly with “Add another”,
      // so a normal upload does not leave several overlapping photos behind.
      const photoLayers = photoAssetId
        ? [{ id: uid(), assetId: photoAssetId, x: 50, y: 50, width: 16, rotation: 0 }]
        : (previous?.photoLayers ?? []).filter(item => item.assetId !== previousAsset);
      return { ...current, printSubjectStyles: templateId || photoAssetId !== undefined || previous?.photoLayout || photoLayers.length || current.labelMode === "subject"
        ? [...remaining, { ...previous, subject, templateId, photoAssetId, photoLayers }] : remaining };
    };
    editDesign(update);
  };
  const createCutoutAsset = async (assetId: string): Promise<string | undefined> => {
    const source = assets.find(asset => asset.id === assetId);
    if (!source || cuttingPhoto) return undefined;
    setCuttingPhoto(true);
    try {
      const image = await cutout(await readPortrait(new File([source.blob], source.name, { type: source.type })));
      const blob = await new Promise<Blob>((resolve, reject) => image.toBlob(result =>
        result ? resolve(result) : reject(new Error("PNG unavailable")), "image/png"));
      const id = uid();
      await db.putAsset({ id, name: source.name.replace(/\.[^.]+$/, "") + " - cutout.png",
        category: "Custom", type: "image/png", blob, createdAt: Date.now() });
      await refresh();
      return id;
    } catch {
      setError("Could not remove the background. Try a clear portrait.");
      return undefined;
    } finally { setCuttingPhoto(false); }
  };
  const removePhotoBackground = async (designId: string, assetId: string, subject?: string, target: "photo" | "background" = "photo") => {
    const id = await createCutoutAsset(assetId);
    if (!id) return;
    const current = currentDesign.current;
    if (target === "background") {
      if (current?.id === designId && current.backgroundAssetId === assetId) {
        patchDesign({ backgroundAssetId: id, stretchBackground: true });
        setMessage("Photo background removed. The cutout is now behind the sticker text.");
      }
      return;
    }
    if (current?.id === designId && (subject === undefined ? current.sharedSubjectPhotoAssetId
      : resolveSubjectPhoto(current, subject).assetId) === assetId) {
      setDesignSubjectPhoto(designId, subject, id);
    }
  };
  const uploadLabelPhoto = async (files: FileList | null) => {
    const frame = getLabelPhotoFrame(design?.backgroundAssetId);
    if (!design || !frame) return;
    const [assetId] = await onUpload(files);
    if (!assetId) return;
    const photo: DesignImage = { id: uid(), assetId, ...frame, rotation: 0, shape: "circle" };
    const update = (current: StickerDesign): StickerDesign =>
      current.id === design.id && current.backgroundAssetId === design.backgroundAssetId
        ? { ...current, images: [...current.images.filter(image => image.shape !== "circle"), photo] }
        : current;
    editDesign(update);
  };
  const addImage = (asset: ImageAsset, preset = "bottom-right") => {
    if (!design) { setError("Open a design before adding an illustration."); return; }
    if (design.printSubjects?.length) {
      addImageToSubject(asset, previewSubject ?? design.previewedSubject ?? "");
      return;
    }
    const spots: Record<string, [number, number]> = {
      "top-left": [14, 17], "top-right": [86, 17], "bottom-left": [14, 82], "bottom-right": [86, 82],
      "top-centre": [50, 14], "bottom-centre": [50, 87], centre: [50, 50], custom: [50, 50]
    };
    const [presetX, presetY] = spots[preset] ?? spots["bottom-right"];
    // Offset each newly added image so multiple clicks are visibly separate.
    const offset = (design.images.length % 5) * 5;
    const x = Math.max(8, Math.min(92, presetX - offset));
    const y = Math.max(8, Math.min(92, presetY - offset));
    const image: DesignImage = { id: uid(), assetId: asset.id, x, y, width: 16, rotation: 0 };
    patchDesign({ images: [...design.images, image] });
    setSelectedText("");
    setMessage(`${asset.name} added to your sticker.`);
  };
  const addImageToSubject = (asset: ImageAsset, subject: string) => {
    if (!design) return;
    const allSubjects = getPrintSubjects(design);
    if (allSubjects.length > 1) {
      setAddLayerPrompt({ asset, subject });
      return;
    }
    applyImageLayerToSubjects(asset, subject, false);
  };
  const applyImageLayerToSubjects = (asset: ImageAsset, subject: string, applyToAll: boolean) => {
    const allSubjects = getPrintSubjects(design!);
    editDesign(current => {
      const styles = current.printSubjectStyles ?? [];
      // A library add is a batch action for the visible subject-card set.
      // Give every card its own layer object and ID so later edits stay independent.
      const currentSubjects = getPrintSubjects(current);
      const targets = [...new Set(applyToAll
        ? (currentSubjects.length ? currentSubjects : [subject])
        : [subject])];
      const updated = targets.map(target => {
        const existing = styles.find(item => item.subject === target);
        const image: DesignImage = { id: uid(), assetId: asset.id, x: 50, y: 50, width: 16, rotation: 0 };
        return { ...existing, subject: target, templateId: existing?.templateId ?? "", photoLayers: [...(existing?.photoLayers ?? []).map(item => ({ ...item })), image] };
      });
      return { ...current, printSubjectStyles: [...styles.filter(item => !targets.includes(item.subject)), ...updated] };
    });
    setMessage(`${asset.name} added to ${applyToAll ? allSubjects.length || 1 : 1} sticker card${applyToAll && allSubjects.length !== 1 ? "s" : ""}.`);
  };
  const updateImage = (id: string, patch: Partial<DesignImage>) => {
    if (design) patchDesign({ images: design.images.map(img => img.id === id ? { ...img, ...patch } : img) });
  };
  const setAssetCategory = async (asset: ImageAsset, nextCategory: AssetCategory) => {
    try { await db.putAsset({ ...asset, category: nextCategory }); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update this asset category."); }
  };
  const removeAsset = async (asset: ImageAsset) => {
    if (!await confirm("Remove artwork", `Remove ${asset.name} from your library? Designs that use it will need the file added again before printing.`)) return;
    try { await db.deleteAsset(asset.id); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not remove this asset."); }
  };

  const startDrag = (event: React.PointerEvent, id: string, type: "text" | "image", x: number, y: number) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    undoGesture.current = false;
    dragRef.current = { id, type, startX: event.clientX, startY: event.clientY, originX: x, originY: y };
  };
  const editAll = Boolean(design && singleEditId!==design.id);
  const editRow = (subject:string,key:string,patch:Partial<CardRow>)=>{
    if(!design) return;
    const together=editAll && !(key==="subject" && "text" in patch);
    const targets = stickerEditTargets(design, subject, together, styledCards);
    patchDesign({cardAdjustments:adjustStickerRows(design,targets,key,patch)});
  };
  const moveDrag = (event: React.PointerEvent, subject: string) => {
    const drag = dragRef.current;
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (!drag || !bounds || !design) return;
    const dx = ((event.clientX - drag.startX) / bounds.width) * 100;
    const dy = ((event.clientY - drag.startY) / bounds.height) * 100;
    if (drag.type === "text") {
      const pos = { x: Math.max(5, Math.min(95, drag.originX + dx)), y: Math.max(8, Math.min(92, drag.originY + dy)) };
      const field = design.texts.find(t => t.id === drag.id);
      const key = field ? cardRowKey(field) : drag.id;
      if (design.kind==="sticker" && !design.fillableMode) editRow(subject,key,pos);
      else updateText(drag.id,pos);
    }
    else updateImage(drag.id, { x: Math.max(5, Math.min(95, drag.originX + dx)), y: Math.max(5, Math.min(95, drag.originY + dy)) });
  };

  const saveTemplate = async (source = design) => {
    if (!source) return;
    const name = await prompt("Save template", "Name your new template", `${source.name} template`);
    if (!name?.trim()) return;
    const template = templateFromDesign(source, name.trim());
    try { await db.putTemplate(template); await refresh(); setMessage("Template saved for future designs."); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save this template."); }
  };
  const updateTemplateFavourite = async (template: StickerTemplate) => {
    try {
      await db.putTemplate({ ...template, favourite: !template.favourite, updatedAt: Date.now() });
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update this template."); }
  };
  const renameTemplate = async (template: StickerTemplate) => {
    const name = await prompt("Rename template", "Give this template a name", template.name);
    if (!name?.trim()) return;
    try {
      await db.putTemplate({ ...template, name: name.trim(), updatedAt: Date.now() });
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not rename this template."); }
  };
  const duplicateTemplate = async (template: StickerTemplate) => {
    const now = Date.now();
    const copy = { ...template, id: uid(), name: `${template.name} copy`, favourite: false, userCreated: true, createdAt: now, updatedAt: now };
    try {
      await db.putTemplate(copy);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not duplicate this template."); }
  };
  const saveSubjectGroup = async (gradeBand: string, subjects: Array<{ en: string; si: string }>) => {
    subjects = addMissingStarterSubjects([], subjects.map(item => ({ en: item.en.trim() || item.si.trim(), si: item.si.trim() })));
    setSubjectOptions(previous => ({ ...previous, [gradeBand]: subjects }));
    try {
      await db.putSubjectPreset({ gradeBand, subjects, starterVersion: SUBJECT_PRESET_VERSION });
      setMessage("Subject presets saved on this device.");
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save these subject presets."); }
  };
  const deleteTemplate = async (template: StickerTemplate) => {
    if (!template.userCreated || !await confirm("Delete template", `Delete template “${template.name}”?`)) return;
    try {
      await db.deleteTemplate(template.id);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete this template."); }
  };
  const exportDesign = (item: StickerDesign) => {
    const blob = new Blob([JSON.stringify(item, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${item.name.replace(/[^\w-]+/g, "-")}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const importDesign = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("Design JSON must be 5 MB or smaller.");
      const parsed: unknown = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || !("texts" in parsed) || !("widthMm" in parsed) || !("id" in parsed) || !("heightMm" in parsed) || !("name" in parsed) || !("images" in parsed)) throw new Error("This file is not a valid sticker design export.");
      const candidate = parsed as StickerDesign;
      const validText = (value: unknown): value is TextElement => !!value && typeof value === "object" && "text" in value && typeof value.text === "string" && "field" in value && ["name", "grade", "subject", "school", "custom"].includes(String(value.field)) && "fontSize" in value && Number.isFinite(value.fontSize);
      const validImage = (value: unknown): value is DesignImage => !!value && typeof value === "object" && "assetId" in value && typeof value.assetId === "string" && "x" in value && Number.isFinite(value.x) && "y" in value && Number.isFinite(value.y) && "width" in value && Number.isFinite(value.width);
      const validSubjectCopies = candidate.printSubjectCopies === undefined || Array.isArray(candidate.printSubjectCopies)
        && candidate.printSubjectCopies.every(item => item && typeof item.subject === "string" && Number.isInteger(item.copies) && item.copies >= 1 && item.copies <= 1000)
        && new Set(candidate.printSubjectCopies.map(item => item.subject.trim())).size === candidate.printSubjectCopies.length;
      if (typeof candidate.name !== "string" || typeof candidate.widthMm !== "number" || !Number.isFinite(candidate.widthMm) || candidate.widthMm < 20 || candidate.widthMm > 200 || typeof candidate.heightMm !== "number" || !Number.isFinite(candidate.heightMm) || candidate.heightMm < 15 || candidate.heightMm > 280 || !Array.isArray(candidate.texts) || !candidate.texts.every(validText) || !Array.isArray(candidate.images) || !candidate.images.every(validImage) || !validSubjectCopies) throw new Error("The design file is missing required fields or contains invalid elements.");
      const imported = { ...candidate, id: uid(), name: `${candidate.name || "Imported design"} (imported)`, createdAt: Date.now(), updatedAt: Date.now(), lastUsedAt: Date.now() };
      await persistDesign(imported, true);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not import this design."); }
  };
  const hasInvalidCustomDimensionDraft = () => design?.customDimensionUnit !== undefined
    && (!designWidthInput.trim() || !designHeightInput.trim()
      || !isSupportedCustomSize(
        measurementToMillimeters(Number(designWidthInput), design.customDimensionUnit),
        measurementToMillimeters(Number(designHeightInput), design.customDimensionUnit)
      ));
  const prepareStickerPrint = async (texts: TextElement[], imageSelector: string) => {
    await Promise.all(texts.filter(text => text.visible).flatMap(text => {
      const weight = resolvedFontWeight(text);
      const sample = getDisplayText(text) || fontPreviewText.english;
      return [text.fontFamily, text.sinhalaFontFamily ?? "Noto Sans Sinhala", "Noto Sans Tamil"].map(family =>
        document.fonts.load(`${weight} 16px "${family}"`, sample)
      );
    }));
    await document.fonts.ready;
    await Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>(imageSelector)).map(image => image.decode()));
  };
  const printingNow = useRef(false);
  const print = async (asPdf = false) => {
    if (!design || !sheetLayout || printingNow.current) return;
    if (hasInvalidCustomDimensionDraft()) {
      setError("Correct the custom sticker dimensions before printing.");
      return;
    }
    try {
      printingNow.current = true;
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
      const snapshot = { ...design, sheetSettings: { autoFill: autoFillA4, copies: sheetCopies, margin, gapX, gapY, orientation: printOrientation } };
      const saved = await persistDesign(snapshot);
      if (!saved || currentDesign.current !== saved) return;
      setSavingPdf(true);
      const texts = styledCards ? [...styledCards.values()].flatMap(card => card.texts) : design.texts;
      await prepareStickerPrint(texts, ".print-sheet img");
      if (currentDesign.current !== saved || document.querySelectorAll(".a4-preview .print-sheet").length !== sheetLayout.pages) {
        setError("The sheet changed. Check the A4 preview and print again.");
        return;
      }
      document.documentElement.classList.add(printOrientation);
      if (asPdf) {
        if (await saveCurrentPagePdf(`${design.name} - A4`, { orientation: printOrientation }) === "saved") setMessage("A4 PDF saved.");
      } else {
        const result = await printCurrentPage({ orientation: printOrientation });
        if (result.status === "printed") setMessage(`Print job sent to ${result.printerName}.`);
        else if (result.status === "previewed") setMessage("Print preview opened. Choose your printer and select Print.");
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not prepare print output."); }
    finally {
      document.documentElement.classList.remove("portrait", "landscape");
      printingNow.current = false;
      setSavingPdf(false);
    }
  };
  const saveStickerPdf = async (card: StickerDesign) => {
    flushSync(() => {
      setSinglePdfCard(card);
      setSavingPdf(true);
    });
    document.documentElement.classList.add("single-sticker-pdf");
    try {
      await prepareStickerPrint(card.texts, ".single-sticker-output img");
      if (await saveCurrentPagePdf(card.name) === "saved") setMessage("Sticker PDF saved.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save the sticker PDF.");
    } finally {
      document.documentElement.classList.remove("single-sticker-pdf");
      setSinglePdfCard(undefined);
      setSavingPdf(false);
    }
  };
  const visibleAssets = assets.filter(a => (category === "All" || a.category === category) && a.name.toLowerCase().includes(search.toLowerCase()));

  const changeSection = (item: Section) => {
    if (item !== section) {
      setSectionHistory(history => [...history, section]);
      setSection(item);
    }
    setMobileNavOpen(false);
    setError("");
  };
  const beginNew = async (target: Section = "Create sticker", cover = false, layout:SubjectCardLayout="colourful", only=false, initialSubjects:string[]=[]) => {
    const active = currentDesign.current;
    if (active) {
      const saved = await persistDesign(active);
      if (!saved || currentDesign.current !== saved) return;
    }
    setDesign(null);
    setGeneratedBatch([]);
    setInvalidDetail(null);
    setStudent(emptyStudentDetails);
    setWriteInDetails(emptyWriteInDetails); setWriteInCustomDetails({}); setWriteInIncludeSubject(false);
    setCustomStyleTemplateId(CUSTOM_SIZE_TEMPLATE_ID); setCustomUnit("in");
    setCustomWidthMm(customSizeTemplate.widthMm); setCustomHeightMm(customSizeTemplate.heightMm);
    setCustomWidthInput(formatMeasurement(customSizeTemplate.widthMm, "in"));
    setCustomHeightInput(formatMeasurement(customSizeTemplate.heightMm, "in"));
    setSubjectCardDetails({ name: "", school: "", grade: "", classDivision: "", tamilName: "", tamilSchool: "", englishName: "", englishSchool: "" });
    setWriteSubjectLater(false);setSubjectCardIds(initialSubjects); setCardLayouts({}); setCardTemplateSources({}); setSubjectCardSearch(""); setSubjectCardGroup("featured");
    setCardLanguage(section==="Subject-only stickers" ? language==="Sinhala + English"?"Sinhala":language : undefined);
    setCardsOnly(only); setSubjectCardLayout(layout); setCardPreviewLimit(12);
    setKind(cover ? "cover" : "sticker"); setSelectedTemplateId(cover ? "cover-rose-garden" : defaultStickerTemplateId);
    setClassDivisionCustom(false); setShowClassDivision(true); setCustomTemplateText({});
    setSubjectsSelected([]); setCustomSubjects([]); setSubjectCopies({}); setSubjectStyles(new Map());
    setSubjectPhotos(new Map()); setSharedSubjectPhoto(undefined); setDraftPhotoLayouts(new Map());
    setDraftBackgroundAssetId(undefined);
    setDraftSharedPhotoLayout(undefined); setDraftTemplateSizes(undefined); setDraftLayout({}); setDraftFrames({}); setIncludeBlank(false); setStudentMode(false); setSubjectTextStyles(new Map());
    setDetailsPreviewKey(""); setPreviewSubject(""); setSubjectSearch(""); setSubjectCategory("grade");
    setStalePrintId(undefined); setSelectedText("name"); setCopies(1); setPrintPage(0);
    setPrintSizeTemplateId(allPrintTemplates);
    setManualCopyDesignId(""); setSearch("");
    setMargin(4); setGapX(1); setGapY(1); setPrintOrientation("portrait");
    transliterationDrafts.current = {};
    changeSection(target);
  };
  const navigate = (target: Section) => target === "Create sticker" || target === "Subject card designer"
    ? void beginNew(target) : changeSection(target);
  const creationDesignId = design?.id;
  useEffect(() => {
    const workspace = document.querySelector<HTMLElement>(".sticker-editor-layout, .sheet-workspace");
    if (!workspace) return;
    const resize = () => {
      const top = Math.max(72, workspace.getBoundingClientRect().top);
      const available = Math.max(320, window.innerHeight - top - 14);
      workspace.style.setProperty("--panel-height", available + "px");
      workspace.style.setProperty("--preview-height", Math.max(135, available - 221) + "px");
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", resize, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", resize);
    };
  }, [section, creationDesignId]);
  useEffect(() => {
    if (section === "Create sticker" || section === "Subject-only stickers" || section === "Subject card designer"
      || section === "Blank & fillable stickers" || section === "A4 print studio") window.scrollTo(0, 0);
  }, [section, creationDesignId]);

  const startPlainSticker = async (template = plainStickerTemplate, values?: Record<string, string>) => {
    if (design && !await persistDesign(design)) return;
    const next = createDesign(template.userCreated ? template.name : translateUiText(template.name, appLanguage), { name: "", grade: "", school: "", subject: "" }, template, language);
    if (template.id === "bw-school-fill-in") Object.assign(next, draftFrames[template.id]);
    if (values || template.id === "bw-school-fill-in") {
      next.sheetSettings = { autoFill: false, copies, margin, gapX, gapY, orientation: printOrientation };
    }
    if (values) {
      Object.assign(next, draftLayout);
      next.texts = next.texts.map((text, index) => ({ ...text, text: values[template.texts?.[index]?.id ?? ""] ?? "" }));
    }
    if (language === "Tamil" && !template.userCreated) next.texts = tamilFieldLabels(next.texts);
    if (!await persistDesign(next)) return;
    setGeneratedBatch([]);
    setPreviewSubject("");
    setSelectedText(next.texts[0]?.id ?? "");
    if (template.id !== "bw-school-fill-in" && !values) setCopies(1);
    changeSection("Create sticker");
  };

  const startTemplateDetails = async (template: StickerTemplate, fromGallery = false) => {
    const keepDraft = fromGallery && !design && sectionHistory.at(-1) === "Create sticker";
    if (design && !await persistDesign(design)) return;
    setDesign(null);
    setGeneratedBatch([]);
    setKind(template.kind);
    setSelectedTemplateId(template.id);
    if (fromGallery && !keepDraft) {
      setInvalidDetail(null);
      setStudent(emptyStudentDetails);
      setClassDivisionCustom(false);
      setShowClassDivision(true);
      transliterationDrafts.current = {};
    }
    if (!keepDraft || template.id !== selectedTemplateId) setCustomTemplateText({});
    if ((!fromGallery && template.labelMode === "subject") || (fromGallery && !keepDraft)) {
      const subject = template.labelMode === "subject" ? premiumDefaultSubject(template.id, true) : "";
      if (!fromGallery) setStudent(previous => ({ ...previous, customSubject: "" }));
      setSubjectsSelected(subject ? [subject] : []);
      setDetailsPreviewKey(subject);
      setCustomSubjects([]);
      setSubjectCopies({});
      setSubjectStyles(new Map());
      setSubjectPhotos(new Map());
      setSharedSubjectPhoto(undefined);
      setDraftPhotoLayouts(new Map());
      setDraftSharedPhotoLayout(undefined);
      setDraftTemplateSizes(undefined); setDraftLayout({}); setDraftFrames({}); setIncludeBlank(false); setStudentMode(false);
      setSubjectTextStyles(new Map());
    }
    if (!keepDraft) setCopies(1);
    changeSection("Create sticker");
  };
  const goBack = () => {
    const previousSection = sectionHistory[sectionHistory.length - 1];
    setSectionHistory(history => history.slice(0, -1));
    setSection(previousSection ?? "Home");
    setMobileNavOpen(false);
    setError("");
  };
  const openSubjectPrintSet = async (set: typeof subjectPrintSets[number]) => {
    setOpeningSubjectSet(true);
    try {
      const current = currentDesign.current;
      if (current && !await persistDesign(current)) return;
      const savedSet = current?.subjectPrintSetId === set.id && current.language === language
        ? current : designs.find(item => item.subjectPrintSetId === set.id && item.language === language);
      const saved = await persistDesign(savedSet ?? createSubjectPrintSet(set, language));
      if (!saved) return;
      setGeneratedBatch([]);
      setUndoHistory([]);
      setPreviewSubject("");
      setPrintSizeTemplateId(allPrintTemplates);
      setPrintPage(0);
      setCopies(1);
      changeSection("A4 print studio");
    } finally {
      setOpeningSubjectSet(false);
    }
  };
  function fillCoverDetails(card:StickerDesign) {
    const coverDetails: Record<string, string> = {
      "Book title": student.bookTitle,
      Teacher: student.teacher,
      Year: student.schoolYear,
      "Index number": student.indexNumber
    };
    card.texts = card.texts.map(text => text.field === "custom" && text.customLabel && coverDetails[text.customLabel] !== undefined
      ? { ...text, text: coverDetails[text.customLabel].trim(), visible: Boolean(coverDetails[text.customLabel].trim()) }
      : text);
  }
  const content = () => {
    if (section === "Illustrated name stickers" || section === "Notebook covers") {
      const covers=section==="Notebook covers";
      const gallery=templates.filter(item=>covers?item.kind==="cover":item.kind==="sticker" && princessTemplates.some(p=>p.id===item.id));
      return <div className="mx-auto max-w-6xl space-y-5">
        {!covers && <StoryGallery templates={templates} assetUrls={assetUrls} onChoose={item=>void startTemplateDetails(item,true)} onFavourite={item=>void updateTemplateFavourite(item)}/>}
        {!covers && (
        <IllustratedGallery only={false} medium={appLanguage==="en"?"English":appLanguage==="ta"?"Tamil":"Sinhala"}
          assetUrls={assetUrls} onChoose={(layout,only)=>void beginNew("Subject card designer",false,layout,only)}/>
        )}
        <section className="soft-card space-y-4 p-4">
          <h2 className="font-bold">{covers?"Notebook covers":"Labubu Princess"}</h2>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {gallery.map(item=><TemplateCard key={item.id} template={item} assetUrls={assetUrls}
              onChoose={()=>void startTemplateDetails(item,true)}
              favoriteAction={()=>void updateTemplateFavourite(item)}/>)}
          </div>
        </section>
      </div>;
    }
    if (section === "Create sticker" && design) return Editor();
    if (section === "Create sticker" || section === "Templates") return Creation();
    if (section === "Subject-only stickers") return SubjectPrintSets();
    if (section === "Subject card designer" || (section === "A4 print studio" && stalePrintId && stalePrintId === design?.id)) return SubjectCardDesigner();
    if (section === "School logo labels") return <SchoolLabels onAddSubject={rememberSubject} language={appLanguage} initial={schoolTemplate}
      onTemplate={setSchoolTemplate} singlishReady={transliterationStatus === "ready"} subjects={Object.values(subjectOptions).flat()}/>;
    if (section === "Photo labels") return <PortraitLabels options={allSubjectOptions} onAddSubject={rememberSubject} language={appLanguage} singlishReady={transliterationStatus === "ready"}/>;
    if (section === "Blank & fillable stickers") return WriteInStudio();
    if (section === "PNG assets") return AssetLibrary();
    if (section === "A4 print studio") return design ? PrintStudio() : EmptyPanel({ title: "Open a design to start printing", text: "Create or open a saved sticker first, then choose A4 Print Studio.", action: () => changeSection("Create sticker") });
    if (section === "A4 Notice & Advertisement Templates") return <A4NoticeLibrary assets={assets} assetUrls={assetUrls} onUpload={onUpload}/>;
    if (section === "Sinhala Hodiya") return <SinhalaHodiya/>;
    if (section === "Custom Print Studio") return <CustomPrintStudio assets={assets} assetUrls={assetUrls} onUpload={onUpload} onRemoveAsset={removeAsset}/>;
    if (section === "Past Paper Finder") return isTrial
      ? <div className="empty-large"><div className="empty-illustration"><Files size={28}/></div><h3>Past papers require full access</h3><p>Past Paper Finder is not available in the free trial.</p></div>
      : <OlPastPapers/>;
    if (section === "Grade 6–9 Papers") return isTrial
      ? <div className="empty-large"><div className="empty-illustration"><Files size={28}/></div><h3>Grade papers require full access</h3><p>Grade 6–9 Papers are not available in the free trial.</p></div>
      : <GradePapers/>;
    if (section === "Picture Colouring Library") return <ColoringSheetLibrary/>;
    if (section === "Certificates" || section === "Number plates") return <PrintArtwork key={section} cert={section==="Certificates"} si={appLanguage==="si"}/>;
    if (section === "CV Builder") return <CvBuilder/>;
    if (section === "Documents & Forms") return <DocumentLibrary/>;
    if (section === "Kids Learning & Worksheet Maker") return <WorksheetMaker/>;
    if ((section as string) === "Alphabet Picture Cards") return <AlphabetPictureCards/>;
    if (section === "Recent designs") return DesignList({ title: "Recent designs", items: sortedRecent, empty: "Your latest designs will appear here as you create and save them." });
    if (section === "Saved designs") return DesignList({ title: "Saved designs", items: designs, empty: "No designs saved yet. Create your first sticker and it will be saved on this device." });
    if (section === "Settings") return SettingsPanel();
    return Dashboard();
  };

  function WriteInStudio() {
    const existing = [...new Map([...templates, ...subjectCardTemplates]
      .filter(template => template.kind === "sticker")
      .map(template => [template.id, template])).values()];
    const selectedExisting = existing.find(template => template.id === writeInTemplateId);
    const circle=writeInTemplateId===circleWriteInTemplate.id;
    const template = circle ? circleWriteInTemplate : selectedExisting ?? writeInTemplates.find(item => item.id === writeInTemplateId) ?? writeInTemplates[0];
    const build = (item: StickerTemplate) => createFillableSticker(
      item, language, writeInMode, writeInDetails, writeInIncludeSubject, writeInCustomDetails,
      {diameter:circleDiameter,fontSizes:writeSizes[item.id],showFieldLabels:writeInShowLabels}
    );
    const preview = build(template);
    const fields = ([
      ["name", "Student name"], ["grade", "Grade"], ["school", "School"], ["subject", "Subject"]
    ] as const).filter(([key]) => preview.texts.some(field => field.field === key) &&
      (template.labelMode === "name" ? key === "name"
        : template.labelMode === "subject" ? key === "subject"
          : (key !== "subject" || writeInIncludeSubject) && template.texts?.find(field => field.field === key)?.visible !== false));
    const openSheet = async () => {
      if (writeInMode === "filled" && !preview.texts.some(field => field.visible && field.text.trim())) {
        setError("Enter at least one sticker detail.");
        return;
      }
      setOpeningWriteInSheet(true);
      try {
        const current = currentDesign.current;
        if (current && !await persistDesign(current)) return;
        if (!await persistDesign(preview)) return;
        setGeneratedBatch([]);
        setManualCopyDesignId("");
        setCopies(1);
        setPrintPage(0);
        setPreviewSubject("");
        changeSection("A4 print studio");
      } finally {
        setOpeningWriteInSheet(false);
      }
    };
    return <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="page-title">Blank &amp; fillable stickers</h1>
        <p className="mt-1 text-sm text-slate-500">Leave lines to write on or fill in the details before printing.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <section className="soft-card min-w-0 space-y-4 p-4 md:p-6">
          <h2 className="font-bold">{appLanguage==="si"?"රවුම් ස්ටිකර්":"Round stickers"}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <TemplateCard template={{...circleWriteInTemplate,widthMm:circleDiameter,heightMm:circleDiameter}}
              assetUrls={assetUrls} compact selected={circle}
              onChoose={()=>{if(!circle)setWriteInIncludeSubject(true);setWriteInTemplateId(circleWriteInTemplate.id);}}
              preview={circle?preview:createFillableSticker(circleWriteInTemplate,language,"blank",emptyWriteInDetails,true)}/>
          </div>
          <h2 className="font-bold">Cartoon designs</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {writeInTemplates.map(item => <TemplateCard key={item.id} template={item} assetUrls={assetUrls}
              compact selected={template.id === item.id} onChoose={() => setWriteInTemplateId(item.id)} preview={build(item)}/>)}
          </div>
          {existing.length > 0 && <div className="space-y-2">
            <h2 className="font-bold">Use an existing template</h2>
            <SubjectDesignPicker subject="Sticker" selected={selectedExisting?.id} templates={existing} assetUrls={assetUrls}
              allowMain={false} emptyLabel="Choose a template" mainPreview={preview} renderPreview={build} onChange={setWriteInTemplateId}/>
          </div>}
        </section>
        <section className="soft-card min-w-0 space-y-4 self-start p-4 md:p-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sticker print mode">
            <button type="button" aria-pressed={writeInMode === "blank"} className={`filter-chip ${writeInMode === "blank" ? "selected" : ""}`}
              onClick={() => setWriteInMode("blank")}>Blank lines</button>
            <button type="button" aria-pressed={writeInMode === "filled"} className={`filter-chip ${writeInMode === "filled" ? "selected" : ""}`}
              onClick={() => setWriteInMode("filled")}>Fill in details</button>
          </div>
          <label className="field-label block">Sticker language
            <select className="text-input mt-1" value={language} onChange={event => changeLanguage(event.target.value as LanguageMode)}>
              <option>English</option><option>Sinhala</option><option>Tamil</option><option>Sinhala + English</option>
            </select>
          </label>
          {(template.labelMode ?? "full") === "full" && preview.texts.some(field => field.field === "subject") &&
            template.texts?.find(field => field.field === "subject")?.visible !== false &&
            <label className="field-label block">
              <input type="checkbox" className="mr-2 align-middle accent-[#397b68]" checked={writeInIncludeSubject}
                onChange={event => setWriteInIncludeSubject(event.target.checked)}/> Include subject
            </label>}
          {(template.labelMode ?? "full") === "full" && <label className="field-label block">
            <input type="checkbox" className="mr-2 align-middle accent-[#397b68]" checked={writeInShowLabels}
              onChange={event => setWriteInShowLabels(event.target.checked)}/> Show field names on sticker
            <span className="mt-1 block pl-5 text-[10px] font-normal text-slate-500">Leave this off for a clean design. Your name, school, grade, and subject still appear normally.</span>
          </label>}
          {circle && <label className="field-label block">{appLanguage==="si"?"විෂ්කම්භය":"Diameter"} · {circleDiameter} mm
            <input className="block w-full" type="range" min={50} max={120} step={1} value={circleDiameter} onChange={event=>setCircleDiameter(+event.target.value)}/>
          </label>}
          {writeInMode === "filled" && <div className="space-y-3">
            {fields.map(([key, label]) => key==="subject"?<div key={key} className="space-y-2">
              <label className="field-label block">{label}
                <select className="text-input mt-1" value="" onChange={event=>{
                  const value=event.target.value;
                  if(value)setWriteInDetails(prev=>({...prev,subject:[...new Set([...prev.subject.split("\n").map(s=>s.trim()).filter(Boolean),value])].join("\n")}));
                }}>
                  <option value="">{appLanguage==="si"?"+ විෂයක් තෝරන්න":"+ Select a subject"}</option>
                  {[...new Set(allSubjectOptions.map(option=>subjectNameForLanguage(option,language)))].map(name=><option key={name}>{name}</option>)}
                </select>
              </label>
              <SinhalaInsert><textarea rows={3} className="text-input" aria-label={label} dir="auto"
                placeholder={appLanguage==="si"?"එක් පේළියකට එක් විෂයක්":"One subject per line"} value={writeInDetails.subject}
                onChange={event=>setWriteInDetails({...writeInDetails,subject:event.target.value})}/></SinhalaInsert>
              <p className="text-xs">{appLanguage==="si"?"දිගු විෂය නමක් ස්ටිකරයේ පේළි කිහිපයකට යයි. එක් පේළියකට එක් විෂයක් ලියන්න; පිටපත් ගණන A4 පෙරදසුනේදී වෙනස් කළ හැකියි.":"Long subject names wrap on the sticker. Enter one subject per line; set copies in the A4 preview."}</p>
            </div>:<label className="field-label block" key={key}>{label}
              <textarea className="text-input mt-1 resize-y" dir="auto" rows={key === "grade" ? 1 : 2} value={writeInDetails[key]} onChange={event => {
                const value = event.target.value;
                setWriteInDetails(previous => ({ ...previous, [key]: value }));
              }}/>
              {(key === "name" || key === "school") && <span className="mt-1 block text-xs">{appLanguage === "si" ? "දිගු පෙළ ස්ටිකරයේ ඉබේම පේළිවලට යයි. අලුත් පේළියකට Enter ඔබන්න." : "Long text wraps on the sticker. Press Enter for a new line."}</span>}
            </label>)}
            {template.texts?.filter(field => field.field === "custom" && field.visible).map((field, index) =>
              <label className="field-label block" key={field.id}>{field.customLabel || `Text ${index + 1}`}
                <input className="text-input mt-1" dir="auto" value={writeInCustomDetails[field.id] ?? ""} onChange={event => {
                  const value = event.target.value;
                  setWriteInCustomDetails(previous => ({ ...previous, [field.id]: value }));
                }}/>
              </label>)}
          </div>}
          <div className="preview-stage"><StickerPreview design={preview} assetUrls={assetUrls} measureText fitSquare={circle}/></div>
          {fields.length>0 && <details open={circle} className="space-y-2">
            <summary className="field-label cursor-pointer">Font size</summary>
            {fields.map(([key,label])=>{
              const size=preview.texts.find(t=>t.field===key)?.fontSize??13;
              return <label key={key} className="field-label block">{label} · {size}
                <input type="range" min="5" max="36" step="0.5" className="block w-full" value={size}
                  onChange={event=>setWriteSizes({...writeSizes,[template.id]:{...writeSizes[template.id],[key]:+event.target.value}})}/>
              </label>;
            })}
            <p className="text-xs">{appLanguage==="si"?"දිගු පෙළ ඉඩට ගැළපෙන ලෙස කුඩා වේ.":"Long text shrinks to fit."}</p>
            <button className="small-action" onClick={()=>setWriteSizes({...writeSizes,[template.id]:{}})}>Reset</button>
          </details>}
          <button type="button" className="primary-button w-full justify-center" disabled={openingWriteInSheet} onClick={() => void openSheet()}>
            <Printer size={15}/> Preview A4 print sheet
          </button>
        </section>
      </div>
    </div>;
  }

  function SubjectCardDesigner() {
    const medium = cardLanguage ?? (appLanguage === "ta" ? "Tamil" : appLanguage === "en" ? "English" : "Sinhala");
    const details = subjectCardDetails;
    const tamil = medium === "Tamil";
    const catalog = getSubjectCardCatalog([...Object.values(subjectOptions).flat(), ...englishBookSubjectOptions]);
    const primaryIds = new Set(getPrimarySubjectCardIds(catalog, subjectOptions["1-5"]));
    const customNames = new Set([...writingBooks, ...settingsSubjects].map(item => item.en || item.si));
    const customIds = new Set(catalog.filter(item => customNames.has(item.en)).map(item => item.id));
    const inGroup = (id: string, group: string) => customIds.has(id) || (group === "primary" ? primaryIds.has(id)
      : group === "featured" ? featuredSubjectCardIds.some(featured => featured === id) : true);
    const selectedIds = new Set(subjectCardIds);
    const changeSelection = (ids: string[]) => {
      setStalePrintId(design?.id);
      setSubjectCardIds(ids);
    };
    const toggleCard = (id: string) => changeSelection(selectedIds.has(id)
      ? [...selectedIds].filter(item => item !== id) : [...selectedIds, id]);
    const selectedSubjects = catalog.filter(subject => selectedIds.has(subject.id));
    const englishIds = new Set(catalog.filter(item => medium === "English" || usesEnglishMedium(item.en)).map(item => item.id));
    const cardLabel = (item: typeof catalog[number]) => englishIds.has(item.id) ? item.en : medium === "Sinhala" ? item.si.trim() || item.en : subjectCardLabel(item, medium);
    const needsSinhala = medium === "Sinhala" && selectedSubjects.some(subject => !englishIds.has(subject.id));
    const needsEnglish = medium === "English" || selectedSubjects.some(subject => englishIds.has(subject.id));
    const query = subjectCardSearch.trim();
    const localizedQuery = medium === "Sinhala" && transliterationStatus === "ready" && /[a-zA-Z]/.test(query) ? transliterateSinglish(query) : query;
    const visibleSubjects = catalog.filter(subject => {
      const included = subjectCardGroup === "selected" ? selectedIds.has(subject.id) : inGroup(subject.id, subjectCardGroup);
      return included && [subject.en, subject.si, subjectCardLabel(subject, medium)].some(label => label.toLowerCase().includes(query.toLowerCase()) || label.includes(localizedQuery));
    });
    const addCardSubject = () => {
      if (!query) return;
      const id = rememberSubject(subjectCardTyping === "Singlish to Sinhala" && medium === "Sinhala" ? localizedQuery : query);
      changeSelection([...new Set([...selectedIds, id])]);
      setSubjectCardSearch("");
      if (!inGroup(id, subjectCardGroup) && catalog.some(item => item.id === id)) setSubjectCardGroup("selected");
    };
    const browsing = Boolean(query) || !selectedSubjects.length;
    const previewSubjects = browsing ? visibleSubjects.slice(0, cardPreviewLimit) : selectedSubjects;
    const allVisibleSelected = visibleSubjects.length > 0 && visibleSubjects.every(subject => selectedIds.has(subject.id));
    const updateCardInput = (key: keyof typeof subjectCardDetails, element: HTMLInputElement) => {
      let value = key === "grade" ? element.value.replace(/[^0-9]/g, "").slice(0, 2) : element.value;
      if (medium === "Sinhala" && (key === "name" || key === "school") && subjectCardTyping === "Singlish to Sinhala"
        && transliterationStatus === "ready" && !composingStudentFields.current.has(`subject-card:${key}`)) {
        const draftKey = `subject-card:${key}`;
        const draft = transliterationDrafts.current[draftKey] ?? { rawValue: details[key], displayedValue: details[key] };
        const converted = updateLiveTransliterationDraft(draft, value, element.selectionStart ?? value.length);
        transliterationDrafts.current[draftKey] = converted.draft;
        value = converted.draft.displayedValue;
        requestAnimationFrame(() => {
          if (document.activeElement === element) element.setSelectionRange(converted.caret, converted.caret);
        });
      }
      setSubjectCardDetails(previous => ({ ...previous, [key]: value }));
    };
    const layouts = cardsOnly ? illustratedLayouts : subjectCardLayouts;
    const localGrade = details.grade ? formatGradeAndClass(details.grade, details.classDivision, medium, false, gradeClassFormat) : "";
    const englishGrade = details.grade ? formatGradeAndClass(details.grade, details.classDivision, "English", true, gradeClassFormat) : "";
    const previewCard=(id:string,layout:SubjectCardLayout)=>{
          const subject=catalog.find(item=>item.id===id)!;
          const artworkSource = catalog.find(item => item.id === cardTemplateSources[id]) ?? subject;
          const english=englishIds.has(id);
          return createDesign(subject.en, {
            name: (english ? details.englishName : tamil ? details.tamilName : details.name) || (tamil ? "மாணவரின் பெயர்" : english ? "Student name" : "ශිෂ්‍ය නම"),
            school: (english ? details.englishSchool : tamil ? details.tamilSchool : details.school) || (tamil ? "பாடசாலையின் பெயர்" : english ? "School name" : "පාසලේ නම"),
            grade: (english ? englishGrade : localGrade) || (tamil ? "தரம் 11" : english ? "Grade 11" : "11 ශ්‍රේණිය"),
            subject: writeSubjectLater ? writeInSubject(english?"English":medium) : cardLabel(subject)
          }, subjectCardTemplate(subject, layout, cardsOnly, artworkSource), english ? "English" : medium);
    };
    const createCards = async (print = false) => {
      if (!selectedSubjects.length) return;
      if (!cardsOnly && tamil && selectedSubjects.some(item => !englishIds.has(item.id)) && !details.tamilName.trim()) { setError("மாணவரின் பெயரை உள்ளிடவும்."); return; }
      if (!cardsOnly && needsSinhala && !details.name.trim()) { setError("Enter the student name in Sinhala."); return; }
      if (!cardsOnly && details.grade && (Number(details.grade) < 1 || Number(details.grade) > 13)) {
        setError("Choose a grade from 1 to 13.");
        return;
      }
      if (!cardsOnly && needsEnglish && (!details.englishName.trim() || containsLocalScript(details.englishName))) {
        setError("Enter the student name in English for the English subject card.");
        return;
      }
      if (!cardsOnly && needsEnglish && (containsLocalScript(details.englishSchool) || (needsSinhala && details.school.trim() && !details.englishSchool.trim()))) {
        setError("Enter the school name in English for the English subject card.");
        return;
      }
      if (!cardsOnly && needsEnglish && containsLocalScript(englishGrade)) {
        setError("Use English letters for the class on the English subject card.");
        return;
      }
      setCreatingSubjectCards(true);
      try {
        const current = currentDesign.current;
        if (current && !await persistDesign(current)) return;
        const design = createSubjectCardCollection(selectedSubjects.map(subject => subject.id),
          { name: tamil ? details.tamilName : details.name, grade: localGrade, school: tamil ? details.tamilSchool : details.school },
          { name: details.englishName, grade: englishGrade, school: details.englishSchool }, catalog, subjectCardLayout, medium, cardLayouts, englishIds, cardsOnly, writeSubjectLater, cardTemplateSources);
        if (!await persistDesign(design)) return;
        setGeneratedBatch([]);
        setPreviewSubject("");
        setSelectedText(cardsOnly?"subject":"name");
        setCopies(1);
        setPrintPage(0);
        setStalePrintId(undefined);
        changeSection(print ? "A4 print studio" : "Create sticker");
      } finally {
        setCreatingSubjectCards(false);
      }
    };
    return <fieldset disabled={creatingSubjectCards} className="bloom-cards mx-auto min-w-0 max-w-6xl space-y-5">
      <div><h1 className="page-title">Subject card designer</h1>
        {!cardsOnly && <p className="mt-1 text-sm text-slate-500">Enter student details once. Select the subjects you want to design and print.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {[true,false].map(only=><button type="button" key={String(only)} aria-pressed={cardsOnly===only}
            className={cardsOnly===only?"primary-button":"secondary-button"} onClick={()=>{
              if (only===cardsOnly) return;
              setCardsOnly(only);setStalePrintId(design?.id);
              if(only){
                if(!illustratedLayouts.some(item=>item.id===subjectCardLayout)) setSubjectCardLayout("petal");
                setCardLayouts(previous=>Object.fromEntries(Object.entries(previous).filter(([,id])=>illustratedLayouts.some(item=>item.id===id))));
              }
            }}>{only?"Subject only":"With student details"}</button>)}
        </div>
      </div>
      <IllustratedGallery only={cardsOnly} medium={medium} assetUrls={assetUrls}
        designer={{
          subjects:selectedSubjects.map(subject=>({id:subject.id,label:cardLabel(subject)})),
          layout:subjectCardLayout,overrides:cardLayouts,preview:previewCard,
          chooseOne:(id,layout)=>{
            setStalePrintId(design?.id);
            setCardLayouts(previous=>({...previous,[id]:layout}));
          }
        }}
        onChoose={layout=>{
          setStalePrintId(design?.id);
          setSubjectCardLayout(layout);
          setCardLayouts({});
        }}/>
      <section onChangeCapture={() => setStalePrintId(design?.id)} className="soft-card grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 md:p-6">
        <label className="field-label">Sticker language
          <select className="text-input mt-1" value={medium} onChange={event=>setCardLanguage(event.target.value as typeof medium)}>
            <option value="Sinhala">සිංහල</option><option value="English">English</option><option value="Tamil">தமிழ்</option>
          </select>
        </label>
        {medium === "Sinhala" && <label className="field-label">Sinhala typing
          <select className="text-input mt-1" value={subjectCardTyping} onChange={event => {
            delete transliterationDrafts.current["subject-card:name"];
            delete transliterationDrafts.current["subject-card:school"];
            setSubjectCardTyping(event.target.value as typeof subjectCardTyping);
          }}>
            <option value="Sinhala Keyboard">Sinhala Keyboard</option>
            <option value="Singlish to Sinhala" disabled={transliterationStatus !== "ready"}>Singlish to Sinhala</option>
          </select>
        </label>}
        <label className="field-label">Card layout
          <select className="text-input mt-1" value={subjectCardLayout} onChange={event => { setSubjectCardLayout(event.target.value as SubjectCardLayout); setCardLayouts({}); }}>
            {layouts.map(layout => <option key={layout.id} value={layout.id}>{layout.label}</option>)}
          </select>
        </label>
        <label className="field-label flex items-center gap-2 rounded-xl bg-teal-500/10 p-3">
          <input type="checkbox" checked={writeSubjectLater} onChange={e=>setWriteSubjectLater(e.target.checked)}/>
          Write subject by hand
        </label>
        {([
          ...(tamil && (!selectedSubjects.length || selectedSubjects.some(item => !englishIds.has(item.id))) ? [
            { key: "tamilName", label: "மாணவரின் பெயர்", lang: "ta" },
            { key: "tamilSchool", label: "பாடசாலையின் பெயர்", lang: "ta" }
          ] as const : []),
          ...(needsSinhala || (medium === "Sinhala" && !subjectCardIds.length) ? [
            { key: "name", label: "Student name in Sinhala", lang: "si" },
            { key: "school", label: "School name in Sinhala", lang: "si" }
          ] as const : []),
          { key: "grade", label: "Grade", lang: appLanguage },
          { key: "classDivision", label: "Class / Division", lang: appLanguage },
          ...(needsEnglish ? [
            { key: "englishName", label: "Student name in English", lang: "en" },
            { key: "englishSchool", label: "School name in English", lang: "en" }
          ] as const : [])
        ] as const).filter(()=>!cardsOnly).map(({ key, label, lang }) => <label className="field-label" key={key}>{label}
          <SinhalaInsert disabled={key !== "name" && key !== "school" && key !== "classDivision"}><input className="text-input mt-1" dir="auto" lang={lang} value={details[key]}
            inputMode={key === "grade" ? "numeric" : "text"}
            onChange={event => updateCardInput(key, event.currentTarget)}
            onCompositionStart={() => composingStudentFields.current.add(`subject-card:${key}`)}
            onCompositionEnd={event => {
              composingStudentFields.current.delete(`subject-card:${key}`);
              updateCardInput(key, event.currentTarget);
            }}/></SinhalaInsert>
        </label>)}
      </section>
      <section className="soft-card subject-picker space-y-3 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="field-label">Subject group
            <select className="text-input mt-1" value={subjectCardGroup} onChange={event => {
              const group = event.target.value;
              setSubjectCardGroup(group);
              setSubjectCardSearch("");
              setCardPreviewLimit(12);
            }}>
              <option value="featured">{appLanguage === "si" ? "ප්‍රධාන විෂයයන්" : appLanguage === "ta" ? "முக்கிய பாடங்கள்" : "Main subjects"}</option>
              <option value="primary">Grades 1–5</option>
              <option value="all">All subjects</option>
              <option value="selected">Selected subjects</option>
            </select>
          </label>
          <label className="field-label min-w-40 flex-1">Search subjects
            <input className="text-input mt-1" dir="auto" value={subjectCardSearch} placeholder={appLanguage === "si" ? "විෂයයක් සොයන්න හෝ අලුත් නමක් ලියන්න" : appLanguage === "ta" ? "தேடவும் அல்லது புதிய பாடத்தை எழுதவும்" : "Search or enter a new subject"}
              onKeyDown={event => { if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); addCardSubject(); } }} onChange={event => { setSubjectCardSearch(event.target.value); setCardPreviewLimit(12); }}/>
          </label>
          <button type="button" className="primary-button" disabled={!query} onClick={addCardSubject}><Plus size={16}/> Add subject</button>
          <button type="button" className="secondary-button" disabled={!visibleSubjects.length} onClick={() => {
            const visibleIds = new Set(visibleSubjects.map(subject => subject.id));
            changeSelection(allVisibleSelected
              ? [...selectedIds].filter(id => !visibleIds.has(id))
              : [...new Set([...selectedIds, ...visibleIds])]);
          }}>{allVisibleSelected ? "Clear shown subjects" : "Select all shown subjects"}</button>
        </div>
        {visibleSubjects.length > 0 && <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {visibleSubjects.map(subject => <button type="button" key={subject.id} aria-pressed={selectedIds.has(subject.id)}
            className={`subject-pill ${selectedIds.has(subject.id) ? "chosen" : ""}`}
            onClick={() => toggleCard(subject.id)}>
            <span lang={textLanguage(cardLabel(subject))} translate="no">{cardLabel(subject)}</span>
          </button>)}
        </div>}
        {!visibleSubjects.length && <p className="text-sm text-slate-500">No subjects match this selection.</p>}
      </section>
      {selectedSubjects.length > 0 && <section className="soft-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <strong className="mr-auto text-sm"><span>Selected subjects</span> ({selectedSubjects.length})</strong>
          <button type="button" className="small-action" onClick={() => {
            changeSelection([]);
            if (subjectCardGroup === "selected") setSubjectCardGroup("all");
          }}>Clear selection</button>
          <button type="button" className="secondary-button" onClick={() => void createCards(true)}>Preview A4</button>
          <button type="button" className="primary-button" onClick={() => void createCards()}>Edit selected cards <ArrowRight size={16}/></button>
        </div>
        <div className="flex flex-wrap gap-2">
          {selectedSubjects.map(subject => <button type="button" className="subject-pill chosen" key={subject.id}
            onClick={() => toggleCard(subject.id)} translate="no">{cardLabel(subject)} ×</button>)}
        </div>
      </section>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {previewSubjects.map(subject => {
          const selected = selectedIds.has(subject.id);
          const preview=previewCard(subject.id,cardLayouts[subject.id]??subjectCardLayout);
          return <div key={subject.id} className="min-w-0">
            <button type="button" aria-pressed={selected}
            className={`template-card w-full text-left ${selected ? "selected" : ""}`}
            onClick={() => toggleCard(subject.id)}>
            <div className="p-2"><StickerPreview design={preview} assetUrls={assetUrls} measureText/></div>
            <span className="flex items-center justify-between gap-2 px-3 pb-3 text-xs font-semibold">
              <span translate="no" lang={englishIds.has(subject.id) ? "en" : medium==="Tamil" ? "ta" : "si"}>{cardLabel(subject)}</span>
              {selected && <Check size={16}/>}
            </span>
          </button>
          {selected && medium !== "English" && mediumPicker(subject.en)}
          {selected && <select aria-label={cardLabel(subject)} className="text-input mt-1" value={cardLayouts[subject.id] ?? subjectCardLayout}
            onChange={event => {
              const layout = event.target.value as SubjectCardLayout;
              setStalePrintId(design?.id);
              setCardLayouts(previous => ({ ...previous, [subject.id]: layout }));
            }}>
            {layouts.map(layout => <option key={layout.id} value={layout.id}>{layout.label}</option>)}
          </select>}
          {selected && <label className="field-label mt-1 block">Use template from
            <select aria-label={`${cardLabel(subject)} template source`} className="text-input mt-1"
              value={cardTemplateSources[subject.id] ?? subject.id}
              onChange={event => {
                const sourceId = event.target.value;
                setStalePrintId(design?.id);
                setCardTemplateSources(previous => {
                  const next = { ...previous };
                  if (!sourceId || sourceId === subject.id) delete next[subject.id];
                  else next[subject.id] = sourceId;
                  return next;
                });
              }}>
              <option value={subject.id}>Own {cardLabel(subject)} template</option>
              {selectedSubjects.filter(source => source.id !== subject.id).map(source =>
                <option key={source.id} value={source.id}>Use {cardLabel(source)} template</option>)}
            </select>
          </label>}
          </div>;
        })}
      </div>
      {browsing && visibleSubjects.length > cardPreviewLimit && <button type="button" className="secondary-button"
        onClick={() => setCardPreviewLimit(limit => limit + 12)}>Show more</button>}
      <div className="flex items-center justify-end gap-3">
        <span className="text-xs font-semibold">{selectedSubjects.length} selected</span>
        <button type="button" className="primary-button" disabled={!selectedSubjects.length || creatingSubjectCards} onClick={() => void createCards()}>
          Edit selected cards <ArrowRight size={16}/>
        </button>
      </div>
    </fieldset>;
  }

  function SubjectPrintSets() {
    return <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Subject-only stickers</h1>
          <p className="mt-1 text-sm text-slate-500">Choose a ready-made set with matching subject labels.</p>
        </div>
        <label className="field-label">Sticker language
          <select className="text-input mt-1" value={language} onChange={event => changeLanguage(event.target.value as LanguageMode)}>
            <option value="English">English</option><option value="Tamil">Tamil</option>
            <option value="Sinhala">Sinhala</option><option value="Sinhala + English">Sinhala + English</option>
          </select>
        </label>
      </div>
      <IllustratedGallery only medium={language==="Sinhala + English"?"Sinhala":language} assetUrls={assetUrls} onChoose={(layout,only)=>void beginNew("Subject card designer",false,layout,only)}/>
      {subjectPrintSets.map(set => <section key={set.id} className="soft-card space-y-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">{set.name}</h2>
          <button type="button" className="secondary-button" disabled={openingSubjectSet}
            onClick={()=>void beginNew("Subject card designer",false,set.id==="illustrated-subjects"?"lesson":"classic-lesson",false,[...lessonSubjects])}>
            With student details
          </button>
          <button type="button" className="primary-button" disabled={openingSubjectSet} onClick={() => void openSubjectPrintSet(set)}>
            <ArrowRight size={15}/> Preview and print set
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {set.templates.map(template => {
            const subject = subjectPrintSetLabel(template, language);
            const preview = createDesign(template.name, { name: "", school: "", grade: "", subject }, template, language);
            return <div key={template.id} className="min-w-0 text-center">
              <div className="subject-template-preview-stage" style={{ height: 144 }}>
                <StickerPreview design={preview} assetUrls={assetUrls}/>
              </div>
              <p className="mt-1 text-xs font-semibold" lang={textLanguage(subject)} translate="no">{subject}</p>
            </div>;
          })}
        </div>
      </section>)}
    </div>;
  }

  function Dashboard() {
    const favourites = templates.filter(template => template.favourite);
    const availableTemplates = templates.length ? templates : photoStickerTemplates;
    const featuredTemplates = [
      ...cartoonFullTemplates,
      ...(favourites.length ? favourites : availableTemplates.filter(template => template.kind === "sticker"))
        .filter(template => !cartoonFullTemplates.some(cartoon => cartoon.id === template.id))
    ].slice(0, 4);
    const showcaseTemplates = [illustratedSubjectTemplates[2], dashboardVehicleTemplates[1]];
    const openFeaturedCollection = (category: string, mode: "subject" | "full") => {
      setTemplateCollection("premium");
      setPremiumCategory(category);
      setPremiumMode(mode);
      setPremiumFavouritesOnly(false);
      setKind("sticker");
      setSearch("");
      changeSection("Templates");
    };
    const shortcuts = [
      ["Picture Colouring Library", ImagePlus],
      ["Kids Learning & Worksheet Maker", BookOpen],
      ["PNG assets", FileImage],
      ["Saved designs", FolderHeart]
    ] as const;
    return <div className="studio-dashboard">
      <section className="studio-hero">
        <div className="studio-hero-copy">
          <div className="bloom-signature"><img src="/bookshop-icon.svg" alt=""/>PaperBloom</div>
          <h1>Design and print</h1>
          <p>Create name stickers and notebook covers, or find the sheets you need for school.</p>
          <div className="studio-hero-actions">
            <button className="primary-button" data-trial-allow onClick={() => void beginNew()}>
              <Sparkles size={18}/> Create new sticker
            </button>
            <button className="secondary-button" data-trial-allow onClick={() => void beginNew("Create sticker", true)}>
              <BookOpen size={18}/> Create notebook cover
            </button>
          </div>
        </div>
        <NewYearBanner/>
        <div className="studio-hero-art" aria-hidden="true">
          {showcaseTemplates.map(template => <div className="studio-hero-sample studio-hero-subject" key={template.id}>
            <StickerPreview design={previewForTemplate(template, appLanguage === "ta")} assetUrls={premiumReferenceAssetUrls}/>
          </div>)}
        </div>
      </section>
      {([
        { title: "Subject Only stickers", browseLabel: "All subject badges", category: "Subject Badges", mode: "subject", templates: illustratedSubjectTemplates },
        { title: "Cartoon vehicles", browseLabel: "All vehicle badges", category: "Vehicle Badges", mode: "full", templates: dashboardVehicleTemplates }
      ] as const).map(({ title, browseLabel, category, mode, templates }) => <section key={title}>
        <div className="studio-section-heading">
          <h2>{title}</h2>
          <button type="button" className="secondary-button" data-trial-allow
            onClick={() => openFeaturedCollection(category, mode)}>{browseLabel}</button>
        </div>
        <div className="studio-template-grid studio-colorful-templates">{templates.map(template =>
          <TemplateCard key={template.id} template={template} assetUrls={premiumReferenceAssetUrls} colorful
            onChoose={() => void startTemplateDetails(template)}/>
        )}</div>
      </section>)}
      <IllustratedGallery only={false} medium={appLanguage==="en"?"English":appLanguage==="ta"?"Tamil":"Sinhala"} assetUrls={assetUrls} onChoose={(layout,only)=>void beginNew("Subject card designer",false,layout,only)}/>
      <section>
        <div className="studio-section-heading"><h2>Cartoon subject stickers</h2></div>
        <div className="studio-template-grid">{cartoonSubjectTemplates.map(template =>
          <TemplateCard key={template.id} template={template} assetUrls={premiumReferenceAssetUrls}
            onChoose={() => void startTemplateDetails(template)}/>
        )}</div>
      </section>
      <section className="studio-quick">
        <h2>Quick access</h2>
        <div className="studio-shortcuts">
          {shortcuts.map(([title, Icon]) => <button type="button" key={title} data-trial-allow onClick={() => navigate(title)}>
            <span className="studio-shortcut-icon"><Icon size={19} aria-hidden="true"/></span><span>{title}</span>
          </button>)}
        </div>
      </section>
      <section>
        <div className="studio-section-heading">
          <h2>Popular templates</h2>
          <button type="button" className="secondary-button" data-trial-allow onClick={() => changeSection("Templates")}>All templates</button>
        </div>
        <div className="studio-template-grid">{featuredTemplates.map(t => <TemplateCard key={t.id} template={t} assetUrls={templates.length ? assetUrls : { ...photoShowcaseUrls, ...premiumReferenceAssetUrls }} onChoose={() => { if (hasOnlyCustomText(t.texts)) { void startPlainSticker(t); return; } void startTemplateDetails(t); }}/>)}</div>
      </section>
      <section>
        <div className="studio-section-heading">
          <h2>Recent designs</h2>
          <button type="button" className="secondary-button" data-trial-allow onClick={() => changeSection("Recent designs")}>See recent</button>
        </div>
        {sortedRecent.length ? <div className="studio-template-grid">{sortedRecent.slice(0, 4).map(item => <DesignCard key={item.id} item={item} assetUrls={assetUrls} onOpen={() => void openDesign(item)}/>)}</div>
          : <div className="empty-strip">Your designs will appear here.</div>}
      </section>
    </div>;
  }

  function Creation() {
    const usingCustomSize = selectedTemplateId === CUSTOM_SIZE_TEMPLATE_ID;
    const stickerStyleOptions = templates.filter(template => template.kind === "sticker" && template.id !== CUSTOM_SIZE_TEMPLATE_ID && !hasOnlyCustomText(template.texts));
    const originalStickerStyles = stickerStyleOptions.filter(template => !allNewTemplateIds.has(template.id) && !template.userCreated);
    const newStickerStyles = stickerStyleOptions.filter(template => allNewTemplateIds.has(template.id) && !blackAndWhiteLabelTemplateIds.has(template.id));
    const monoStickerStyles = stickerStyleOptions.filter(template => blackAndWhiteLabelTemplateIds.has(template.id));
    const savedStickerStyles = stickerStyleOptions.filter(template => template.userCreated);
    const customStyle = templates.find(template => template.id === customStyleTemplateId && template.kind === "sticker")
      ?? customSizeTemplate;
    const previewTemplate = usingCustomSize
      ? { ...customStyle, id: CUSTOM_SIZE_TEMPLATE_ID, name: customSizeTemplate.name, widthMm: customWidthMm, heightMm: customHeightMm }
      : templates.find(template => template.id === selectedTemplateId && template.kind === kind)
        ?? userPictureTemplates.find(template => template.id === selectedTemplateId && template.kind === kind)
        ?? templates.find(template => template.kind === kind)
        ?? starterTemplates.find(template => template.kind === kind)
        ?? starterTemplates[0];
    if (section === "Create sticker" && hasOnlyCustomText(previewTemplate.texts)) {
      const fields = previewTemplate.texts ?? [];
      const preview = createDesign(previewTemplate.name, { name: "", grade: "", school: "", subject: "" }, previewTemplate, language);
      Object.assign(preview, draftLayout);
      preview.texts = preview.texts.map((text, index) => ({ ...text, text: customTemplateText[fields[index].id] ?? "" }));
      return <div className="mx-auto max-w-6xl">
        <h1 className="page-title mb-5">{previewTemplate.name}</h1>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="soft-card space-y-4 p-5 md:p-7">
            <h2 className="font-bold">Sticker details</h2>
            {fields.map((field, index) => <label key={field.id} className="field-label block">
              {field.customLabel || `Text ${index + 1}`}
              <SinhalaInsert><textarea className="text-input mt-2" dir="auto" rows={2} value={customTemplateText[field.id] ?? ""}
                onChange={event => {
                  const value = event.target.value;
                  setCustomTemplateText(previous => ({ ...previous, [field.id]: value }));
                }}/></SinhalaInsert>
            </label>)}
            <ExtraDetails details={draftLayout} change={patch => setDraftLayout(prev => ({ ...prev, ...patch }))}/>
            <SubjectQuantityRow subject="" copies={copies} onChange={setCopies}/>
            <button type="button" className="primary-button" onClick={() => void startPlainSticker(previewTemplate, customTemplateText)}>
              Next: Edit sticker <ArrowRight size={15}/>
            </button>
          </section>
          <aside className="soft-card p-5"><div className="preview-stage"><StickerPreview design={preview} assetUrls={assetUrls}/></div></aside>
        </div>
      </div>;
    }
    const hasBlankCopies = kind === "sticker" && selectedLabelMode === "full" && includeBlank && selectedSubjectEntries.length > 0;
    const blankPreview = hasBlankCopies && detailsPreviewKey === "__no_subject__";
    const detailsEntry = blankPreview ? { key: "__no_subject__", label: "" } : selectedSubjectEntries.find(item => item.key === detailsPreviewKey)
      ?? selectedSubjectEntries.find(item => usesEnglishMedium(item.key))
      ?? selectedSubjectEntries[0];
    const detailStyles = selectedLabelMode === "subject" ? subjectOnlyStyles : subjectStyleOptions;
    const detailsStyleId = detailsEntry && kind === "sticker" && selectedLabelMode !== "name"
      ? getDetailsSubjectStyle(detailsEntry.key, detailsEntry.label) : undefined;
    const assignedPreviewTemplate = detailStyles.find(template => template.id === detailsStyleId);
    const activePreviewTemplate = assignedPreviewTemplate ?? (useStudentVersion ? studentVersion(previewTemplate) : previewTemplate);
    const previewSubject = detailsEntry?.label ?? (selectedLabelMode === "full" ? labelSubjects.find(isEnglishCardSubject) : undefined)
      ?? labelSubjects[0]
      ?? (selectedLabelMode === "subject" ? (language === "Tamil" ? "பாடம்" : "Subject") : "");
    const englishPreview = !blankPreview && (detailsEntry ? usesEnglishMedium(detailsEntry.key) : isEnglishCardSubject(previewSubject));
    const previewName = englishPreview
      ? student.englishName.trim() || (!containsLocalScript(student.name) ? student.name.trim() : "Student Name")
      : student.name.trim() || (language === "Tamil" ? "மாணவரின் பெயர்" : "Student Name");
    const previewSchool = englishPreview
      ? student.englishSchool.trim() || (!containsLocalScript(student.school) ? student.school.trim() : "")
      : student.school;
    const previewGrade = englishPreview ? gradeLine.value : formatGradeAndClass(student.grade, division, language, false, gradeClassFormat);
    const savedPreviewStyle = detailsEntry ? subjectTextStyles.get(detailsEntry.key) : undefined;
    const draftPreview = createDesign(previewName, {
      name: selectedLabelMode === "subject" ? "" : previewName,
      grade: selectedLabelMode === "full" ? previewGrade : "",
      subject: previewSubject,
      school: selectedLabelMode === "full" && !(blankPreview && draftLayout.omitSchoolWithoutSubject) ? previewSchool : ""
    }, activePreviewTemplate, language);
    if (kind === "cover") fillCoverDetails(draftPreview);
    const savedSize = draftTemplateSizes?.[activePreviewTemplate.id];
    const sizedPreview = savedSize && activePreviewTemplate.id !== CUSTOM_SIZE_TEMPLATE_ID
      ? resizeSticker(draftPreview, savedSize)
      : draftPreview;
    const livePreview = applySubjectTextStyles(sizedPreview, savedPreviewStyle?.templateId === detailsStyleId ? savedPreviewStyle?.textStyles : undefined);
    if (kind === "sticker") Object.assign(livePreview, draftLayout, draftFrames[assignedPreviewTemplate?.id ?? subjectTemplateId]);
    livePreview.previewedSubject = previewSubject;
    if (draftBackgroundAssetId !== undefined) {
      livePreview.backgroundAssetId = draftBackgroundAssetId ?? undefined;
      livePreview.stretchBackground = Boolean(draftBackgroundAssetId);
    }
    const mainTemplatePreview = previewForTemplate(previewTemplate, appLanguage === "ta");
    const setCreationBackground = async (files: FileList | null) => {
      const [assetId] = await onUpload(files);
      if (assetId) setDraftBackgroundAssetId(assetId);
    };
    const cutoutCreationBackground = async (assetId: string) => {
      const cutoutAssetId = await createCutoutAsset(assetId);
      if (cutoutAssetId) setDraftBackgroundAssetId(cutoutAssetId);
    };
    if (language === "Tamil" && !activePreviewTemplate.userCreated) livePreview.texts = tamilFieldLabels(livePreview.texts);
    const quickTemplates = templates.filter(t => t.kind === kind && !hasOnlyCustomText(t.texts));
    const quickGroups = [
      { title: "Custom Design Templates", items: quickTemplates.filter(t => customDesignTemplateIds.has(t.id)) },
      { title: "Colour & saved designs", items: quickTemplates.filter(t => !blackAndWhiteLabelTemplateIds.has(t.id) && !customDesignTemplateIds.has(t.id)) },
      { title: "Black & White", items: quickTemplates.filter(t => blackAndWhiteLabelTemplateIds.has(t.id)) }
    ];

    return <div className="mx-auto max-w-6xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><div className="eyebrow">A LITTLE BIT OF MAGIC</div><h1 className="page-title">{section === "Templates" ? "Choose their favourite" : "Let’s make a name sticker"}</h1><p className="mt-2 text-sm text-slate-500">A few details, a lovely design, and they’re ready for school.</p></div><div className="workflow-pill"><span className="active">1</span> Details <i/> <span className={design ? "active" : ""}>2</span> Make it yours</div></div>
      <button type="button" className="secondary-button mb-4" data-trial-allow onClick={() => void startPlainSticker()}><Plus size={15}/> Blank black &amp; white sticker</button>
      {section === "Templates" ? <div>
        <SchoolTemplateGallery language={appLanguage} onOpen={item => {
          setSchoolTemplate(item); changeSection("School logo labels");
        }}/>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button type="button" className={`filter-chip ${templateCollection === "premium" ? "selected" : ""}`} onClick={() => {
            setTemplateCollection("premium"); setKind("sticker"); setSearch("");
          }}>{PREMIUM_REFERENCE_COLLECTION}</button>
          <button className={`filter-chip ${templateCollection === "existing" ? "selected" : ""}`} onClick={() => setTemplateCollection("existing")}>Existing templates</button>
          <button className={`filter-chip ${templateCollection === "new" ? "selected" : ""}`} onClick={() => { setTemplateCollection("new"); setKind("sticker"); }}>New Designs · {allNewTemplateIds.size - customDesignTemplates.length}</button>
          <button className={`filter-chip ${templateCollection === "custom" ? "selected" : ""}`} onClick={() => { setTemplateCollection("custom"); setKind("sticker"); setSearch(""); }}>Custom Design Templates · {customDesignTemplates.length}</button>
          <button className={`filter-chip ${templateCollection === "kawaii" ? "selected" : ""}`} onClick={() => { setTemplateCollection("kawaii"); setKind("sticker"); setSearch(""); }}>Kawaii School Labels</button>
          <button className={`filter-chip ${templateCollection === "bw" ? "selected" : ""}`} onClick={() => { setTemplateCollection("bw"); setKind("sticker"); setSearch(""); }}>Black & White</button>
          <span className="mx-1 h-5 w-px bg-[#eae6e0]"/>
          <button className={`filter-chip ${kind === "sticker" ? "selected" : ""}`} onClick={() => setKind("sticker")}>Name stickers</button>
          <button className={`filter-chip ${kind === "cover" ? "selected" : ""}`} onClick={() => { setTemplateCollection("existing"); setKind("cover"); }}>Notebook covers</button>
          <div className="search-box ml-auto"><Search size={15}/><input placeholder="Find a style" value={search} onChange={e => setSearch(e.target.value)}/></div>
        </div>
        {templateCollection === "premium" && <div className="mb-4 flex flex-wrap items-center gap-3" role="group" aria-label="Premium template filters">
          <select className="text-input !w-auto" aria-label="Premium category" value={premiumCategory} onChange={event => setPremiumCategory(event.target.value)}>
            <option value="">All categories</option>
            {premiumReferenceCategories.map(category => <option key={category}>{category}</option>)}
          </select>
          <select className="text-input !w-auto" aria-label="Sticker details" value={premiumMode} onChange={event => setPremiumMode(event.target.value)}>
            <option value="">All formats</option><option value="full">Full details</option>
            <option value="name">Name only</option><option value="subject">Subject only</option>
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={premiumFavouritesOnly} onChange={event => setPremiumFavouritesOnly(event.target.checked)}/> Favourites only</label>
        </div>}
        {templateCollection === "new" && <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Print-ready template categories">
          {printableLabelGroups.map(group => <button key={group} className={`filter-chip ${printableLabelGroup === group ? "selected" : ""}`} onClick={() => setPrintableLabelGroup(group)}>{group}</button>)}
        </div>}
        <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-lg font-bold">{templateCollection === "bw" ? "Black & White" : templateCollection === "premium" ? PREMIUM_REFERENCE_COLLECTION : templateCollection === "kawaii" ? "Kawaii School Labels" : templateCollection === "custom" ? "Custom Design Templates" : templateCollection === "new" ? "New Designs collection" : "Existing templates"}</h2><p className="mt-1 text-xs text-slate-500">{templateCollection === "bw" ? "Choose a black and white label." : templateCollection === "premium" ? "Choose an illustrated school label or subject badge." : templateCollection === "kawaii" ? "Choose a cartoon label, then add the student details and a photo." : templateCollection === "custom" ? "Blank, caption-free designs. Add only the text, colours, pictures, and size you want." : templateCollection === "new" ? "Choose from image-led stationery designs, clean no-art labels, and CSS/SVG-only printable name-tag styles." : "Your original built-in and saved templates remain available here."}</p></div><span className="text-xs text-slate-400">{visibleTemplates.length} styles</span></div>
        {visibleTemplates.length ? <div className={`grid gap-4 ${templateCollection === "premium" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"}`}>{visibleTemplates.map(t => <TemplateCard
          key={t.id} template={t} assetUrls={assetUrls} selected={selectedTemplateId === t.id}
          onChoose={() => void startTemplateDetails(t, true)}
          applyAction={design && !hasOnlyCustomText(t.texts) ? () => { setSelectedTemplateId(t.id); applyTemplate(t); } : undefined}
          favoriteAction={() => void updateTemplateFavourite(t)} renameAction={t.userCreated ? () => void renameTemplate(t) : undefined}
          duplicateAction={() => void duplicateTemplate(t)} deleteAction={t.userCreated ? () => void deleteTemplate(t) : undefined}/>)}</div> : <div className="empty-strip">No templates match this collection and search. <span>Try a different filter.</span></div>}
      </div>
      : <div className="student-workspace grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="soft-card p-5 md:p-7">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">{kind === "cover" ? "Create a notebook cover" : "Who’s this for?"}</h2><p className="mt-1 text-xs text-slate-500">{kind === "cover" ? "Enter the student once; every selected subject prints as its own A4 cover." : "Just the name is enough to get started."}</p></div><span className="step-number">01</span></div>
          {templateMode === "subject" && kind === "sticker" && <label className="field-label block">
            <input type="checkbox" className="mr-2" checked={studentMode} onChange={event => {
              setStudentMode(event.target.checked);
              if (event.target.checked && subjectsSelected.length === 1 && subjectsSelected[0] === premiumDefaultSubject(subjectTemplateId, true)) {
                setSubjectsSelected([]);
              }
              setIncludeBlank(false);
            }}/> Use student details instead of a subject badge
          </label>}
          <label className="field-label mt-4 block">Sticker language <select className="text-input mt-2" value={language} onChange={e => changeLanguage(e.target.value as LanguageMode)}><option value="English">English</option><option value="Tamil">Tamil</option><option value="Sinhala">Sinhala</option><option value="Sinhala + English">Sinhala + English</option></select></label>
          {selectedLabelMode !== "subject" && <label className="field-label">Student name <span className="required">*</span><SinhalaInsert><input ref={element => { studentInputRefs.current.name = element; }} onFocus={() => beginStudentInput("name")} onCompositionStart={() => composingStudentFields.current.add("name")} lang={textLanguage(student.name, inputLanguage)} dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" className="text-input mt-2" placeholder={typingMode === "Singlish to Sinhala" ? "Type Singlish · amma → අම්මා as you type" : inputLanguage === "ta" ? "எ.கா. அமயா" : inputLanguage === "en" ? "e.g. Amaya Perera" : "e.g. Amaya Perera / අමායා පෙරේරා"} value={student.name} onChange={e => updateStudentInput("name", e.target.value, e.target.selectionStart ?? e.target.value.length, composingStudentFields.current.has("name"))} onCompositionEnd={e => finishStudentComposition("name", e.currentTarget.value, e.currentTarget.selectionStart ?? e.currentTarget.value.length)}/></SinhalaInsert></label>}
          {selectedLabelMode === "full" && englishLabels.length > 0 && <label className="field-label mt-3 block">
            Name in English <span className="required">*</span>
            <input ref={element => { studentInputRefs.current.englishName = element; }}
              data-english-only="" onFocus={() => beginStudentInput("englishName")} lang="en" dir="auto" spellCheck={false}
              autoComplete="off" autoCapitalize="words" autoCorrect="off" placeholder="e.g. Kavindu Perera"
              aria-invalid={invalidDetail === "englishName"} aria-describedby={invalidDetail === "englishName" ? "englishName-error" : undefined}
              className="text-input mt-2 english-detail"
              value={student.englishName} onChange={event => {
                const value = updateStudentInput("englishName", event.target.value);
                if (invalidDetail === "englishName" && value.trim() && !containsLocalScript(value)) {
                  setInvalidDetail(null);
                  setError("");
                }
              }}/>
            {invalidDetail === "englishName" && <span id="englishName-error" className="mt-1 block text-xs text-red-700">Enter the student name in English for the English subject card.</span>}
          </label>}
          {selectedLabelMode === "full" && <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="field-label">{language === "Tamil" ? "தரம்" : language === "Sinhala" ? "ශ්‍රේණිය" : language === "Sinhala + English" ? "Grade / ශ්‍රේණිය" : "Grade"} <SinhalaInsert><input lang={language === "Tamil" ? "ta" : language === "English" ? "en" : "si"} list="grade-options" dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" className="text-input mt-2" placeholder={language === "Sinhala" ? "1 සිට 13 දක්වා" : language === "Sinhala + English" ? "Grade 1–13 / 1–13 ශ්‍රේණිය" : "Optional — Grade 1 to 13"} value={student.grade} onChange={e => { const grade = updateStudentInput("grade", e.target.value); const gradeNumber = Number(grade.replace(/\D/g, "")); setStudent(previous => ({ ...previous, stream: gradeNumber >= 12 ? previous.stream : "" })); }}/></SinhalaInsert><datalist id="grade-options">{Array.from({ length: 13 }, (_, i) => <option key={i + 1} value={language === "Tamil" ? `தரம் ${i + 1}` : language === "English" ? `Grade ${i + 1}` : language === "Sinhala" ? `${i + 1} ශ්‍රේණිය` : `Grade ${i + 1} / ${i + 1} ශ්‍රේණිය`}/>)}</datalist></label>
            <label className="field-label">Class / Division · optional<select className="text-input mt-2" value={classDivisionCustom ? "__custom__" : student.classDivision} onChange={event => { const custom = event.target.value === "__custom__"; setClassDivisionCustom(custom); setStudent(previous => ({ ...previous, classDivision: custom ? "" : event.target.value })); }}><option value="">No class</option>{["A", "B", "C", "D", "E", "F"].map(value => <option key={value} value={value}>{value}</option>)}<option value="__custom__">Custom…</option></select>{classDivisionCustom && <SinhalaInsert><input className="text-input mt-2" value={student.classDivision} onChange={event => setStudent(previous => ({ ...previous, classDivision: event.target.value }))} placeholder="e.g. 5-A, 6-B, 12 Science"/></SinhalaInsert>}</label>
            {(englishLabels.length > 0 || automaticGrade.invalid || student.englishGrade) && <label className="field-label sm:col-span-2">
              Grade and class in English {automaticGrade.invalid && englishLabels.length > 0 && <span className="required">*</span>}
              <input ref={el => { studentInputRefs.current.englishGrade = el; }} data-english-only="" lang="en" dir="ltr"
                className="text-input english-detail mt-2" value={student.englishGrade} placeholder={automaticGrade.value || "e.g. Grade 2 - Rose or Nursery"}
                aria-invalid={invalidDetail === "englishGrade"} aria-describedby="grade-help" onChange={event => {
                  const value = event.target.value;
                  setStudent(prev => ({ ...prev, englishGrade: value }));
                  if (invalidDetail === "englishGrade" && !englishGradeLine(student.grade, division, value, gradeClassFormat).invalid) {
                    setInvalidDetail(null); setError("");
                  }
                }}/>
              <span id="grade-help" role={invalidDetail === "englishGrade" ? "alert" : undefined}
                className={invalidDetail === "englishGrade" ? "mt-1 block text-xs text-red-600" : "mt-1 block text-xs font-normal"}>
                {gradeLine.invalid ? gradeError : "English subjects use this full line. Leave blank for automatic formatting."}
              </span>
            </label>}
            <label className="field-label">Grade / class display format<select className="text-input mt-2" value={gradeClassFormat} onChange={event => setGradeClassFormat(event.target.value as GradeClassFormat)}><option value="grade-class">Grade 05 - A</option><option value="compact">5-A</option><option value="class-label">Grade 5 · Class A</option></select></label>
            <label className="field-label sm:col-span-2"><input type="checkbox" className="mr-2 align-middle accent-[#397b68]" checked={showClassDivision} onChange={event => setShowClassDivision(event.target.checked)}/>Show class / division on the sticker</label>
          </div>}
          <label className="field-label mt-4 block">Text input mode <select className="text-input mt-2 max-w-sm" value={typingMode} onChange={e => setTypingMode(e.target.value as TextInputMode)}><option value="English">English</option><option value="Tamil Keyboard">Tamil Keyboard</option><option value="Sinhala Keyboard">Sinhala Keyboard</option><option value="Singlish to Sinhala" disabled={transliterationStatus !== "ready"}>Singlish to Sinhala{transliterationStatus === "loading" ? " · loading" : transliterationStatus === "error" ? " · unavailable" : ""}</option></select></label>
          {kind === "cover" && <details className="mt-4 rounded-xl border border-[#eee9e2] bg-[#fbfaf7] p-4">
            <summary className="cursor-pointer text-sm font-semibold">Optional cover details · title, teacher, year, index</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="field-label">Book title<SinhalaInsert><input className="text-input mt-2" dir="auto" value={student.bookTitle} onChange={event => setStudent(previous => ({ ...previous, bookTitle: event.target.value }))} placeholder="e.g. My Science Book"/></SinhalaInsert></label>
              <label className="field-label">Teacher<SinhalaInsert><input className="text-input mt-2" dir="auto" value={student.teacher} onChange={event => setStudent(previous => ({ ...previous, teacher: event.target.value }))} placeholder="Optional"/></SinhalaInsert></label>
              <label className="field-label">Year<input className="text-input mt-2" inputMode="numeric" value={student.schoolYear} onChange={event => setStudent(previous => ({ ...previous, schoolYear: event.target.value }))} placeholder={String(new Date().getFullYear())}/></label>
              <label className="field-label">Index number<input className="text-input mt-2" value={student.indexNumber} onChange={event => setStudent(previous => ({ ...previous, indexNumber: event.target.value }))} placeholder="Optional"/></label>
            </div>
          </details>}
          {usingCustomSize && <section className="mt-4 rounded-2xl border border-[#e5dced] bg-[#fbf9ff] p-4">
            <div className="mb-3"><b className="text-sm">Custom Size Sticker</b><p className="mt-1 text-[11px] text-slate-500">Set the final physical dimensions. The preview keeps the same proportions as your print.</p></div>
            <label className="field-label block">Sticker style<select className="text-input mt-2" value={customStyle.id} onChange={e => setCustomStyleTemplateId(e.target.value)}><optgroup label="Custom size"><option value={CUSTOM_SIZE_TEMPLATE_ID}>Scholar’s Apple · Custom dimensions</option></optgroup>{customDesignTemplates.length > 0 && <optgroup label="Custom Design Templates">{customDesignTemplates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>}{originalStickerStyles.length > 0 && <optgroup label="Original sticker styles">{originalStickerStyles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>}{newStickerStyles.length > 0 && <optgroup label="New sticker designs">{newStickerStyles.filter(item => !customDesignTemplateIds.has(item.id)).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>}{monoStickerStyles.length > 0 && <optgroup label="Black & White">{monoStickerStyles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>}{savedStickerStyles.length > 0 && <optgroup label="My saved sticker styles">{savedStickerStyles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>}</select><span className="mt-1 block text-[10px] font-normal text-slate-500">Choose a named design below, then set the final width and height for printing.</span></label>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <label className="field-label col-span-1">Width ({customUnit})<input aria-label={`Sticker width in ${customUnit}`} className="text-input mt-2" type="text" inputMode="decimal" value={customWidthInput} onChange={e => updateCreationDimension("width", e.target.value)}/></label>
              <label className="field-label col-span-1">Height ({customUnit})<input aria-label={`Sticker height in ${customUnit}`} className="text-input mt-2" type="text" inputMode="decimal" value={customHeightInput} onChange={e => updateCreationDimension("height", e.target.value)}/></label>
              <label className="field-label col-span-1">Units<select aria-label="Measurement unit" className="text-input mt-2" value={customUnit} onChange={e => { const unit = e.target.value as MeasurementUnit; setCustomUnit(unit); setCustomWidthInput(formatMeasurement(customWidthMm, unit)); setCustomHeightInput(formatMeasurement(customHeightMm, unit)); setError(""); }}><option value="in">Inches (in)</option><option value="cm">Centimeters (cm)</option></select></label>
            </div>
            <p className="mt-2 text-[10px] text-slate-500">Print size: {customWidthMm.toFixed(2)} × {customHeightMm.toFixed(2)} mm. Supported range: 20–200 mm wide × 15–280 mm high.</p>
            {(customWidthMm < 35 || customHeightMm < 20) && <p className="mt-2 text-[11px] font-semibold text-amber-700" role="status">This small sticker may not fit all text legibly. Consider a larger size or fewer optional fields.</p>}
          </section>}
          {kind === "sticker" && <>
            <ExtraDetails details={draftLayout} change={patch => setDraftLayout(prev => ({ ...prev, ...patch }))}/>
            {blackAndWhiteLabelTemplateIds.has(subjectTemplateId) && <>
              <FrameControls frame={draftFrames[subjectTemplateId] ?? { borderWidth: previewTemplate.borderWidth ?? 1, innerBorder: !!previewTemplate.innerBorder, borderStyle: previewTemplate.borderStyle }}
                change={frame => setDraftFrames(prev => ({ ...prev, [subjectTemplateId]: frame }))}/>
              {subjectTemplateId === "bw-school-fill-in" && <button type="button" className="small-action mt-3"
                onClick={() => void startPlainSticker(blackAndWhiteLabelTemplates[0])}>Use blank writing lines</button>}
            </>}
          </>}
          {(selectedLabelMode === "name" || selectedSubjectEntries.length === 0) && <section className="subject-quantity-panel mt-4">
            <b className="text-sm">Copies</b>
            <SubjectQuantityRow subject={selectedLabelMode === "subject" ? labelSubjects[0] || "Subject" : ""} copies={copies} onChange={setCopies}/>
          </section>}
          <p className="mt-2 rounded-xl bg-[#f1f6f2] px-3 py-2 text-[10px] leading-5 text-[#527565]">{typingMode === "Singlish to Sinhala" ? <>Sinhala updates as you type. Use Sinhala Keyboard or English mode when you want to edit direct Unicode text without conversion.</> : <>Text is kept exactly as entered. Sinhala Keyboard mode accepts the characters from your operating-system keyboard or IME without transliteration.</>}</p>
          {transliterationError && language === "Sinhala" && <p className="mt-2 text-xs text-rose-600" role="alert">{transliterationError} Direct Sinhala keyboard input is still available.</p>}
          {selectedLabelMode === "full" && <label className="field-label mt-4 block">School name <span className="font-normal text-slate-400">· optional</span><SinhalaInsert><input ref={element => { studentInputRefs.current.school = element; }} onFocus={() => beginStudentInput("school")} onCompositionStart={() => composingStudentFields.current.add("school")} lang={textLanguage(student.school, inputLanguage)} dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" className="text-input mt-2" placeholder="Enter the school name" value={student.school} onChange={e => updateStudentInput("school", e.target.value, e.target.selectionStart ?? e.target.value.length, composingStudentFields.current.has("school"))} onCompositionEnd={e => finishStudentComposition("school", e.currentTarget.value, e.currentTarget.selectionStart ?? e.currentTarget.value.length)}/></SinhalaInsert></label>}
          {selectedLabelMode === "full" && englishLabels.length > 0 && <label className="field-label mt-3 block">
            School in English {student.school.trim() ? <span className="required">*</span> : <span className="font-normal text-slate-400">&middot; optional</span>}
            <input ref={element => { studentInputRefs.current.englishSchool = element; }}
              data-english-only="" onFocus={() => beginStudentInput("englishSchool")} lang="en" dir="auto" spellCheck={false}
              autoComplete="off" autoCapitalize="words" autoCorrect="off" placeholder="e.g. ABC College"
              aria-invalid={invalidDetail === "englishSchool"} aria-describedby={invalidDetail === "englishSchool" ? "englishSchool-error" : undefined}
              className="text-input mt-2 english-detail"
              value={student.englishSchool} onChange={event => {
                const value = updateStudentInput("englishSchool", event.target.value);
                if (invalidDetail === "englishSchool" && value.trim() && !containsLocalScript(value)) {
                  setInvalidDetail(null);
                  setError("");
                }
              }}/>
            {invalidDetail === "englishSchool" && <span id="englishSchool-error" className="mt-1 block text-xs text-red-700">Enter the school name in English for the English subject card.</span>}
          </label>}
          {selectedLabelMode !== "name" && (kind === "sticker" || student.grade) && <div className="subject-picker-panel mt-4 rounded-2xl border border-[#f0e9e2] bg-[#fffdfa] p-4">
            <div className="mb-3 flex items-center justify-between"><div><b className="text-sm">Add subjects</b><p className="mt-1 text-[11px] text-slate-500">English subject labels stay in English; other subjects follow the selected display language. Each selected subject gets its own sticker on the A4 sheet.</p></div><span className="rounded-full bg-[#f5ecfa] px-2.5 py-1 text-[10px] font-semibold text-[#80609a]">{Number(student.grade.replace(/\D/g, "")) ? `Grade ${student.grade.replace(/\D/g, "")} ideas` : "Subject ideas"}</span></div>
            {defaultSubject && !selectedSubjectEntries.length && <p className="mb-3 text-xs text-slate-500">Default subject: {localizeEnteredSubject(defaultSubject, language)}</p>}
            {selectedLabelMode === "full" && Number(student.grade.replace(/\D/g, "")) >= 12 && <label className="field-label mb-3 block">Stream or subject combination<select className="text-input mt-2" value={student.stream} onChange={e => setStudent({ ...student, stream: e.target.value })}><option value="">Optional — choose a stream</option>{["Biological Science", "Physical Science", "Commerce", "Arts", "Technology", "Custom combination"].map(option => <option key={option}>{option}</option>)}</select></label>}
            <label className="field-label mb-3 block">Subject category
              <select className="text-input mt-1 w-full" value={subjectCategory} onChange={event => setSubjectCategory(event.target.value)}>
                {subjectCategories.map(category => <option key={category.id} value={category.id}>{category.label}</option>)}
              </select>
            </label>
            {subjectCategory !== "custom" && <>
            <label className="search-box mb-3 flex w-full"><Search size={15}/><input aria-label="Search subjects" lang="en" dir="auto" spellCheck={false} placeholder="Search subjects" value={subjectSearch} onChange={e => setSubjectSearch(e.target.value)}/></label>
            <div className="flex flex-wrap gap-2">{filteredSubjects.map(subject => <button type="button" title={subject.en} key={subject.en} onClick={() => toggleSubjectSelection(subject.en)} className={`subject-pill ${(subjectsSelected.includes(subject.en) || customSubjects.includes(subject.en)) ? "chosen" : ""}`}>{(subjectsSelected.includes(subject.en) || customSubjects.includes(subject.en)) && <Check size={12}/>} {subjectNameForLanguage(subject, language)}</button>)}</div>
            {filteredSubjects.length === 0 && <p className="mt-2 text-xs text-slate-500">No subjects match that search.</p>}
            </>}
            {customSubjects.length > 0 && <div className="mt-3 flex flex-wrap gap-2" aria-label="Added custom subjects">{customSubjects.map(subject => <span key={subject} className="subject-pill chosen">{localizeEnteredSubject(subject, language)}<button type="button" className="ml-1 rounded-full p-0.5 hover:bg-white/70" aria-label={`Remove ${subject}`} onClick={() => setCustomSubjects(previous => previous.filter(item => item !== subject))}><X size={12}/></button></span>)}</div>}
            {selectedSubjectLabels.length > 0 && <p className="mt-3 text-[11px] font-medium text-[#397b68]">{selectedSubjectLabels.length} subject{selectedSubjectLabels.length === 1 ? "" : "s"} selected.</p>}
            {selectedSubjectEntries.length > 0 && <section className="subject-quantity-panel mt-3" aria-label="Selected Subjects & Copies">
              <div className="subject-quantity-heading"><div><b>Selected Subjects &amp; Copies</b><p>Set the number of stickers needed for each subject.</p></div><strong>{selectedSubjectEntries.reduce((total, item) => total + (subjectCopies[item.key] ?? 1), includeBlank && kind === "sticker" && selectedLabelMode === "full" ? copies : 0)} total</strong></div>
              {kind === "sticker" && selectedLabelMode === "full" && <div className="my-3 space-y-2">
                <label className="field-label block"><input type="checkbox" className="mr-2" checked={includeBlank}
                  onChange={e => { setIncludeBlank(e.target.checked); if (e.target.checked) setDetailsPreviewKey("__no_subject__"); }}/> Also print stickers without a subject</label>
                {includeBlank && <>
                  <SubjectQuantityRow subject="" copies={copies} onChange={setCopies} onRemove={() => setIncludeBlank(false)}/>
                  <label className="field-label block"><input type="checkbox" className="mr-2" checked={!!draftLayout.omitSchoolWithoutSubject}
                    onChange={e => setDraftLayout({ ...draftLayout, omitSchoolWithoutSubject: e.target.checked })}/> Hide school on these copies</label>
                </>}
              </div>}
              <div className="subject-quantity-list">{selectedSubjectEntries.map(item => <div key={item.key} className="space-y-1"><SubjectQuantityRow key={item.key} subject={item.label} copies={subjectCopies[item.key] ?? 1}
                onChange={quantity => setSubjectCopies(previous => ({ ...previous, [item.key]: quantity }))}
                onRemove={() => {
                  if (subjectsSelected.includes(item.key)) {
                    toggleSubjectSelection(item.key);
                  } else if (customSubjects.includes(item.key)) {
                    setCustomSubjects(previous => previous.filter(subject => subject !== item.key));
                    setSubjectCopies(previous => { const next = { ...previous }; delete next[item.key]; return next; });
                  } else {
                    setStudent(previous => ({ ...previous, customSubject: "" }));
                    setSubjectCopies(previous => { const next = { ...previous }; delete next[item.key]; return next; });
                  }
                }}/>
                {selectedLabelMode === "full" && mediumPicker(item.key)}
                {kind === "sticker" && <SubjectDesignPicker subject={item.label} selected={getDetailsSubjectStyle(item.key, item.label)} templates={detailStyles} assetUrls={assetUrls} mainPreview={mainTemplatePreview}
                  onChange={id => {
                    setDetailsPreviewKey(item.key);
                    setSubjectStyles(previous => new Map(previous).set(item.key, id));
                  }}/>}
              </div>)}</div>
            </section>}
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <SinhalaInsert><input ref={element => { studentInputRefs.current.customSubject = element; }} onFocus={() => beginStudentInput("customSubject")} onCompositionStart={() => composingStudentFields.current.add("customSubject")} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addCustomSubject(); } }} lang={textLanguage(student.customSubject, inputLanguage)} dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" className="text-input min-w-0 flex-1 py-2 text-xs" placeholder="Add any subject you need" value={student.customSubject} onChange={e => updateStudentInput("customSubject", e.target.value, e.target.selectionStart ?? e.target.value.length, composingStudentFields.current.has("customSubject"))} onCompositionEnd={e => finishStudentComposition("customSubject", e.currentTarget.value, e.currentTarget.selectionStart ?? e.currentTarget.value.length)}/></SinhalaInsert>
              <button type="button" className="secondary-button w-full shrink-0 justify-center sm:w-auto" onClick={addCustomSubject}><Plus size={14}/> Add subject</button>
            </div>
            <details className="mt-3"><summary className="cursor-pointer text-xs font-semibold">Add a subject list</summary>
              <SubjectListInput onAdd={addSubjectList}/>
            </details>
          </div>}
          <div className="mt-6 border-t border-[#f1ede8] pt-5"><div className="mb-3 flex items-center justify-between"><div><b className="text-sm">Pick a style</b><p className="mt-1 text-[11px] text-slate-500">You can change it later. Current selection is highlighted.</p></div><button className="text-xs font-semibold text-[#397b68]" onClick={() => changeSection("Templates")}>Browse all <ArrowRight size={13} className="ml-1 inline"/></button></div>
            {quickGroups.map(({ title, items }) => items.length > 0 && <section key={title} className="mt-3">
              {kind === "sticker" && <h3 className="mb-2 text-xs font-bold">{title} <span className="font-normal">({items.length})</span></h3>}
              <div className="quick-style-list" tabIndex={0} aria-label={title}>
                {items.map(t => <QuickTemplateCard key={t.id} template={t} assetUrls={assetUrls} selected={selectedTemplateId === t.id} choose={setSelectedTemplateId}/>)}
              </div>
            </section>)}
          </div>
          <button className="primary-button mt-5 w-full justify-center py-3.5" onClick={() => void generateDesign()}><WandSparkles size={16}/> Next: Edit sticker <ArrowRight size={15}/></button>
        </section>
        <aside className="student-preview space-y-4"><div className="soft-card p-5"><div className="mb-3 flex items-center gap-2"><span className="step-number">02</span><b>See the lovely details</b></div>{kind === "sticker" && selectedLabelMode !== "name" && detailsEntry && <div className="mb-3 space-y-2">
            <label className="field-label block">Preview subject
              <select className="text-input mt-1 w-full" value={detailsEntry.key} onChange={event => setDetailsPreviewKey(event.target.value)}>
                {hasBlankCopies && <option value="__no_subject__">No subject</option>}
                {selectedSubjectEntries.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
            </label>
            <details className="student-photos"><summary className="small-action cursor-pointer">Photos</summary>
            <SubjectPhotoPicker assetUrls={assetUrls} assetId={sharedSubjectPhoto} assets={assets.filter(asset => asset.type.startsWith("image/"))}
              onChange={id => setSharedSubjectPhoto(id ?? undefined)} onUpload={async files => {
                const [id] = await onUpload(files);
                if (id) setSharedSubjectPhoto(id);
              }}/>
            {!blankPreview && <SubjectPhotoPicker assetUrls={assetUrls} subject={detailsEntry.label} assetId={subjectPhotos.get(detailsEntry.key)} hasSharedPhoto={!!sharedSubjectPhoto}
              assets={assets.filter(asset => asset.type.startsWith("image/"))}
              onChange={id => setSubjectPhotos(previous => {
                const next = new Map(previous);
                if (id !== undefined) next.set(detailsEntry.key, id);
                else next.delete(detailsEntry.key);
                return next;
              })}
              onUpload={async files => {
                const [id] = await onUpload(files);
                if (id) setSubjectPhotos(previous => new Map(previous).set(detailsEntry.key, id));
              }}/>}
            </details>
          </div>}
          <BackgroundPhotoPicker assetId={draftBackgroundAssetId ?? undefined} assets={assets.filter(asset => asset.type.startsWith("image/"))} assetUrls={assetUrls}
            onChange={assetId => setDraftBackgroundAssetId(assetId)} onUpload={setCreationBackground}
            onRemoveBackground={cutoutCreationBackground} onClear={() => setDraftBackgroundAssetId(null)} cuttingPhoto={cuttingPhoto}/>
          <div className="preview-stage"><StickerPreview design={withSubjectPhoto(livePreview,
            kind === "sticker" && selectedLabelMode !== "name" && detailsEntry
              ? subjectPhotos.has(detailsEntry.key) ? subjectPhotos.get(detailsEntry.key) : sharedSubjectPhoto
              : undefined,
            detailsEntry && subjectPhotos.has(detailsEntry.key) ? draftPhotoLayouts.get(detailsEntry.key) : draftSharedPhotoLayout)}
            assetUrls={assetUrls} fitWithinStage={usingCustomSize}/></div><p className="mt-3 text-center text-[11px] text-slate-400">Preview updates as you enter details and change styles.</p></div><div className="tip-card"><span className="tip-bulb">♥</span><div><b>Type it just as they do</b><p>Sinhala Unicode keyboards work beautifully. We keep every character exactly as typed.</p></div></div></aside>
      </div>}
    </div>;
  }

  function Editor() {
    if (!design) return null;
    const standalone = hasOnlyCustomText(design.texts);
    const customDimensionUnit = design.customDimensionUnit;
    const premium = isPremiumDesign(design);
    const referenceCategory = premiumReferenceCategoryByBackground.get(design.backgroundAssetId ?? "")
      ?? premiumReferenceCategoryByBackground.get(premiumReferenceTemplates.find(template => template.id === (design.customStyleTemplateId ?? design.templateId))?.backgroundAssetId ?? "");
    const referenceBackgrounds = premiumReferenceBackgrounds.filter(item => item.category === referenceCategory);
    const activeCharacter = design.images.find(image => image.role === "reference-character");
    const editorSubjects = getPrintSubjects(design);
    const manageSubjects = design.kind === "sticker" && !design.fillableMode && !standalone
      && !design.independentSubjectText && !design.subjectPrintSetId && design.labelMode !== "name";
    const allowSubjectless = manageSubjects && design.labelMode !== "subject";
    const designSubject = design.texts.find(item => item.field === "subject")?.text ?? "";
    const defaultPreviewSubject = editorSubjects.includes(designSubject) ? designSubject : editorSubjects[0] ?? "";
    const activePreviewSubject = previewSubject === null && editorSubjects.includes("") ? ""
      : previewSubject && editorSubjects.includes(previewSubject) ? previewSubject : defaultPreviewSubject;
    const activeStyle = assignedStyles.get(activePreviewSubject);
    const editTemplateText = (field: TextElement): React.HTMLAttributes<HTMLSpanElement> | undefined => {
      const name = field.field;
      const move = (x: number, y: number) => {
        editRow(activePreviewSubject,cardRowKey(field),{x:Math.max(0,Math.min(100,x)),y:Math.max(0,Math.min(100,y))});
      };
      return {
        tabIndex: 0,
        "aria-label": "Move " + name + ": " + getDisplayText(field),
        role: "button",
        "aria-pressed": selectedRow === cardRowKey(field),
        onClick: () => selectPreviewRow(field),
        onFocus: () => setSelectedText(cardRowKey(field)),
        onPointerDown: event => {
          if (event.button !== 0 || !event.currentTarget.parentElement) return;
          setSelectedText(cardRowKey(field));
          const bounds = event.currentTarget.parentElement.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          undoGesture.current = false;
          templateTextDrag.current = {
            pointerId: event.pointerId, x: event.clientX, y: event.clientY, bounds, originX: field.x, originY: field.y
          };
        },
        onPointerMove: event => {
          const drag = templateTextDrag.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          move(
            drag.originX + (event.clientX - drag.x) * 100 / drag.bounds.width,
            drag.originY + (event.clientY - drag.y) * 100 / drag.bounds.height
          );
        },
        onLostPointerCapture: () => { templateTextDrag.current = null; },
        onKeyDown: event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            selectPreviewRow(field);
            return;
          }
          const shifts: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
          };
          const shift = shifts[event.key];
          if (!shift) return;
          event.preventDefault();
          move(field.x + shift[0], field.y + shift[1]);
        }
      };
    };
    const photoAssignment = design.printSubjectStyles?.find(item => item.subject === activePreviewSubject);
    const activePhotoId = photoAssignment?.photoAssetId;
    const resolvedPhoto = resolveSubjectPhoto(design, activePreviewSubject);
    const chosenPhotoAssetId = activePhotoId ?? design.sharedSubjectPhotoAssetId ?? resolvedPhoto.assetId;
    const editorPreviewDesign = activePreviewSubject || design.includeSubjectless || design.omitSchoolWithoutSubject || resolvedPhoto.assetId !== undefined
      ? withSubjectPhoto(createPrintSticker(design, activePreviewSubject), resolvedPhoto.assetId, resolvedPhoto.layout, resolvedPhoto.layers)
      : design;
    const subjectPreviewDesign = styledCards?.get(activePreviewSubject) ?? editorPreviewDesign;
    const visibleRows = visibleStickerTexts(subjectPreviewDesign);
    const activeRow = visibleRows.find(t => t.id === selectedText || cardRowKey(t) === selectedText)
      ?? visibleRows.find(t => t.field === "subject") ?? visibleRows[0];
    const selectedRow = activeRow ? cardRowKey(activeRow) : "";
    const selectPreviewRow = (row: TextElement) => {
      setSelectedText(cardRowKey(row));
      requestAnimationFrame(() => {
        const input = document.getElementById("selected-card-text") as HTMLInputElement | null;
        if (!input) return;
        const sidebar = input.closest("aside");
        if (sidebar) sidebar.scrollTop = 0;
        input.focus({ preventScroll: true });
        input.select();
      });
    };
    const pdfCardKey = `${design.id}:${activePreviewSubject}:${subjectPreviewDesign.templateId}`;
    const pdfSize = singlePdfSize?.cardKey === pdfCardKey ? singlePdfSize : subjectPreviewDesign;
    const photo = subjectPreviewDesign.images.find(image => image.id.startsWith("subject-photo:"));
    const editPhotoLayout = (layout: SubjectPhotoLayout) => {
      if (activePhotoId === undefined && !editPhotoThisCardOnly) {
        patchDesign({ sharedSubjectPhotoLayout: layout });
        return;
      }
      const styles = design.printSubjectStyles ?? [];
      const current = styles.find(item => item.subject === activePreviewSubject);
      const assetId = activePhotoId ?? design.sharedSubjectPhotoAssetId;
      if (!assetId) return;
      patchDesign({ printSubjectStyles: [...styles.filter(item => item.subject !== activePreviewSubject), {
        ...current, subject: activePreviewSubject, templateId: current?.templateId ?? "",
        photoAssetId: assetId, photoLayout: layout
      }] });
    };
    const updatePhotoForSubjects = (subjects: string[], assetId: string | null, layout?: SubjectPhotoLayout) => {
      const targets = [...new Set(subjects)].filter(subject => editorSubjects.includes(subject));
      if (!targets.length) return;
      editDesign(current => {
        const styles = current.printSubjectStyles ?? [];
        const remaining = styles.filter(item => !targets.includes(item.subject));
        const updates = targets.map(subject => {
          const previous = styles.find(item => item.subject === subject);
          return { ...previous, subject, templateId: previous?.templateId ?? "", photoAssetId: assetId, photoLayout: layout };
        });
        return { ...current, printSubjectStyles: [...remaining, ...updates] };
      });
    };
    const applyPhotoScope = (scope: "current" | "selected" | "all") => {
      const assetId = chosenPhotoAssetId;
      if (!assetId) {
        setError("Choose a PNG or photo first.");
        return;
      }
      if (scope === "all") {
        patchDesign({
          sharedSubjectPhotoAssetId: assetId,
          sharedSubjectPhotoLayout: photo ? { x: photo.x, y: photo.y, width: photo.width, shape: photo.shape } : undefined,
          printSubjectStyles: (design.printSubjectStyles ?? []).map(item => ({ ...item, photoAssetId: undefined, photoLayout: undefined }))
        });
        setSharedSubjectPhoto(assetId);
        setMessage("Photo applied to all stickers.");
        return;
      }
      const targets = scope === "current" ? [activePreviewSubject] : (photoApplySelection.length ? photoApplySelection : [activePreviewSubject]);
      if (!targets.length) {
        setError("Select at least one sticker first.");
        return;
      }
      updatePhotoForSubjects(targets, assetId, photo ? { x: photo.x, y: photo.y, width: photo.width, shape: photo.shape } : undefined);
      setMessage(scope === "current" ? "Photo applied to this sticker only." : `Photo applied to ${targets.length} selected stickers.`);
    };
    const removePhotoScope = (scope: "current" | "all") => {
      if (scope === "all") {
        patchDesign({
          sharedSubjectPhotoAssetId: undefined,
          sharedSubjectPhotoLayout: undefined,
          printSubjectStyles: (design.printSubjectStyles ?? []).map(item => ({ ...item, photoAssetId: undefined, photoLayout: undefined }))
        });
        setSharedSubjectPhoto(undefined);
        setMessage("Photo removed from all stickers.");
        return;
      }
      if (!activePreviewSubject && !design.includeSubjectless) return;
      setDesignSubjectPhoto(design.id, activePreviewSubject, null);
      setMessage("Photo removed from this sticker.");
    };
    const editPhoto = (image: DesignImage) => {
      if (image.id !== photo?.id) return {};
      return {
        onPointerDown: (event: ReactPointerEvent<HTMLImageElement>) => {
          if (event.button !== 0 || !event.currentTarget.parentElement) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          undoGesture.current = false;
          photoDrag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
            bounds: event.currentTarget.parentElement.getBoundingClientRect(),
            layout: { x: image.x, y: image.y, width: image.width, shape: image.shape } };
        },
        onPointerMove: (event: ReactPointerEvent<HTMLImageElement>) => {
          const drag = photoDrag.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          editPhotoLayout({
            ...drag.layout,
            x: Math.max(0, Math.min(100, drag.layout.x + (event.clientX - drag.x) * 100 / drag.bounds.width)),
            y: Math.max(0, Math.min(100, drag.layout.y + (event.clientY - drag.y) * 100 / drag.bounds.height))
          });
        },
        onLostPointerCapture: () => { photoDrag.current = null; }
      };
    };
    const selectSubjectPhotoLayer = (layerId: string) => {
      setSelectedPhotoLayerId(layerId);
    };
    const removeSubjectPhotoLayer = (layerId: string) => {
      patchDesign({ printSubjectStyles: (design.printSubjectStyles ?? []).map(item => item.subject === activePreviewSubject
        ? { ...item, photoLayers: (item.photoLayers ?? []).filter(layer => layer.id !== layerId) }
        : item) });
      if (selectedPhotoLayerId === layerId) setSelectedPhotoLayerId(null);
    };
    const selectedPhotoLayer = resolvedPhoto.layers.find(layer => layer.id === selectedPhotoLayerId) ?? resolvedPhoto.layers[0];
    const updateSubjectPhotoLayer = (patch: Partial<DesignImage>) => {
      if (!selectedPhotoLayer) return;
      patchDesign({ printSubjectStyles: (design.printSubjectStyles ?? []).map(item => {
        if (editPhotoThisCardOnly && item.subject !== activePreviewSubject) return item;
        return { ...item, photoLayers: (item.photoLayers ?? []).map(layer =>
          layer.id === selectedPhotoLayer.id || (!editPhotoThisCardOnly && layer.assetId === selectedPhotoLayer.assetId)
            ? { ...layer, ...patch } : layer) };
      }) });
    };
    const dragSubjectPhotoLayer = (image: DesignImage) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLImageElement>) => {
        if (event.button !== 0 || !event.currentTarget.parentElement) return;
        event.preventDefault();
        event.stopPropagation();
        setSelectedPhotoLayerId(image.id);
        event.currentTarget.setPointerCapture(event.pointerId);
        undoGesture.current = false;
        photoDrag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
          bounds: event.currentTarget.parentElement.getBoundingClientRect(),
          layout: { x: image.x, y: image.y, width: image.width, shape: image.shape } };
      },
      onPointerMove: (event: ReactPointerEvent<HTMLImageElement>) => {
        const drag = photoDrag.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        updateSubjectPhotoLayer({
          x: Math.max(0, Math.min(100, drag.layout.x + (event.clientX - drag.x) * 100 / drag.bounds.width)),
          y: Math.max(0, Math.min(100, drag.layout.y + (event.clientY - drag.y) * 100 / drag.bounds.height))
        });
      },
      onPointerUp: () => { photoDrag.current = null; },
      onLostPointerCapture: () => { photoDrag.current = null; }
    });
    const adjustments = stickerRowsFor(subjectPreviewDesign, activePreviewSubject);
    const generatedDetailFields = visibleRows.filter(row => row.id.startsWith("detail-")
      && !subjectPreviewDesign.texts.some(base => base.id === row.id));
    const editableFields = [
      ...(activeStyle && subjectPreviewDesign.labelMode === "subject"
        ? subjectPreviewDesign.texts.filter(t => t.field === "subject")
        : subjectPreviewDesign.texts),
      ...generatedDetailFields
    ];
    const baseText = editableFields.find(t => t.id === selectedText || cardRowKey(t) === selectedText)
      ?? editableFields.find(t => t.field === "name") ?? editableFields[0];
    const editorField = (base: TextElement) => visibleRows.find(item => item.id === base.id)
      ?? { ...base, ...adjustments?.[cardRowKey(base)] };
    const renderedText = baseText && editorField(baseText);
    const text = renderedText ?? baseText;
    const isTextBold = text ? resolvedFontWeight(text) >= 600 : false;
    const editRowStyle = (patch:Partial<CardRow>)=>{
      if (!text) return;
      const generatedDetail = text.id.startsWith("detail-")
        ? stickerExtraDetails(design).find(item => item.id === text.id)
        : undefined;
      if (generatedDetail) {
        const { text: nextValue, ...stylePatch } = patch;
        const detailPatch: Partial<StickerDesign> = {};
        if (nextValue !== undefined) {
          if (generatedDetail.source === "phone") detailPatch.phoneNumber = nextValue;
          else detailPatch.extraDetails = (design.extraDetails ?? []).map((item, index) =>
            index === generatedDetail.index ? { ...item, value: nextValue } : item);
        }
        if (Object.keys(stylePatch).length && design.kind === "sticker" && !design.fillableMode) {
          detailPatch.cardAdjustments = adjustStickerRows(
            design,
            stickerEditTargets(design, activePreviewSubject, editAll, styledCards),
            cardRowKey(text),
            stylePatch
          );
        }
        if (Object.keys(detailPatch).length) patchDesign(detailPatch);
        return;
      }
      if(design.kind==="sticker" && !design.fillableMode) editRow(activePreviewSubject,cardRowKey(text),patch);
      else updateText(text.id,patch);
    };
    const editorFieldLabel = (field: TextElement) => {
      if (field.id.startsWith("detail-")) return field.customLabel === "T.P. No." ? "Phone number" : field.customLabel || "Extra detail";
      if (field.field === "name") return "Student name";
      if (field.field === "school") return "School name";
      if (field.field === "grade") return "Grade / class";
      if (field.field === "subject") return "Subject";
      return field.customLabel || "Custom text";
    };

    const page = Math.max(0, Math.min(printPage, (sheetLayout?.pages ?? 1) - 1));
    const openPrint = () => { setPrintPage(page); changeSection("A4 print studio"); };
    const printButton = <button type="button" className="primary-button" disabled={hasInvalidCustomDimensionDraft()} onClick={openPrint}>
      <Printer size={16}/> A4 print studio
    </button>;
    const templatePicker = (activePreviewSubject || allowSubjectless) && design.kind === "sticker" && design.labelMode !== "name" && (
      <section className="preview-template-bar" id="card-template">
        <div className="preview-template-heading">
          <div><b>Sticker design</b><span>Choose a design and see the change instantly</span></div>
          <span className="preview-template-badge">Live preview</span>
        </div>
        <SubjectDesignPicker subject={activePreviewSubject || translateUiText("No subject", appLanguage)} selected={activeStyle?.id} allowMain={!design.independentSubjectText}
          templates={design.independentSubjectText ? subjectCardTemplates.filter(t=>t.labelMode===design.labelMode) : design.labelMode === "subject" ? subjectOnlyStyles : activePreviewSubject ? subjectStyleOptions : subjectStyleOptions.filter(t => t.labelMode !== "subject")}
          assetUrls={assetUrls} mainPreview={editorPreviewDesign}
          renderPreview={template => template.id === activeStyle?.id ? subjectPreviewDesign : createStyledPrintSticker(design, activePreviewSubject, template)}
          onChange={id => updateSubjectStyle(activePreviewSubject, id)}/>
      </section>
    );
    return <div className="space-y-5" onPointerDownCapture={event => {
      if (event.target instanceof HTMLInputElement && event.target.type === "range") undoGesture.current = false;
    }}>
      {singlePdfCard && createPortal(<div className="single-sticker-output">
        <style>{`@media print { @page singleSticker { size: ${singlePdfCard.widthMm}mm ${singlePdfCard.heightMm}mm; margin: 0; }
          html.single-sticker-pdf, html.single-sticker-pdf body { width: ${singlePdfCard.widthMm}mm; }
          .single-sticker-output .print-sheet { page: singleSticker; } }`}</style>
        <PrintSheet design={singlePdfCard} stickerSubjects={[]} assetUrls={assetUrls} pageIndex={0}
          selectedPage={0} mixed={[{ sticker: singlePdfCard, x: 0, y: 0 }]} styledCards={null} lastPage
          perPage={1} columns={1} margin={0} gapX={0} gapY={0} orientation="portrait" exactStickerSize/>
      </div>, document.body)}
      {generatedBatch.length > 1 && <section className="soft-card p-4"><div className="flex flex-wrap items-end justify-between gap-2"><div><b className="text-sm">All generated subject cards</b><p className="mt-1 text-xs text-slate-500">Preview and edit each card, or check its A4 layout.</p></div><span className="text-xs text-slate-500">{generatedBatch.length} cards</span></div><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{generatedBatch.map(item => <article className="rounded-xl border border-[#eee9e2] bg-white p-3" key={item.id}><button className="block w-full text-left" onClick={() => void openDesign(item)}><div className="design-card-preview min-h-24"><StickerPreview design={item} assetUrls={assetUrls}/></div><b className="mt-2 block truncate text-xs">{item.texts.find(text => text.field === "subject")?.text || item.name}</b></button><div className="mt-2 flex gap-2"><button className="small-action flex-1" onClick={() => void openDesign(item)}>Edit card</button><button className="small-action flex-1" onClick={() => { setDesign(item); setCopies(1); setPrintPage(0); changeSection("A4 print studio"); }}>Preview A4</button></div></article>)}</div></section>}
      <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="flex flex-wrap gap-2"><button className="back-link" onClick={() => changeSection("Home")}><ArrowLeft size={14}/> Back to studio</button>{!standalone && <button className="secondary-button !px-3 !py-2" onClick={() => {
        if (design.independentSubjectText) changeSection("Subject card designer");
        else void backToSubjectSelection();
      }}><ArrowLeft size={14}/> {design.independentSubjectText ? "Subject card designer" : "Back to details / add subjects"}</button>}</div><h1 className="page-title mt-2">Make it yours <span className="text-base font-medium text-slate-400">· {design.name}</span></h1><p className="mt-1 text-xs text-slate-500">Tap a line to edit it. Drag text and decorations right on the sticker.</p></div><div className="flex flex-wrap gap-2">{undoButton()}<button className="secondary-button !px-3" onClick={() => void saveTemplate(design.independentSubjectText ? subjectPreviewDesign : design)}><LayoutGrid size={15}/> Save as template</button><button className="primary-button !px-4" onClick={() => void persistDesign(design, true)}><Save size={15}/> Save design</button>{printButton}</div></div>
      <div className="sticker-editor-layout grid gap-5">
        <div className="soft-card sticker-preview-column p-4 md:p-7">
          <div className="mb-4 flex items-center justify-between"><span className="eyebrow">LIVE PREVIEW · {subjectPreviewDesign.widthMm} × {subjectPreviewDesign.heightMm} MM</span><span className="text-[11px] text-slate-400">{activeStyle ? "Drag text to move" : "Click text to select · drag to move"}</span></div>
          {manageSubjects && <section className="subject-quick-bar" aria-label="Subject controls">
            <div className="subject-quick-heading"><div><b>Stickers</b><span>Choose a sticker or add a new one</span></div><strong>{editorSubjects.length + (design.includeSubjectless ? 1 : 0)}</strong></div>
            <div className="subject-quick-actions">
              <details>
                <summary className="small-action"><Plus size={14}/> Add new subject</summary>
                <div className="subject-add-panel">
                  <label className="field-label">Choose a subject
                    <select className="text-input mt-1" value="" onChange={event => updateSheetSubjects([event.target.value])}>
                      <option disabled value="">Choose a subject</option>
                      {getSubjectCardCatalog(Object.values(subjectOptions).flat()).map(item => {
                        const label = usesEnglishMedium(item.en) ? item.en : subjectNameForLanguage(item, design.language);
                        return <option key={item.id} value={label} disabled={editorSubjects.includes(label)}>{label}</option>;
                      })}
                    </select>
                  </label>
                  {englishGradeInput(design)}
                  <SubjectListInput onAdd={updateSheetSubjects}/>
                </div>
              </details>
              {allowSubjectless && !design.includeSubjectless && <button type="button" className="small-action" onClick={addSubjectless}><Plus size={14}/> Sticker without subject</button>}
              <button type="button" className="small-action" onClick={() => changeSection("PNG assets")}><ImagePlus size={14}/> Browse PNG assets</button>
              {(editorSubjects.length > 1 || (allowSubjectless && activePreviewSubject)) && <button type="button" className="small-action" onClick={() => removeSheetSubject(activePreviewSubject)}><X size={14}/> Remove selected</button>}
            </div>
          </section>}
          {design.kind === "sticker" && <CardStrip design={design} cards={styledCards} assets={assetUrls} active={activePreviewSubject}
            choose={subject => {
              setPreviewSubject(subject || null);
              setSelectedText(subject ? "subject" : "name");
              const sidebar = document.querySelector(".editor-controls");
              if (sidebar) sidebar.scrollTop = 0;
            }} copies={sheetCopies}/>}
          {templatePicker}
          {activeStyle ? <div className="editor-stage">
            <div className="w-full max-w-[560px]" style={{ width: `min(100%, calc(var(--preview-height, 100vh) * ${subjectPreviewDesign.widthMm / subjectPreviewDesign.heightMm}))` }}>
              <StickerPreview key={activeStyle.id} design={subjectPreviewDesign} assetUrls={assetUrls} measureText onEditPhoto={editPhoto} onEditText={editTemplateText}/>
            </div>
          </div> : <>
          {design.templateId === "strcle-plain-black" && !design.texts.some(field => field.field === "custom" && field.visible && field.text.trim()) &&
            <button type="button" className="small-action mb-2" onClick={() => patchDesign({
              texts: compactPlainStickerText(design.texts)
            })}>Fill sticker with text</button>}
          <div className="editor-stage"><div className="sticker-canvas relative overflow-hidden" ref={canvasRef} onPointerMove={event => moveDrag(event, activePreviewSubject)} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }} style={{ width: `min(100%, 560px, calc(var(--preview-height, 100vh) * ${design.widthMm / design.heightMm}))`, aspectRatio: `${design.widthMm}/${design.heightMm}`, background: stickerFill(design.background, design.backgroundGradientEnd), border: `${design.borderWidth}px ${design.borderStyle} ${design.borderColor}`, borderRadius: stickerCornerRadius(design), boxShadow: "0 8px 25px #29344a1a", touchAction: "none", containerType: "inline-size" }}>
            {design.backgroundAssetId && assetUrls[design.backgroundAssetId] && <img src={assetUrls[design.backgroundAssetId]} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full" style={{ objectFit: design.stretchBackground || design.labelMode === "subject" ? "fill" : "cover" }}/>}
            {design.innerBorder && <div className="pointer-events-none absolute inset-[5px] rounded-[inherit]" style={{ border: `1px solid ${design.borderColor}88` }}/>}
            {design.outerCircle && <div className="pointer-events-none absolute rounded-full" style={{ inset: `-${outerCirclePadding(design) * 4}px`, border: `${design.outerCircleWidth ?? 1}px solid ${design.outerCircleColor ?? "#a8c98d"}` }}/>}
            {design.showCutline && <div className="pointer-events-none absolute -inset-1 rounded-[inherit]" style={{ border: "1px dashed #888"}}/>}
            <StickerDecoration variant={design.decoration} accent={editorPreviewDesign.texts.find(text => text.field === "name")?.color ?? design.borderColor} secondary={editorPreviewDesign.texts.find(text => text.field === "grade")?.color ?? design.borderColor}/>
            {editorPreviewDesign.images.map(image => { const asset = assets.find(a => a.id === image.assetId); const isLayer = resolvedPhoto.layers.some(layer => layer.id === image.id); return assetUrls[image.assetId] ? <img key={image.id} src={assetUrls[image.assetId]} alt={asset?.name ?? premiumReferenceCharacters.find(character => character.id === image.assetId)?.name ?? ""} draggable={false} onPointerDown={design.images.some(item => item.id === image.id) ? e => startDrag(e, image.id, "image", image.x, image.y) : undefined} {...(isLayer ? dragSubjectPhotoLayer(image) : editPhoto(image))} className="absolute z-10 object-contain" style={{ ...stickerImageStyle(image), ...(image.id === photo?.id || image.id === selectedPhotoLayerId ? { zIndex: 21, cursor: "move", touchAction: "none" } : {}) }}/> : null; })}
            <WritingPanel card={editorPreviewDesign} />
            {visibleStickerTexts(editorPreviewDesign).map(t => {
              const fit = getStickerTextFit(t, design);
              return <div key={t.id} lang={textLanguage(t.text)} onClick={() => selectPreviewRow(t)} onPointerDown={e => {
                setSelectedText(cardRowKey(t));
                startDrag(e, t.id, "text", t.x, t.y);
              }} className={`absolute z-20 flex cursor-move select-none break-words ${selectedRow === cardRowKey(t) ? "outline outline-1 outline-dashed outline-[#397b68]/70" : ""}`} style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.width}%`, height: `${t.height ?? 20}%`, transform: `translate(-50%,-50%) rotate(${t.rotation}deg)`, ...stickerTextPaint(t), fontFamily: textFontStack(t.fontFamily, t.sinhalaFontFamily), fontSize: `${fit.fontSize * 0.2646 / design.widthMm * 100}cqw`, fontWeight: resolvedFontWeight(t), textAlign: t.align, justifyContent: t.align === "left" ? "flex-start" : t.align === "right" ? "flex-end" : "center", alignItems: "center", whiteSpace: t.wrap === false ? "nowrap" : "pre-wrap", overflow: "hidden", overflowWrap: "anywhere", lineHeight: t.lineHeight, letterSpacing: `${t.letterSpacing * 0.2646 / design.widthMm * 100}cqw` }}>{getDisplayText(t)}</div>;
            })}
            {!design.texts.some(t => t.visible && (t.text || t.placeholder)) && <div className="absolute inset-0 grid place-items-center text-sm text-slate-400">Your text will appear here</div>}
          </div></div>
          </>}
        {(activePreviewSubject || allowSubjectless) && design.kind === "sticker" && design.labelMode !== "name" && <div className="preview-photo-strip"><SubjectPhotoPicker assetUrls={assetUrls} subject={activePreviewSubject || translateUiText("No subject", appLanguage)} assetId={activePhotoId ?? design.sharedSubjectPhotoAssetId} hasSharedPhoto={!!design.sharedSubjectPhotoAssetId} assets={assets.filter(asset => asset.type.startsWith("image/"))} onChange={id => setDesignSubjectPhoto(design.id, activePreviewSubject, id)} onAddLayer={addImage} onUpload={async files => { const [id] = await onUpload(files); if (id) setDesignSubjectPhoto(design.id, activePreviewSubject, id); }}/>{photo && <div className="preview-photo-controls"><div className="photo-control-row"><b>Selected photo</b><button type="button" className="small-action" onClick={() => setDesignSubjectPhoto(design.id, activePreviewSubject, null)}><Trash2 size={13}/> Remove</button><button type="button" className="small-action" disabled={cuttingPhoto} onClick={() => void removePhotoBackground(design.id, photo.assetId, activePhotoId === undefined ? undefined : activePreviewSubject)}><WandSparkles size={13}/> {cuttingPhoto ? "Removing…" : "Remove background"}</button></div><div className="photo-control-grid"><label>Size<input type="range" min="5" max="80" value={photo.width} onChange={e => editPhotoLayout({ x: photo.x, y: photo.y, width: Number(e.target.value), shape: photo.shape })}/></label><label>Horizontal<input type="range" min="0" max="100" value={photo.x} onChange={e => editPhotoLayout({ x: Number(e.target.value), y: photo.y, width: photo.width, shape: photo.shape })}/></label><label>Vertical<input type="range" min="0" max="100" value={photo.y} onChange={e => editPhotoLayout({ x: photo.x, y: Number(e.target.value), width: photo.width, shape: photo.shape })}/></label></div><div className="photo-control-row"><span>Apply to:</span><button type="button" className="small-action photo-scope-selected" onClick={() => applyPhotoScope("current")}>This sticker</button><button type="button" className="small-action" onClick={() => applyPhotoScope("selected")}>Selected ({photoApplySelection.length})</button><button type="button" className="small-action" onClick={() => applyPhotoScope("all")}>All stickers</button></div></div>}</div>}
        <div className="multi-photo-layers"><div className="multi-photo-layers-head"><b>Photo layers · ඡායාරූප</b><span>{design.images.length} added</span></div><div className="multi-photo-layer-list">{design.images.map((image, index) => { const asset = assets.find(item => item.id === image.assetId); return <div className="multi-photo-layer" key={image.id}><img src={assetUrls[image.assetId] ?? ""} alt=""/><span>{asset?.name ?? "Photo"}</span><button type="button" title="Duplicate photo" onClick={() => patchDesign({ images: [...design.images, { ...image, id: uid(), x: Math.min(90, image.x + 5), y: Math.min(90, image.y + 5) }] })}>＋</button><button type="button" title="Remove photo" onClick={() => patchDesign({ images: design.images.filter(item => item.id !== image.id) })}><Trash2 size={13}/></button></div>; })}</div></div>
        {photo && <div className="photo-layer-actions"><b>Selected photo layer · තෝරාගත් ඡායාරූපය</b><span>{assets.find(item => item.id === photo.assetId)?.name ?? "Photo"}</span><div><button type="button" className="small-action" onClick={() => patchDesign({ images: [...design.images, { id: uid(), assetId: photo.assetId, x: Math.min(90, photo.x + 8), y: Math.min(90, photo.y + 8), width: photo.width, rotation: photo.rotation, shape: photo.shape }] })}>＋ Add another</button><button type="button" className="small-action danger" onClick={() => setDesignSubjectPhoto(design.id, activePreviewSubject, null)}><Trash2 size={13}/> Remove this photo</button></div></div>}
        {resolvedPhoto.layers.length > 0 && <div className="multi-photo-layers"><div className="multi-photo-layers-head"><b>Photo layers · ඡායාරූප</b><span>{resolvedPhoto.layers.length} added</span></div><div className="multi-photo-layer-list">{resolvedPhoto.layers.map(layer => { const asset = assets.find(item => item.id === layer.assetId); return <div className="multi-photo-layer" key={layer.id}><img src={assetUrls[layer.assetId] ?? ""} alt=""/><span>{asset?.name ?? "Photo"}</span><button type="button" title="Remove photo" onClick={() => removeSubjectPhotoLayer(layer.id)}><Trash2 size={13}/></button></div>; })}</div></div>}
        {selectedPhotoLayer && <div className="preview-photo-controls photo-layer-editor"><b>Selected photo · තෝරාගත් photo</b><label className="flex cursor-pointer items-center gap-2 rounded-xl bg-teal-500/10 p-3 text-sm font-bold"><input type="checkbox" checked={!editPhotoThisCardOnly} onChange={event => setEditPhotoThisCardOnly(!event.target.checked)}/> Edit every card · හැම card එකම edit කරන්න</label>{!editPhotoThisCardOnly && <p className="text-xs">Photo size and position changes will apply to matching cards too.</p>}<div className="photo-scope-actions"><button type="button" className={`small-action ${selectedPhotoLayer.shape !== "circle" ? "photo-scope-selected" : ""}`} onClick={() => updateSubjectPhotoLayer({ shape: undefined })}>Full photo</button><button type="button" className={`small-action ${selectedPhotoLayer.shape === "circle" ? "photo-scope-selected" : ""}`} onClick={() => updateSubjectPhotoLayer({ shape: "circle" })}>Round photo</button></div><label>Size<input type="range" min="5" max="60" value={Math.min(60, selectedPhotoLayer.width)} onChange={event => updateSubjectPhotoLayer({ width: Number(event.target.value) })}/></label><label>Horizontal<input type="range" min="0" max="100" value={selectedPhotoLayer.x} onChange={event => updateSubjectPhotoLayer({ x: Number(event.target.value) })}/></label><label>Vertical<input type="range" min="0" max="100" value={selectedPhotoLayer.y} onChange={event => updateSubjectPhotoLayer({ y: Number(event.target.value) })}/></label><button type="button" className="small-action danger" onClick={() => removeSubjectPhotoLayer(selectedPhotoLayer.id)}><Trash2 size={13}/> Remove photo</button></div>}
        </div>
        <aside className="editor-controls space-y-3">
          <section className="editor-quick-guide">
            <div className="editor-quick-heading"><div><Sparkles size={18}/><div><b>Your sticker workspace</b><span>Quick preview and useful actions</span></div></div><strong>LIVE</strong></div>
            <div className="editor-quick-preview"><StickerPreview design={subjectPreviewDesign} assetUrls={assetUrls}/></div>
            <div className="editor-quick-stats"><div><small>Sticker size</small><b>{formatMillimeters(design.widthMm)} × {formatMillimeters(design.heightMm)} mm</b></div><div><small>Cards</small><b>{editorSubjects.length + (design.includeSubjectless ? 1 : 0)}</b></div><div><small>Photos</small><b>{design.images.length + resolvedPhoto.layers.length}</b></div></div>
            <div className="editor-quick-actions"><button type="button" onClick={openPrint}><Printer size={15}/> Preview A4</button><button type="button" onClick={() => void persistDesign(design, true)}><Save size={15}/> Save design</button></div>
            <p><CircleHelp size={14}/> Tip: click a text line on the preview to edit it, or use the controls below for exact changes.</p>
          </section>
          {(activePreviewSubject || allowSubjectless) && design.kind === "sticker" && design.labelMode !== "name" &&
            <nav className="card-tools soft-card flex flex-wrap gap-2 p-2">
              <button type="button" className="small-action" onClick={e => e.currentTarget.closest("aside")?.scrollTo({ top: 0 })}>Text</button>
              <button type="button" className="small-action" onClick={() => document.getElementById("sticker-sizes")?.scrollIntoView({ block: "start" })}>Size</button>
              <button type="button" className="small-action" onClick={() => document.getElementById("card-template")?.scrollIntoView({ block: "start" })}>Sticker template</button>
              <button type="button" className="small-action" onClick={() => document.getElementById("card-photos")?.scrollIntoView({ block: "start" })}>Photos</button>
            </nav>}
          {design.kind === "sticker" && !design.fillableMode && <CardControls key={activePreviewSubject} card={subjectPreviewDesign}
            all={editAll} setAll={value=>setSingleEditId(value?undefined:design.id)}
            updateRow={(key,patch)=>editRow(activePreviewSubject,key,patch)}
            subject={activePreviewSubject} selected={selectedRow} select={setSelectedText} change={cardAdjustments => patchDesign({ cardAdjustments })}/>}
          {design.kind === "sticker" && <div className="soft-card p-4">{stickerSizePanel(design)}</div>}
          <div className="soft-card p-4">
          {(activePreviewSubject || allowSubjectless) && design.kind === "sticker" && design.labelMode !== "name" && (
            <div className="mb-4 space-y-2 photo-settings-legacy">
              <h3 id="card-photos" className="pt-2 text-sm font-bold">Photos</h3>
              <SubjectPhotoPicker assetUrls={assetUrls} subject={activePreviewSubject || translateUiText("No subject", appLanguage)} assetId={activePhotoId ?? design.sharedSubjectPhotoAssetId} hasSharedPhoto={!!design.sharedSubjectPhotoAssetId}
                assets={assets.filter(asset => asset.type.startsWith("image/"))}
                onChange={id => setDesignSubjectPhoto(design.id, activePreviewSubject, id)}
                onUpload={async files => {
                  const [id] = await onUpload(files);
                  if (id) setDesignSubjectPhoto(design.id, activePreviewSubject, id);
                }}/>
              <div className="photo-scope-panel">
                <div className="photo-scope-heading"><div><b>Selected photo · තෝරාගත් ඡායාරූපය</b><span>{chosenPhotoAssetId ? (assets.find(asset => asset.id === chosenPhotoAssetId)?.name ?? "Selected photo") : "Choose a photo above first"}</span></div></div>
                <div className="photo-scope-actions">
                  <button type="button" className="small-action photo-scope-selected" disabled={!chosenPhotoAssetId || !activePreviewSubject} onClick={() => applyPhotoScope("current")}>This Sticker Only · මෙම ස්ටිකරයට පමණයි</button>
                  <button type="button" className="small-action" disabled={!chosenPhotoAssetId || editorSubjects.length === 0} onClick={() => applyPhotoScope("all")}>All Stickers · සියලුම ස්ටිකර්වලට</button>
                </div>
                {editorSubjects.length > 1 && <details className="photo-scope-select">
                  <summary>Choose specific stickers</summary>
                  <div className="photo-subject-checklist">{editorSubjects.map(subject => <label key={subject}><input type="checkbox" checked={photoApplySelection.includes(subject)} onChange={event => setPhotoApplySelection(previous => event.target.checked ? [...previous.filter(item => item !== subject), subject] : previous.filter(item => item !== subject))}/><span>{subject || "Sticker without subject"}</span></label>)}</div>
                  <button type="button" className="small-action" disabled={!chosenPhotoAssetId || photoApplySelection.length === 0} onClick={() => applyPhotoScope("selected")}>Selected Stickers · තෝරාගත් ස්ටිකර්වලට ({photoApplySelection.length})</button>
                </details>}
                <div className="photo-scope-remove"><button type="button" className="small-action danger" disabled={!chosenPhotoAssetId || !activePreviewSubject} onClick={() => removePhotoScope("current")}><Trash2 size={13}/> Remove from this sticker</button><button type="button" className="small-action danger" disabled={!chosenPhotoAssetId} onClick={() => removePhotoScope("all")}><Trash2 size={13}/> Remove from all</button></div>
              </div>
              {photo && <fieldset className="flex flex-wrap items-end gap-2">
                <legend className="field-label">{activePhotoId === undefined ? "Shared photo position and size" : "Subject photo position and size"}</legend>
                <div className="flex w-full flex-wrap gap-2">
                  {(["circle", "full"] as const).map(shape => <button type="button" key={shape}
                    className={`subject-pill ${photo.shape === shape ? "chosen" : ""}`} aria-pressed={photo.shape === shape}
                    onClick={() => editPhotoLayout({x:photo.x, y:photo.y, width:photo.width, shape})}>
                    {shape === "circle" ? "Round photo" : "Full photo"}
                  </button>)}
                  <button type="button" className="small-action" disabled={cuttingPhoto}
                    onClick={() => void removePhotoBackground(design.id, photo.assetId, activePhotoId === undefined ? undefined : activePreviewSubject)}>
                    <WandSparkles size={14}/>{cuttingPhoto ? "Removing background…" : "Remove background"}
                  </button>
                </div>
                {([{ key: "x", label: "Horizontal", min: 0 }, { key: "y", label: "Vertical", min: 0 }, { key: "width", label: "Size", min: 5 }] as const).map(({ key, label, min }) =>
                  <label className="field-label flex-1" key={key}>{label} (%)
                    <input className="text-input mt-1" type="range" min={min} max={100} value={photo[key]}
                      onChange={event => editPhotoLayout({ x: photo.x, y: photo.y, width: photo.width, shape: photo.shape, [key]: Number(event.target.value) })}/>
                  </label>)}
              </fieldset>}
              {editorSubjects.length > 1 && !design.independentSubjectText && <button className="small-action" type="button" onClick={() => {
                const style = design.printSubjectStyles?.find(item => item.subject === activePreviewSubject && item.templateId === activeStyle?.id);
                patchDesign({ printSubjectStyles: editorSubjects.map(subject => ({
                  ...design.printSubjectStyles?.find(item => item.subject === subject),
                  subject, templateId: activeStyle?.id ?? "", textStyles: style?.textStyles
                })) });
                setPrintPage(0);
              }}>Use this design for all subjects</button>}
            </div>
          )}

          <BackgroundPhotoPicker assetId={design.backgroundAssetId} assets={assets.filter(asset => asset.type.startsWith("image/"))} assetUrls={assetUrls}
            onChange={assetId => patchDesign({ backgroundAssetId: assetId, stretchBackground: Boolean(assetId) })}
            onUpload={async files => {
              const [assetId] = await onUpload(files);
              if (assetId) patchDesign({ backgroundAssetId: assetId, stretchBackground: true });
            }}
            onRemoveBackground={assetId => removePhotoBackground(design.id, assetId, undefined, "background")}
            onClear={() => patchDesign({ backgroundAssetId: undefined, stretchBackground: false })} cuttingPhoto={cuttingPhoto}/>

          {!activeStyle && <details><summary className="cursor-pointer text-sm font-semibold">Images and layers</summary>
          {getLabelPhotoFrame(design.backgroundAssetId) && (
            <label className="secondary-button mt-4 inline-flex cursor-pointer focus-within:ring-2 focus-within:ring-[#397b68]">
              <Upload size={15}/> {design.images.some(image => image.shape === "circle") ? "Replace student photo" : "Add student photo"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={event => {
                void uploadLabelPhoto(event.currentTarget.files);
                event.currentTarget.value = "";
              }}/>
            </label>
          )}
          {premium && <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="field-label">Character illustration
              <select className="text-input mt-2" value={activeCharacter?.assetId ?? ""} onChange={event => {
                const assetId = event.target.value;
                const remaining = design.images.filter(image => image.role !== "reference-character");
                patchDesign({ images: assetId ? [...remaining, {
                  id: activeCharacter?.id ?? uid(), assetId, x: activeCharacter?.x ?? 22, y: activeCharacter?.y ?? 49,
                  width: activeCharacter?.width ?? 28, rotation: activeCharacter?.rotation ?? 0, role: "reference-character"
                }] : remaining });
              }}>
                <option value="">No extra character</option>
                {premiumReferenceCharacters.map(character => <option key={character.id} value={character.id}>{character.name}</option>)}
              </select>
            </label>
            <label className="field-label">Reference background
              <select className="text-input mt-2" value={design.backgroundAssetId ?? ""} onChange={event => patchDesign({ backgroundAssetId: event.target.value || undefined })}>
                <option value="">Plain paper</option>
                {[...referenceBackgrounds, ...premiumReferenceAlternateBackgrounds].map(background => <option key={background.id} value={background.id}>{background.name}</option>)}
              </select>
            </label>
          </div>}
          {(design.images.some(image => !assetUrls[image.assetId]) || (design.backgroundAssetId && !assetUrls[design.backgroundAssetId])) && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">One or more illustrations are not in this browser’s asset library. Re-import those image files before printing this design.</div>}
          <div className="mt-5 grid grid-cols-2 gap-2">{assets.slice(0, 4).map(asset => <button key={asset.id} onClick={() => addImage(asset)} className="asset-shortcut">{assetUrls[asset.id] && <img src={assetUrls[asset.id]} alt="" className="h-9 w-9 object-contain"/>}<span>{asset.name}</span></button>)}<button className="asset-shortcut text-[#397b68]" onClick={() => changeSection("PNG assets")}><ImagePlus size={17}/> Browse illustrations <ArrowRight size={13}/></button></div>
          <details className="mt-4 rounded-xl border border-[#eee9e2] bg-white p-4"><summary className="cursor-pointer text-xs font-semibold">Design layers <ChevronDown size={14} className="ml-1 inline"/></summary><div className="mt-3 space-y-2">{design.texts.map(t => <div key={t.id} className="flex items-center justify-between text-xs"><button onClick={() => setSelectedText(t.id)} className={selectedText === t.id ? "font-bold text-[#db5e73]" : ""}>{t.field === "custom" ? t.customLabel || "Custom text" : t.field}: {t.text || "empty"}</button><span className="flex gap-2"><button title={t.visible ? "Hide field" : "Show field"} onClick={() => updateText(t.id, { visible: !t.visible })}>{t.visible ? "Shown" : "Hidden"}</button><button onClick={() => { const fields = [...design.texts]; const i = fields.findIndex(x => x.id === t.id); if (i > 0) { [fields[i - 1], fields[i]] = [fields[i], fields[i - 1]]; patchDesign({ texts: fields }); } }}>↑</button><button onClick={() => { const fields = [...design.texts]; const i = fields.findIndex(x => x.id === t.id); if (i < fields.length - 1) { [fields[i + 1], fields[i]] = [fields[i], fields[i + 1]]; patchDesign({ texts: fields }); } }}>↓</button></span></div>)}</div></details>

          </details>}
          </div>
          {design.kind === "sticker" && !design.fillableMode && <section className="soft-card p-4">
            <ExtraDetails details={design} change={patchDesign}/>
            {(blackAndWhiteLabelTemplateIds.has(design.customStyleTemplateId ?? design.templateId) || design.templateId === plainStickerTemplate.id) &&
              <FrameControls frame={{ borderWidth: design.borderWidth, borderStyle: design.borderStyle, innerBorder: design.innerBorder }} change={patchDesign}/>}
          </section>}
          {design.kind === "sticker" && !design.fillableMode && <WritingControls card={subjectPreviewDesign} onChange={patchDesign}/>}
          {!activeStyle && <div className="soft-card p-4"><div className="flex items-center justify-between gap-2"><div><b className="text-sm">{standalone ? "Text fields" : "Optional extra fields"}</b><p className="mt-1 text-[10px] text-slate-500">{standalone ? "Add a separate text box for each line." : "Add up to three details such as class, student ID, or school year."}</p></div><button type="button" className="small-action shrink-0" onClick={addCustomText}><Plus size={13}/> {standalone ? "Add text" : "Add field"}</button></div>{design.texts.filter(item => item.field === "custom").length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{design.texts.filter(item => item.field === "custom").map((item, index) => <button type="button" key={item.id} className={`field-tab ${selectedText === item.id ? "chosen" : ""}`} onClick={() => setSelectedText(item.id)}>{item.customLabel || (standalone ? `Text ${index + 1}` : "Custom field")}</button>)}</div>}</div>}
          <div className="soft-card overflow-hidden"><div className="panel-heading"><span className="panel-icon pink"><Palette size={16}/></span><div><b>Edit text</b><small>{activeStyle?.name ?? "Choose a field, then change only what you need"}</small></div></div>
            <div className="space-y-4 p-4">
              <div className="rounded-xl border border-[#e6ece9] bg-[#f8fbf9] p-3">
                <div className="mb-2 flex items-center justify-between gap-2"><b className="text-xs text-[#315c4f]">What do you want to edit?</b><span className="text-[10px] text-slate-400">Click a line on the preview too</span></div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {editableFields.map(editorField).map(t => <button type="button" key={t.id} aria-pressed={text?.id === t.id}
                    onClick={() => setSelectedText(activeStyle ? cardRowKey(t) : t.id)}
                    className={`min-h-9 rounded-lg border px-2 py-1.5 text-left text-[11px] transition ${text?.id === t.id ? "border-[#397b68] bg-[#e2f2e9] font-bold text-[#286653] shadow-sm" : "border-[#e5e8e6] bg-white text-slate-600 hover:border-[#9ac7b3]"}`}>
                    {editorFieldLabel(t)}{!t.visible && <span className="ml-1 text-[9px] text-slate-400">(hidden)</span>}
                  </button>)}
                </div>
                {text && <p className="mt-2 text-[10px] text-[#527565]">Editing: <b>{editorFieldLabel(text)}</b></p>}
              </div>
              {text && <><label className="field-label mt-2 block">Show on sticker<input type="checkbox" className="ml-2 align-middle accent-[#397b68]" checked={text.visible} onChange={e => editRowStyle({ visible: e.target.checked })}/></label>
                {!activeStyle && text.field === "custom" && <div><label className="field-label block">Field label<SinhalaInsert><input className="text-input mt-2" value={text.customLabel ?? ""} placeholder="e.g. Student ID" onChange={e => editRowStyle({ customLabel: e.target.value })}/></SinhalaInsert></label><button className="mt-2 text-[10px] font-semibold text-rose-600 hover:underline" onClick={() => removeCustomText(text.id)}>Remove this extra field</button></div>}
                <label className="field-label block">Text input mode<select className="text-input mt-2" value={typingMode} onChange={event => { setTypingMode(event.target.value as TextInputMode); beginStickerTextInput(text); }}><option value="English">English</option><option value="Tamil Keyboard">Tamil Keyboard</option><option value="Sinhala Keyboard">Sinhala Keyboard</option><option value="Singlish to Sinhala" disabled={transliterationStatus !== "ready"}>Singlish to Sinhala{transliterationStatus === "loading" ? " · loading" : transliterationStatus === "error" ? " · unavailable" : ""}</option></select></label>
                <p className="mt-2 text-[10px] leading-5 text-slate-500">{typingMode === "Singlish to Sinhala" ? "Type Singlish to convert as you type. Existing Sinhala text stays as entered." : typingMode === "Sinhala Keyboard" ? "Type Sinhala with your device's Sinhala keyboard or input method." : "Type English, or paste Sinhala text directly."}</p>
                <label className="field-label block">Displayed text<SinhalaInsert><textarea ref={stickerTextInputRef} lang={textLanguage(text.text, inputLanguage)} dir="auto" spellCheck={false} autoCapitalize="off" autoCorrect="off" className="text-input mt-2 min-h-16 resize-y" style={{ fontFamily: textFontStack(text.fontFamily, text.sinhalaFontFamily), fontWeight: resolvedFontWeight(text) }} value={text.text} onFocus={event => { beginStickerTextInput(text, event.currentTarget.value); rememberStickerTextSelection(text.id, event.currentTarget); }} onSelect={event => rememberStickerTextSelection(text.id, event.currentTarget)} onBlur={event => rememberStickerTextSelection(text.id, event.currentTarget)} onCompositionStart={() => composingStudentFields.current.add(`sticker:${text.id}`)} onCompositionEnd={event => { const key = `sticker:${text.id}`; composingStudentFields.current.delete(key); rememberStickerTextSelection(text.id, event.currentTarget); updateStickerTextInput(editRowStyle, text, event.currentTarget.value, event.currentTarget.selectionStart); }} onChange={event => { rememberStickerTextSelection(text.id, event.target); updateStickerTextInput(editRowStyle, text, event.target.value, event.target.selectionStart, composingStudentFields.current.has(`sticker:${text.id}`)); }}/></SinhalaInsert></label>
                <div className="sticker-font-controls space-y-3 rounded-xl border border-[#eee9e2] bg-[#fffdfa] p-3">
                  <button type="button" aria-pressed={isTextBold} className={`small-action min-h-9 ${isTextBold ? "border-[#397b68] bg-[#eaf5ee] text-[#276b57]" : ""}`} onClick={() => {
                    const fontWeight = isTextBold ? 400 : 700;
                    editRowStyle({ fontWeight, bold: fontWeight >= 600 });
                  }}><span aria-hidden="true" className="text-sm font-black">B</span>{translateUiText("Bold", appLanguage)}</button>
                  <label className="field-label block">English font<select className="text-input mt-2" value={text.fontFamily} onChange={e => editRowStyle({ fontFamily: e.target.value as EnglishFontFamily })}>{fontCategories.map(category => <optgroup key={category} label={category}>{englishFonts.filter(font => font.category === category).map(font => <option key={font.family} value={font.family}>{font.family}</option>)}</optgroup>)}</select></label>
                  <div className="rounded-lg bg-white p-2 text-sm" style={{ fontFamily: `"${text.fontFamily}", sans-serif` }}>{fontPreviewText.english}</div>
                  <label className="field-label block">Sinhala font<select className="text-input mt-2" value={text.sinhalaFontFamily ?? "Noto Sans Sinhala"} onChange={e => editRowStyle({ sinhalaFontFamily: e.target.value as SinhalaFontFamily })}>{fontCategories.map(category => <optgroup key={category} label={category}>{sinhalaFonts.filter(font => font.category === category).map(font => <option key={font.family} value={font.family}>{font.family}</option>)}</optgroup>)}</select></label>
                  <div lang="si" className="rounded-lg bg-white p-2 text-sm" style={{ fontFamily: `"${text.sinhalaFontFamily ?? "Noto Sans Sinhala"}", "Noto Sans Sinhala", sans-serif` }}>{fontPreviewText.sinhala}</div>
                  <p className="text-[10px] text-slate-400">Font changes affect this field only. Sinhala uses the selected Sinhala font with Noto Sans Sinhala as a glyph fallback.</p>
                </div>
                <StickerFontSize key={subjectPreviewDesign.templateId + cardRowKey(text) + activePreviewSubject} field={text} design={subjectPreviewDesign} onChange={patch => design.kind==="sticker"&&!design.fillableMode ? editRowStyle({fontSize:patch.fillTextBox?undefined:patch.fontSize}) : updateText(text.id,patch)}/>
                <div className="grid grid-cols-2 gap-3"><label className="field-label">Line spacing<input className="text-input mt-2" type="number" min="0.8" max="2" step="0.1" value={text.lineHeight} onChange={e => editRowStyle({ lineHeight: Math.max(0.8, Math.min(2, Number(e.target.value))) })}/></label><label className="field-label">Letter spacing px<input className="text-input mt-2" type="number" min="-2" max="8" step="0.5" value={text.letterSpacing} onChange={e => editRowStyle({ letterSpacing: Math.max(-2, Math.min(8, Number(e.target.value))) })}/></label></div>
                <label className="field-label block">Wrap long text<input type="checkbox" className="ml-2 align-middle accent-[#397b68]" checked={text.wrap !== false} onChange={e => editRowStyle({ wrap: e.target.checked })}/></label>
                <div><span className="field-label">Text colour</span><div className="mt-2 flex gap-2">{colors.map(c => <button key={c} title={c} onClick={() => editRowStyle({ color: c })} className={`color-dot ${text.color === c ? "selected" : ""}`} style={{ background: c }}/>)}</div><StickerFillControl label="Text fill" color={text.color} end={text.gradientEnd}
                  onChange={(color, gradientEnd) => editRowStyle({ color, gradientEnd })}/>
                  {subjectPreviewDesign.labelMode === "full" && text.field !== "custom" && <label className="field-label mt-2 block">Field caption<SinhalaInsert><input className="text-input mt-2" dir="auto" placeholder="No caption" value={text.prefix ?? ""} onChange={event => editRowStyle({ prefix: event.target.value })}/></SinhalaInsert></label>}
                  <button type="button" className="small-action mt-2" onClick={() => {
                    const color = {color:text.color, gradientEnd:text.gradientEnd};
                    if (design.kind !== "sticker" || design.fillableMode) {
                      patchDesign({texts:design.texts.map(field => ({...field,...color}))});
                      return;
                    }
                    const targets = stickerEditTargets(design, activePreviewSubject, editAll, styledCards);
                    const next = {...design};
                    for (const field of editableFields) {
                      next.cardAdjustments = adjustStickerRows(next,targets,cardRowKey(field),color);
                    }
                    patchDesign({cardAdjustments:next.cardAdjustments});
                  }}>Apply colour to all text</button></div>
                <details className="sticker-text-more-settings mt-3 rounded-xl border border-[#e7e5e1] bg-[#fcfbf9] p-3"><summary className="cursor-pointer text-xs font-semibold text-slate-700">More text settings <ChevronDown size={14} className="ml-1 inline"/></summary><div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="field-label">Text outline<input type="color" className="ml-2 align-middle" value={text.outlineColor ?? "#ffffff"} onChange={event => editRowStyle({ outlineColor: event.target.value })}/><input type="checkbox" className="ml-2" aria-label="Enable text outline" checked={!!text.outlineColor} onChange={event => editRowStyle({ outlineColor: event.target.checked ? "#ffffff" : undefined })}/></label>
                  <label className="field-label">Text shadow<input type="color" className="ml-2 align-middle" value={text.shadowColor ?? "#35465d"} onChange={event => editRowStyle({ shadowColor: event.target.value })}/><input type="checkbox" className="ml-2" aria-label="Enable text shadow" checked={!!text.shadowColor} onChange={event => editRowStyle({ shadowColor: event.target.checked ? "#35465d" : undefined })}/></label>
                </div>
                <div className="grid grid-cols-2 gap-3"><label className="field-label">Weight<select className="text-input mt-2" value={resolvedFontWeight(text)} onChange={e => { const fontWeight = Number(e.target.value) as 400 | 500 | 600 | 700; editRowStyle({ fontWeight, bold: fontWeight >= 600 }); }}><option value={400}>Normal</option><option value={500}>Medium weight</option><option value={600}>Semibold</option><option value={700}>Bold</option></select></label><label className="field-label">Alignment<select className="text-input mt-2" value={text.align} onChange={e => editRowStyle({ align: e.target.value as TextElement["align"] })}><option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option></select></label></div>
                <StickerTextBoxSize text={renderedText??text} onChange={editRowStyle}/>
                <div className="grid grid-cols-2 gap-3"><label className="field-label">Rotation °<input className="text-input mt-2" type="number" min="-45" max="45" value={text.rotation} onChange={e => editRowStyle({ rotation: Number(e.target.value) })}/></label><label className="field-label">Position X<input className="text-input mt-2" type="number" min="0" max="100" value={Math.round(text.x)} onChange={e => editRowStyle({ x: Number(e.target.value) })}/></label></div>
                <label className="field-label block">Position Y<input className="text-input mt-2" type="number" min="0" max="100" value={Math.round(text.y)} onChange={e => editRowStyle({ y: Number(e.target.value) })}/></label>
                </div></details>
              </>}
            </div>
          </div>
          {!activeStyle && <>
          <div className="soft-card overflow-hidden"><div className="panel-heading"><span className="panel-icon orange"><Palette size={16}/></span><div><b>Border & paper</b><small>Finishing touches all around</small></div></div><div className="space-y-4 p-4">
            <StickerFillControl label="Background" color={design.background} end={design.backgroundGradientEnd}
              onChange={(background, backgroundGradientEnd) => patchDesign({ background, backgroundGradientEnd })}/>
            {design.backgroundAssetId && <div className="flex items-center justify-between rounded-lg bg-[#f8f5f0] p-2 text-[10px]"><span>Background image: {assets.find(asset => asset.id === design.backgroundAssetId)?.name ?? [...premiumReferenceBackgrounds, ...premiumReferenceAlternateBackgrounds].find(asset => asset.id === design.backgroundAssetId)?.name ?? "missing asset"}</span><button className="font-semibold text-[#d45a70]" onClick={() => patchDesign({ backgroundAssetId: undefined })}>Remove</button></div>}
            <label className="field-label block">Border colour<input type="color" className="ml-3 h-8 w-12 align-middle" value={design.borderColor} onChange={e => patchDesign({ borderColor: e.target.value })}/></label>
            <div><label className="field-label">Border thickness · {design.borderWidth} mm</label><input className="mt-2 w-full accent-[#397b68]" type="range" min="0.4" max="4" step="0.2" value={design.borderWidth} onChange={e => patchDesign({ borderWidth: Number(e.target.value) })}/></div>
            <div className="grid grid-cols-2 gap-3"><label className="field-label">Line style<select className="text-input mt-2" value={design.borderStyle} onChange={e => patchDesign({ borderStyle: e.target.value as StickerDesign["borderStyle"] })}><option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option></select></label>{!isCircularSticker(design) && <label className="field-label">Corner style<select className="text-input mt-2" value={design.radius === 0 ? "square" : design.radius > 12 ? "round" : "soft"} onChange={e => patchDesign({ radius: e.target.value === "square" ? 0 : e.target.value === "round" ? 18 : 8 })}><option value="soft">Soft</option><option value="round">Rounded</option><option value="square">Square</option></select></label>}</div>
            {isCircularSticker(design) ? <p className="text-[10px] text-slate-500">Circle cut shape · {design.widthMm} mm diameter</p> : <label className="field-label block">Corner radius · {design.radius}px<input className="mt-2 w-full accent-[#397b68]" type="range" min="0" max="24" value={design.radius} onChange={e => patchDesign({ radius: Number(e.target.value) })}/></label>}
            {premium && !customDimensionUnit && design.labelMode !== "subject" && <button type="button" className="small-action" onClick={() => {
              const unit = "cm";
              setDesignWidthInput(formatMeasurement(design.widthMm, unit));
              setDesignHeightInput(formatMeasurement(design.heightMm, unit));
              patchDesign({ customDimensionUnit: unit });
            }}>Resize label</button>}
            {design.kind === "sticker" && !customDimensionUnit ? null
              : customDimensionUnit ? <>
              <div className="grid grid-cols-3 gap-2">
                <label className="field-label">Width ({customDimensionUnit})<input aria-label={`Sticker width in ${customDimensionUnit}`} className="text-input mt-2" type="text" inputMode="decimal" value={designWidthInput} onChange={e => updateCustomDesignDimension("width", Number(e.target.value), customDimensionUnit, e.target.value)}/></label>
                <label className="field-label">Height ({customDimensionUnit})<input aria-label={`Sticker height in ${customDimensionUnit}`} className="text-input mt-2" type="text" inputMode="decimal" value={designHeightInput} onChange={e => updateCustomDesignDimension("height", Number(e.target.value), customDimensionUnit, e.target.value)}/></label>
                <label className="field-label">Units<select aria-label="Measurement unit" className="text-input mt-2" value={customDimensionUnit} onChange={e => { const unit = e.target.value as MeasurementUnit; patchDesign({ customDimensionUnit: unit }); setDesignWidthInput(formatMeasurement(design.widthMm, unit)); setDesignHeightInput(formatMeasurement(design.heightMm, unit)); setError(""); }}><option value="in">Inches (in)</option><option value="cm">Centimeters (cm)</option></select></label>
              </div>
              <p className="text-[10px] text-slate-500">Print dimensions stay exact in millimeters: {design.widthMm.toFixed(2)} × {design.heightMm.toFixed(2)} mm.</p>
            </> : !premium && <>
              <label className="field-label block">Sticker size<select className="text-input mt-2" value={`${design.widthMm}x${design.heightMm}`} onChange={e => { const [w, h] = e.target.value.split("x").map(Number); patchDesign({ widthMm: w, heightMm: h }); }}><option value="70x35">Small · 70 × 35 mm</option><option value="90x45">Medium · 90 × 45 mm</option><option value="100x60">Large · 100 × 60 mm</option><option value={`${design.widthMm}x${design.heightMm}`}>Current · {design.widthMm} × {design.heightMm} mm</option></select></label>
              <div className="grid grid-cols-2 gap-3"><label className="field-label">Width mm<input className="text-input mt-2" type="number" min="20" max="200" value={design.widthMm} onChange={e => patchDesign({ widthMm: Math.max(20, Number(e.target.value)) })}/></label><label className="field-label">Height mm<input className="text-input mt-2" type="number" min="15" max="280" value={design.heightMm} onChange={e => patchDesign({ heightMm: Math.max(15, Number(e.target.value)) })}/></label></div>
            </>}
            {customDimensionUnit && (design.widthMm < 35 || design.heightMm < 20 || design.texts.filter(item => item.visible && item.text.trim()).length > 5) && <p className="rounded-lg bg-amber-50 p-2 text-[10px] font-medium text-amber-800">This size or field count may make text hard to read. Check the text fit warnings and consider increasing the sticker dimensions.</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs"><label><input type="checkbox" checked={design.innerBorder} onChange={e => patchDesign({ innerBorder: e.target.checked })}/> Inner border</label><label><input type="checkbox" checked={design.showCutline} onChange={e => patchDesign({ showCutline: e.target.checked })}/> Cutting outline</label><label><input type="checkbox" checked={!!design.outerCircle} onChange={e => patchDesign({ outerCircle: e.target.checked, outerCircleColor: design.outerCircleColor ?? "#a8c98d", outerCircleWidth: design.outerCircleWidth ?? 1, outerCircleGap: design.outerCircleGap ?? 30 })}/> Outer circle frame</label></div>
            {design.outerCircle && <div className="grid grid-cols-3 gap-3"><label className="field-label">Circle colour<input type="color" className="mt-2 h-9 w-full" value={design.outerCircleColor ?? "#a8c98d"} onChange={e => patchDesign({ outerCircleColor: e.target.value })}/></label><label className="field-label">Thickness (mm)<input className="text-input mt-2" type="number" min="0.2" max="5" step="0.1" value={design.outerCircleWidth ?? 1} onChange={e => patchDesign({ outerCircleWidth: Math.max(.2, Number(e.target.value) || 1) })}/></label><label className="field-label">Gap (mm)<input className="text-input mt-2" type="number" min="30" max="100" step="1" value={design.outerCircleGap ?? 30} onChange={e => patchDesign({ outerCircleGap: Math.max(30, Math.min(100, Number(e.target.value) || 30)) })}/></label></div>}
            <button className="w-full rounded-xl border border-[#eee5de] py-2 text-xs font-semibold hover:bg-[#fff8f2]" onClick={() => patchDesign({ background: "#ffffff", backgroundGradientEnd: undefined, borderColor: "#000000", borderWidth: 1.4, borderStyle: "solid", radius: 0, innerBorder: false, showCutline: false })}>Reset border</button>
          </div></div>
          {design.images.length > 0 && <div className="soft-card p-4"><b className="text-sm">Illustrations</b>{design.images.map(i => <div key={i.id} className="mt-3 flex flex-wrap items-center gap-2 text-xs"><select aria-label="Replace image" className="max-w-36 rounded-lg border border-[#eee9e2] p-1.5" value={i.assetId} onChange={e => updateImage(i.id, { assetId: e.target.value })}>{[...premiumReferenceCharacters, ...assets].map(asset => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select><input aria-label="Image size" type="range" min="5" max="50" value={i.width} onChange={e => updateImage(i.id, { width: Number(e.target.value) })}/><button title="Rotate image" onClick={() => updateImage(i.id, { rotation: i.rotation + 15 })}><RotateCcw size={14}/></button><button title="Duplicate image" onClick={() => patchDesign({ images: [...design.images, { ...i, id: uid(), role: undefined, x: Math.min(95, i.x + 5), y: Math.min(95, i.y + 5) }] })}><Copy size={14}/></button><button title="Move image forward" onClick={() => { const images = [...design.images]; const index = images.findIndex(image => image.id === i.id); if (index < images.length - 1) [images[index], images[index + 1]] = [images[index + 1], images[index]]; patchDesign({ images }); }}>↑</button><button title="Move image backward" onClick={() => { const images = [...design.images]; const index = images.findIndex(image => image.id === i.id); if (index > 0) [images[index], images[index - 1]] = [images[index - 1], images[index]]; patchDesign({ images }); }}>↓</button><button title="Remove image" onClick={() => patchDesign({ images: design.images.filter(img => img.id !== i.id) })}><Trash2 size={14}/></button></div>)}</div>}
          </>}
          {design.kind === "sticker" && <section className="soft-card space-y-3 p-4">
            <SubjectStickerSize label="Single sticker PDF size" design={pdfSize} onChange={size => setSinglePdfSize({
              cardKey: pdfCardKey, widthMm: size.widthMm ?? pdfSize.widthMm, heightMm: size.heightMm ?? pdfSize.heightMm
            })}/>
            <button type="button" data-paid-feature disabled={savingPdf} className="secondary-button w-full justify-center"
              onClick={() => void saveStickerPdf(resizeSticker(subjectPreviewDesign, { widthMm: pdfSize.widthMm, heightMm: pdfSize.heightMm }))}>
              <Download size={15}/> Save single sticker PDF
            </button>
          </section>}
          {(premium || design.independentSubjectText) && <button type="button" data-paid-feature className="secondary-button w-full justify-center mb-2" onClick={async () => {
            try {
              await downloadStickerPng(subjectPreviewDesign, assetUrls);
              setMessage("Sticker PNG saved.");
            } catch (error) {
              setError(error instanceof Error ? error.message : "Could not export the sticker PNG.");
            }
          }}><Download size={15}/> Export sticker PNG</button>}
        </aside>
      </div>
      <section className="soft-card no-print p-4 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-base font-bold">Preview A4 print sheet</h2>
            <p className="text-xs">{totalPrintStickers} stickers / {sheetLayout?.pages ?? 0} pages</p>
          </div>
          {sheetLayout && sheetLayout.pages > 1 && <div className="flex items-center gap-2">
            <button className="small-action" aria-label="Previous page" disabled={!page} onClick={() => setPrintPage(page - 1)}><ArrowLeft size={14}/></button>
            <span>{page + 1} / {sheetLayout.pages}</span>
            <button className="small-action" aria-label="Next page" disabled={page + 1 >= sheetLayout.pages} onClick={() => setPrintPage(page + 1)}><ArrowRight size={14}/></button>
          </div>}
          {printButton}
        </div>
        {sheetLayout ? <SheetViewport orientation={printOrientation} compact>
          <PrintSheet design={design} stickerSubjects={printStickerSubjects} assetUrls={assetUrls}
            pageIndex={page} selectedPage={page} mixed={sheetLayout.mixed?.[page]} styledCards={styledCards}
            lastPage={page + 1 === sheetLayout.pages} perPage={sheetLayout.perPage} columns={sheetLayout.columns}
            margin={margin} gapX={gapX} gapY={gapY} orientation={printOrientation}/>
        </SheetViewport> : <p role="alert">A sticker does not fit. Reduce the margins or sticker size.</p>}
      </section>
    </div>;
  }

  function AssetLibrary() {
    return <div><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="eyebrow">YOUR PERSONAL ART DRAWER</div><h1 className="page-title">PNG assets</h1><p className="mt-2 text-sm text-slate-500">Add your own artwork and use it on any sticker. Transparent PNGs stay transparent.</p></div><label className="primary-button cursor-pointer"><Upload size={15}/> Upload artwork<input type="file" accept="image/png,image/jpeg,image/webp" multiple className="hidden" onChange={e => void onUpload(e.target.files)}/></label></div>
      {!design && <div className="mb-4 flex items-center justify-between rounded-xl bg-[#fff3e6] p-3 text-xs text-[#8d6b4f]"><span>Open a design to place artwork on a sticker.</span><button className="font-semibold underline" onClick={() => changeSection("Create sticker")}>Create a sticker</button></div>}
      <div className="mb-4 flex flex-wrap gap-2"><button className={`filter-chip ${category === "All" ? "selected" : ""}`} onClick={() => setCategory("All")}>All art</button>{categories.map(c => <button key={c} className={`filter-chip ${category === c ? "selected" : ""}`} onClick={() => setCategory(c)}>{c}</button>)}<div className="search-box ml-auto"><Search size={15}/><input placeholder="Search art" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
      {visibleAssets.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{visibleAssets.map(asset => <div className="soft-card overflow-hidden" key={asset.id}><div className="asset-preview">{assetUrls[asset.id] && <img src={assetUrls[asset.id]} alt={asset.name} className="max-h-32 max-w-full object-contain"/>}</div><div className="p-3"><b className="block truncate text-xs">{asset.name}</b>{asset.bundled && <span className="mt-1 inline-block text-[10px] text-slate-400">Built-in artwork</span>}<select className="mt-2 w-full rounded-lg border border-[#eee9e2] bg-white p-2 text-[11px]" value={asset.category} onChange={e => void setAssetCategory(asset, e.target.value as AssetCategory)}>{categories.map(c => <option key={c}>{c}</option>)}</select><div className="mt-2 flex flex-wrap gap-2"><button className="small-action flex-1" disabled={!design} onClick={() => addImage(asset)}>Add to sticker</button><button className="small-action" disabled={!design} onClick={() => { if (design) { patchDesign({ backgroundAssetId: asset.id }); setMessage(`${asset.name} set as the sticker background.`); } }}>Set background</button><button className="small-action" disabled={cuttingPhoto} onClick={() => void removePhotoBackground(design?.id ?? "", asset.id)}><WandSparkles size={13}/> Remove background</button><button className="small-action" title={asset.bundled ? "Built-in artwork is kept in the studio" : "Delete asset"} disabled={asset.bundled} onClick={() => void removeAsset(asset)}><Trash2 size={13}/></button></div><div className="mt-2 flex flex-wrap gap-1">{["top-left","top-right","bottom-left","bottom-right","top-centre","bottom-centre","centre"].map(p => <button key={p} disabled={!design} className="placement-chip" onClick={() => addImage(asset,p)}>{p.replace("-", " ")}</button>)}</div></div></div>)}</div> : <div className="empty-large"><div className="empty-illustration"><ImagePlus size={28}/></div><h3>Your art drawer is waiting</h3><p>Upload PNG, JPG or WebP artwork up to 12 MB. Files stay on this device.</p><label className="secondary-button mt-3 inline-flex cursor-pointer"><Upload size={15}/> Choose images<input type="file" accept="image/png,image/jpeg,image/webp" multiple className="hidden" onChange={e => void onUpload(e.target.files)}/></label></div>}
      <p className="mt-5 text-xs text-slate-400">Upload and category editing are stored locally. Assigning assets to starter categories is done from each image card.</p>
    </div>;
  }

  function PrintStudio() {
    if (!design) return null;
    const subjectPrintSet = subjectPrintSets.find(set => set.id === design.subjectPrintSetId);
    const layout = sheetLayout ?? { pages: 0, perPage: 0, rows: 0, columns: 0, mixed: undefined };
    const standalone = hasOnlyCustomText(design.texts);
    const canMix = !subjectPrintSet && !design.fillableMode && !standalone && design.kind === "sticker" && design.labelMode !== "name";
    const currentPage = Math.max(0, Math.min(printPage, layout.pages - 1));
    const printPicker = (subject: string) => canMix && <SubjectDesignPicker
      subject={subject || translateUiText("No subject", appLanguage)} selected={assignedStyles.get(subject)?.id}
      allowMain={!design.independentSubjectText}
      templates={design.independentSubjectText ? subjectCardTemplates.filter(t=>t.labelMode===design.labelMode) : design.labelMode === "subject" ? subjectOnlyStyles
        : subject ? subjectStyleOptions : subjectStyleOptions.filter(t => t.labelMode !== "subject")}
      assetUrls={assetUrls} mainPreview={createPrintSticker(design, subject)}
      renderPreview={template => (template.id === assignedStyles.get(subject)?.id ? styledCards?.get(subject) : undefined)
        ?? createStyledPrintSticker(design, subject, template)}
      onChange={id => { setPreviewSubject(subject || null); updateSubjectStyle(subject, id); }}/>;

    const currentPageCount = layout.mixed?.[currentPage].length
      ?? Math.min(layout.perPage, totalPrintStickers - currentPage * layout.perPage);
    const selectedSubject = previewSubject === null ? "" : previewSubject || printSubjectQuantities[0]?.subject || "";
    const focusSubject = printSubjectQuantities.some(item => item.subject === selectedSubject)
      ? selectedSubject : printSubjectQuantities[0]?.subject ?? "";
    return <div className="space-y-5 print-studio">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <button className="back-link" onClick={() => changeSection(design.fillableMode ? "Blank & fillable stickers" : subjectPrintSet ? "Subject-only stickers" : "Create sticker")}>
            <ArrowLeft size={14}/> {design.fillableMode ? "Back to sticker details" : subjectPrintSet ? "Back to subject sets" : "Back to editor"}
          </button>
          <div className="eyebrow mt-3">PRINT AT ACTUAL SIZE</div>
          <h1 className="page-title">{subjectPrintSet?.name ?? "A4 print studio"}</h1>
          <p className="mt-1 text-sm text-slate-500">{subjectPrintSet ? "Set the size and copies before printing." : "Mix designs and copy counts on the same A4 sheet."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {undoButton()}
          <button className="secondary-button" data-paid-feature disabled={savingPdf || !sheetLayout || hasInvalidCustomDimensionDraft()} onClick={() => void print(true)}><Download size={16}/> Save full A4 PDF</button>
          <button className="primary-button" data-paid-feature disabled={savingPdf || !sheetLayout || hasInvalidCustomDimensionDraft()} onClick={() => void print()}><Printer size={16}/> Print A4 sheet</button>
        </div>
      </div>
      <div className="sheet-workspace preview-workspace grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="soft-card min-w-0 p-4 md:p-6">
          {!sheetLayout && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">A sticker does not fit with these dimensions. Change its design, margins, or paper orientation.</p>}
          {sheetLayout && <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button className="small-action" disabled={currentPage === 0} onClick={() => setPrintPage(currentPage - 1)}><ArrowLeft size={14}/></button>
              <span className="text-xs font-semibold">Page {currentPage + 1} of {layout.pages}</span>
              <button className="small-action" disabled={currentPage + 1 >= layout.pages} onClick={() => setPrintPage(currentPage + 1)}><ArrowRight size={14}/></button>
            </div>
            <span className="text-xs text-slate-500">{layout.mixed ? "Mixed sizes · actual dimensions" : `${layout.columns} across · ${layout.rows} rows · ${layout.perPage} per page`}</span>
          </div>}
          {design.kind === "sticker" && <CardStrip design={design} cards={styledCards} assets={assetUrls}
            active={focusSubject} copies={sheetCopies} choose={subject => {
              setPreviewSubject(subject || null);
              const controls = document.querySelector(".sheet-workspace aside");
              const row = Array.from(controls?.querySelectorAll<HTMLElement>("[data-print-subject]") ?? []).find(el => el.dataset.printSubject === subject);
              if (controls && row) controls.scrollTop += row.getBoundingClientRect().top - controls.getBoundingClientRect().top - 12;
              const index = printStickerSubjects.indexOf(subject);
              document.querySelector(".sheet-workspace .a4-preview")?.scrollTo(0, 0);
              let indexWithinPage = index;
              const page = layout.mixed
                ? layout.mixed.findIndex(group => (indexWithinPage -= group.length) < 0)
                : Math.floor(index / Math.max(1, layout.perPage));
              setPrintPage(Math.max(0, page));
            }}/>}
          <SheetViewport orientation={printOrientation}>
            {Array.from({ length: layout.pages }, (_, pageIndex) => <PrintSheet
              key={pageIndex}
              design={design}
              stickerSubjects={printStickerSubjects}
              assetUrls={assetUrls}
              pageIndex={pageIndex}
              selectedPage={currentPage}
              mixed={layout.mixed?.[pageIndex]}
              styledCards={styledCards}
              lastPage={pageIndex + 1 === layout.pages}
              perPage={layout.perPage}
              columns={layout.columns}
              margin={margin}
              gapX={gapX}
              gapY={gapY}
              orientation={printOrientation}
            />)}
          </SheetViewport>
        </div>
        <aside className="min-w-0 space-y-4">
          <div className="soft-card p-5">
            {canMix && <button className="small-action mb-3" onClick={() => changeSection("Create sticker")}>
              <Settings size={14}/> Edit selected sticker
            </button>}
            <h3 className="font-bold">Sheet setup</h3>
            <div className="my-4 grid grid-cols-3 gap-2">
              {([["Margins mm", margin, setMargin, 30], ["Column gap mm", gapX, setGapX, 20], ["Row gap mm", gapY, setGapY, 20]] as const)
                .map(([label, value, update, max]) => <label key={label} className="field-label flex min-w-0 flex-col justify-between gap-1">
                  {label}
                  <input type="number" className="text-input min-w-0 !px-2" min="0" step="0.5" max={max} value={value}
                    onFocus={e => e.target.select()} onChange={e => {
                      update(Math.min(max, Math.max(0, Number(e.target.value))));
                      setPrintPage(0);
                    }}/>
                </label>)}
            </div>
            <p className="mb-4 mt-1 text-xs text-slate-500">A4 paper · {printOrientation === "portrait" ? "210 × 297 mm · portrait" : "297 × 210 mm · landscape"}</p>
            <div className="mb-4 flex gap-2">
              <button className={`filter-chip ${printOrientation === "portrait" ? "selected" : ""}`} onClick={() => { setPrintOrientation("portrait"); setPrintPage(0); }}>Portrait</button>
              <button className={`filter-chip ${printOrientation === "landscape" ? "selected" : ""}`} onClick={() => { setPrintOrientation("landscape"); setPrintPage(0); }}>Landscape</button>
            </div>
            {design.kind === "sticker" && stickerSizePanel(design)}
            {design.fillableMode && !design.printSubjects?.length && <label className="field-label block">
              <input type="checkbox" className="mr-2 align-middle accent-[#397b68]" checked={autoFillA4} onChange={event => {
                setManualCopyDesignId(event.target.checked ? "" : design.id);
                if (!event.target.checked) setCopies(sheetCopies);
                setPrintPage(0);
              }}/> Fill one A4 sheet
            </label>}
            {design.labelMode === "name" || (!design.includeSubjectless && !printSubjectQuantities.some(item => item.subject.trim()))
              ? !autoFillA4 ? <section className="my-3 space-y-2"><SubjectQuantityRow subject="" copies={sheetCopies} onChange={n => updateCopies(String(n))}/>{printPicker("")}</section> : <label className="field-label block">Copies
              <input className="text-input mt-2" type="number" min="1" max="1000" value={sheetCopies} disabled={autoFillA4} onChange={e => updateCopies(e.target.value)}/>
              </label>
              : <section className="subject-quantity-panel" aria-label="Selected Subjects & Copies">
                <div className="subject-quantity-heading"><div><b>Selected Subjects &amp; Copies</b><p>Change each subject quantity independently.</p></div><strong>{totalPrintStickers} total</strong></div>
                <div className="subject-quantity-list">{printSubjectQuantities.map(item => (
                  <div key={item.subject} data-print-subject={item.subject} className={item.subject === focusSubject ? "space-y-1 rounded-xl ring-2 ring-emerald-500" : "space-y-1"}>
                    <SubjectQuantityRow subject={item.subject} copies={item.copies} onChange={quantity => updatePrintSubjectQuantity(item.subject, quantity)}
                      onRemove={printSubjectQuantities.length > 1 || (item.subject && canMix && !design.independentSubjectText && design.labelMode !== "subject") ? () => removeSheetSubject(item.subject) : undefined}/>
                    {printPicker(item.subject)}
                  </div>
                ))}</div>
              </section>}
            {design.includeSubjectless && design.labelMode === "full" && <label className="field-label mt-2 block">
              <input type="checkbox" className="mr-2" checked={!!design.omitSchoolWithoutSubject}
                onChange={e => patchDesign({ omitSchoolWithoutSubject: e.target.checked })}/> Hide school on these copies
            </label>}
            {canMix && !design.independentSubjectText && design.labelMode !== "subject" && !design.includeSubjectless &&
              <button className="small-action mt-3" onClick={addSubjectless}><Plus size={14}/> Add without subject</button>}
            {!subjectPrintSet && !design.fillableMode && !design.independentSubjectText && !standalone && design.labelMode !== "name" && design.kind === "sticker" && <details className="mt-3"><summary className="cursor-pointer text-xs font-semibold">Add more subjects</summary>
              {englishGradeInput(design)}
              <SubjectListInput onAdd={updateSheetSubjects}/>
            </details>}
            <p className="mt-1 text-[11px] text-slate-500">{printSubjectQuantities.length || 1} subject card style(s) · {totalPrintStickers} stickers total</p>

            <div className="sheet-summary mt-4 rounded-xl bg-[#eff7f2] p-4">
              <span className="eyebrow text-[#528b6b]">YOUR PRINT SUMMARY</span>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div><small className="block text-slate-500">Each sticker · actual size</small><b>{layout.mixed ? "By design" : <>{design.customDimensionUnit ? `${formatMeasurement(design.widthMm, design.customDimensionUnit)} × ${formatMeasurement(design.heightMm, design.customDimensionUnit)} ${design.customDimensionUnit} · ` : ""}{formatMillimeters(design.widthMm)} × {formatMillimeters(design.heightMm)} mm</>}</b></div>
                <div><small className="block text-slate-500">On this page</small><b>{currentPageCount} stickers</b></div>
                <div><small className="block text-slate-500">Page capacity</small><b>{layout.mixed ? "Varies by page" : `${layout.perPage} stickers`}</b></div>
                <div><small className="block text-slate-500">Total pages</small><b>{layout.pages}</b></div>
              </div>
            </div>
          </div>
          <div className="tip-card"><CircleHelp size={20} className="shrink-0 text-[#df9468]"/><div><b>Before you print</b><p>Choose A4 paper and set scaling to 100% or “Actual size”; turn off “Fit to page” and browser headers and footers. Print one test sheet and check a sticker with a ruler. Printer margins and driver settings can affect results.</p></div></div>
        </aside>
      </div>
    </div>;
  }

  function DesignList({ title, items, empty }: { title: string; items: StickerDesign[]; empty: string }) {
    return <div><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="eyebrow">MADE HERE, SAVED HERE</div><h1 className="page-title">{title}</h1><p className="mt-2 text-sm text-slate-500">Private to this browser · your latest 10 show in Recent designs.</p></div><button className="primary-button" onClick={() => void beginNew()}><Plus size={16}/> New sticker</button></div>
      {items.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <div className="soft-card p-3" key={item.id}><div className="design-card-preview" onClick={() => void openDesign(item)}><StickerPreview design={item} assetUrls={assetUrls}/></div><div className="flex items-center justify-between gap-2 px-1 pt-3"><button className="min-w-0 text-left" onClick={() => void openDesign(item)}><b className="block truncate text-sm">{item.name}</b><small className="text-slate-400">{formatMillimeters(item.widthMm)} × {formatMillimeters(item.heightMm)} mm · {new Date(item.updatedAt).toLocaleDateString()}</small></button><div className="flex gap-1"><button className="icon-action" title="Favourite" onClick={() => toggleFavourite(item)}><Heart size={15} fill={item.favourite ? "#397b68" : "none"} color={item.favourite ? "#397b68" : "currentColor"}/></button><button className="icon-action" title="Rename" onClick={() => void renameDesign(item)}>✎</button><button className="icon-action" title="Duplicate" onClick={() => void duplicateDesign(item)}><Copy size={14}/></button><button className="icon-action" title="Export JSON" data-paid-feature onClick={() => exportDesign(item)}><Download size={14}/></button><button className="icon-action danger" title="Delete" onClick={() => void deleteDesign(item)}><Trash2 size={14}/></button></div></div></div>)}</div> : <div className="empty-large"><div className="empty-illustration"><FolderHeart size={28}/></div><h3>Nothing here just yet</h3><p>{empty}</p><button className="primary-button mt-4" onClick={() => void beginNew()}><Sparkles size={15}/> Create a sticker</button></div>}
      <div className="mt-5 flex items-center gap-2 text-xs text-slate-500"><label className="secondary-button cursor-pointer !py-2"><Upload size={14}/> Import design JSON<input type="file" accept="application/json,.json" className="hidden" onChange={e => void importDesign(e.target.files?.[0])}/></label><span>Exported designs can be moved between browsers.</span></div>
    </div>;
  }

  function SettingsPanel() {
    const saveCurrentGroup = () => void saveSubjectGroup(subjectGroup, subjectOptions[subjectGroup] ?? []);
    return <div className="max-w-4xl">
      <div className="eyebrow">A FEW HOUSEKEEPING DETAILS</div><h1 className="page-title">Settings</h1><p className="mt-2 text-sm text-slate-500">Your designs, fonts and artwork live right here on this device.</p>
      <div className="mt-6 space-y-4">
        <div className="soft-card flex flex-wrap items-center justify-between gap-4 p-5"><div><h3 className="font-bold">Appearance</h3><p className="mt-1 text-xs text-slate-500">Choose a light or dark workspace theme. Your choice is saved for this bookshop on this device.</p></div><ThemeToggle/></div>
        <div className="soft-card p-5"><h3 className="font-bold">Text input mode</h3><p className="mt-1 text-xs text-slate-500">Choose how new text is entered. Sinhala Keyboard accepts operating-system keyboard/IME characters as typed. In Singlish to Sinhala mode, text converts live while you type. Use Tamil Keyboard to enter Tamil with your operating-system keyboard.</p><select className="text-input mt-4 max-w-xs" value={typingMode} onChange={e => setTypingMode(e.target.value as TextInputMode)}><option value="Tamil Keyboard">Tamil Keyboard</option><option value="Sinhala Keyboard">Sinhala Keyboard</option><option value="Singlish to Sinhala" disabled={transliterationStatus !== "ready"}>Singlish to Sinhala{transliterationStatus === "loading" ? " · loading" : transliterationStatus === "error" ? " · unavailable" : ""}</option><option value="English">English</option></select><p className="mt-2 text-xs text-slate-500">Sticker language <select className="ml-2 rounded-lg border border-[#eee9e2] bg-white px-2 py-1" value={language} onChange={e => changeLanguage(e.target.value as LanguageMode)}><option value="English">English</option><option value="Tamil">Tamil</option><option value="Sinhala">Sinhala</option><option value="Sinhala + English">Sinhala + English</option></select></p></div>
        <div className="soft-card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">Subject suggestions</h3><p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">Save new subjects to show them across all grades and label designers. These are suggestions, not a fixed curriculum; names can be entered in both languages.</p></div><button className="secondary-button !py-2" onClick={() => { setSubjectOptions(previous => ({ ...previous, [subjectGroup]: [{ en: "", si: "" }, ...previous[subjectGroup]] })); }}> <Plus size={14}/> Add subject</button></div>
          <div className="mt-4 flex flex-wrap gap-2">{["shared", "1-5", "6-11", "12-13"].map(group => <button key={group} className={`filter-chip ${subjectGroup === group ? "selected" : ""}`} onClick={() => setSubjectGroup(group)}>{group === "shared" ? (appLanguage === "si" ? "එක් කළ විෂයයන්" : appLanguage === "ta" ? "சேர்த்த பாடங்கள்" : "Added subjects") : `Grades ${group}`}</button>)}</div>
          <div className="mt-3 space-y-2">{(subjectOptions[subjectGroup] ?? []).map((option, index) => <div key={`${subjectGroup}-${index}`} className="grid sm:grid-cols-[1fr_1fr_1fr_auto] items-center gap-2"><input className="text-input" aria-label="English subject name" value={option.en} onChange={e => setSubjectOptions(previous => ({ ...previous, [subjectGroup]: previous[subjectGroup].map((item, i) => i === index ? { ...item, en: e.target.value } : item) }))}/><input className="text-input sinhala" aria-label="Sinhala subject name" value={option.si} placeholder="Sinhala name (optional)" onChange={e => setSubjectOptions(previous => ({ ...previous, [subjectGroup]: previous[subjectGroup].map((item, i) => i === index ? { ...item, si: e.target.value } : item) }))}/>{option.en.trim() && mediumPicker(option.en.trim())}<button className="icon-action danger" aria-label={`Remove ${option.en}`} onClick={() => void confirm("Remove subject", `Remove ${option.en || "this subject"} from this grade band?`).then(confirmed => { if (confirmed) void saveSubjectGroup(subjectGroup, subjectOptions[subjectGroup].filter((_, i) => i !== index)); })}><Trash2 size={14}/></button></div>)}</div>
          <button className="primary-button mt-4" onClick={saveCurrentGroup}><Save size={14}/> Save subject suggestions</button>
        </div>
        <div className="soft-card p-5"><h3 className="font-bold">Local storage</h3><p className="mt-1 text-xs leading-5 text-slate-500">Designs, templates, subject presets, and uploaded image blobs are saved in this browser’s IndexedDB. The latest 10 recent design references, subject display language, and text input mode are stored in localStorage. Clearing browser site data will remove them; export important designs as JSON for a backup.</p><div className="mt-3 flex gap-5 text-xs"><span><b>{designs.length}</b> designs</span><span><b>{templates.length}</b> templates</span><span><b>{assets.length}</b> illustrations</span></div></div>
        <div className="soft-card p-5"><h3 className="font-bold">Local fonts</h3><p className="mt-1 text-xs leading-5 text-slate-500">The bundled English and Sinhala Unicode fonts work offline. Use the font controls on each text field to choose the English and Sinhala fonts independently.</p></div>
      </div>
    </div>;
  }

  function EmptyPanel({ title, text, action }: { title: string; text: string; action: () => void }) {
    return <div className="empty-large"><div className="empty-illustration"><Printer size={28}/></div><h3>{title}</h3><p>{text}</p><button className="primary-button mt-4" onClick={action}><ArrowLeft size={14}/> Go back</button></div>;
  }

  return <LocalizedUi><div className="studio-shell">
    <aside className={`sidebar no-print ${isMobileNavOpen ? "mobile-open" : ""}`}><div className="brand"><div className="brand-mark"><img src="/bookshop-icon.svg" alt=""/></div><div><b>PaperBloom</b><small>CREATIVE STUDIO</small></div><button className="mobile-close" aria-label="Close navigation" data-trial-allow onClick={() => setMobileNavOpen(false)}><X size={18}/></button></div>
      <nav className="sidebar-nav" aria-label="Main navigation">{navGroups.map(group => <div className="nav-group" key={group.label}><div className="sidebar-label">{group.label}</div>{group.items.map(({ title, icon: Icon }) => {
        const papersRequireFullAccess = title === "Past Paper Finder" || title === "Grade 6–9 Papers";
        return <button key={title} {...(papersRequireFullAccess && isTrial ? { "data-paid-feature": true, title: "Full access required" } : { "data-trial-allow": true })} className={`nav-item ${section === title ? "active" : ""}`} aria-current={section === title ? "page" : undefined} onClick={() => navigate(title)}><Icon size={17} strokeWidth={1.8}/><span>{title}</span>{title === "Recent designs" && sortedRecent.length > 0 && <small>{sortedRecent.length}</small>}</button>;
      })}</div>)}</nav>
      <div className="sidebar-bottom"><div className="offline-badge"><span/> Works offline on this device</div></div>
    </aside>
    {isMobileNavOpen && <button aria-label="Close menu" data-trial-allow className="mobile-overlay" onClick={() => setMobileNavOpen(false)}/>}
    {(section === "Create sticker" || section === "Subject card designer" || section === "Photo labels" || section === "A4 print studio") && <SinhalaKeys key={section + creationDesignId}/>}
    <main className="main-column"><header className="topbar no-print"><div className="flex min-w-0 items-center gap-3"><button className="secondary-button !px-3 !py-2" aria-label="Back to previous section" disabled={section === "Home" && sectionHistory.length === 0} onClick={goBack}><ArrowLeft size={14}/>Back</button><button className="menu-button" data-trial-allow aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu size={19}/></button><div className="breadcrumb truncate">Your bookshop <span>/</span> <b>{section}</b></div></div><div className="flex items-center gap-3"><ThemeToggle/><LanguageToggle/><button className="top-new" aria-label="New design" data-trial-allow onClick={() => void beginNew()}><Plus size={17}/><span>New design</span></button></div></header>
      <div className="main-content" data-trial-allow={isTrial && (section === "Create sticker" || section === "Subject card designer" || section === "Blank & fillable stickers") ? "" : undefined}>{isTrial && section === "Create sticker" && <p className="mb-4 rounded-xl border border-[#e5dced] bg-[#fbf9ff] px-4 py-3 text-xs leading-5 text-[#66558b]">Free trial: choose templates, create and edit stickers, and preview their A4 sheets. Printing and PDF export require the activated Windows app.</p>}{content()}<DesktopUpdateManager showSettings={section === "Settings"} showPrompt={false}/></div>
      {addLayerPrompt && <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/55 p-4" role="dialog" aria-modal="true" aria-labelledby="add-layer-title">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#10283b] text-white shadow-2xl">
          <div className="border-b border-white/10 px-5 py-4"><p className="text-xs font-semibold uppercase tracking-[.18em] text-teal-200">Photo layer</p><h2 id="add-layer-title" className="mt-1 text-lg font-bold">Add this photo where?</h2><p className="mt-1 text-sm text-slate-300">Choose whether to add <b className="text-white">{addLayerPrompt.asset.name}</b> to one card or every card.</p></div>
          <div className="grid gap-2 p-5"><button type="button" className="rounded-xl bg-teal-400 px-4 py-3 text-left font-bold text-[#082b32] transition hover:bg-teal-300" onClick={() => { const prompt = addLayerPrompt; setAddLayerPrompt(undefined); applyImageLayerToSubjects(prompt.asset, prompt.subject, true); }}>Add to all {getPrintSubjects(design!).length} cards<span className="mt-0.5 block text-xs font-normal opacity-80">Add a separate editable layer to every sticker</span></button><button type="button" className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left font-bold transition hover:bg-white/15" onClick={() => { const prompt = addLayerPrompt; setAddLayerPrompt(undefined); applyImageLayerToSubjects(prompt.asset, prompt.subject, false); }}>This card only<span className="mt-0.5 block text-xs font-normal text-slate-300">Keep the photo on the selected sticker</span></button><button type="button" className="mt-1 px-4 py-2 text-sm text-slate-300 transition hover:text-white" onClick={() => setAddLayerPrompt(undefined)}>Cancel</button></div>
        </div>
      </div>}
      <div className="app-toast-stack no-print">
        {error && <AppToast key={`error-${error}`} variant="error" message={error} onClose={() => setError("")}/>}
        {message && <AppToast key={`success-${message}`} variant="success" message={message} onClose={() => setMessage("")}/>}
      </div>
    </main>
  </div>{dialogHost}</LocalizedUi>;
}

// Keep text above the opaque inset drawn by StickerDecoration at z-index 1.
const stickerTextLayer = 2;

function PrintSheet({
  design, stickerSubjects, assetUrls, pageIndex, selectedPage, mixed, styledCards, lastPage, perPage, columns, margin, gapX, gapY, orientation, exactStickerSize = false
}: {
  design: StickerDesign;
  stickerSubjects: string[];
  assetUrls: Record<string, string>;
  pageIndex: number;
  selectedPage: number;
  mixed?: { sticker: StickerDesign; x: number; y: number }[];
  styledCards: ReadonlyMap<string, StickerDesign> | null;
  lastPage: boolean;
  perPage: number;
  columns: number;
  margin: number;
  gapX: number;
  gapY: number;
  orientation: "portrait" | "landscape";
  exactStickerSize?: boolean;
}) {
  const count = mixed?.length ?? Math.min(perPage, stickerSubjects.length - pageIndex * perPage);
  const pageColumns = Math.min(columns, count);
  const pageRows = Math.ceil(count / pageColumns);
  const pageWidth = exactStickerSize ? design.widthMm : orientation === "portrait" ? 210 : 297;
  const pageHeight = exactStickerSize ? design.heightMm : orientation === "portrait" ? 297 : 210;
  const circleGap = outerCirclePadding(design);
  const cellWidth = design.widthMm + circleGap * 2;
  const cellHeight = design.heightMm + circleGap * 2;
  return <div className={`print-sheet print-grid ${orientation === "landscape" ? "paper-landscape" : ""} ${pageIndex === selectedPage ? "print-current" : "print-hidden"} ${lastPage ? "print-last" : ""}`} style={{ "--page-margin": `${margin}mm`, width: `${pageWidth}mm`, height: `${pageHeight}mm`, gridTemplateColumns: mixed ? undefined : `repeat(${pageColumns}, ${cellWidth}mm)`, gridTemplateRows: mixed ? undefined : `repeat(${pageRows}, ${cellHeight}mm)`, columnGap: `${gapX}mm`, rowGap: `${gapY}mm`, padding: `${margin}mm`, justifyContent: "start", alignContent: "start" } as React.CSSProperties}>
    {Array.from({ length: count }, (_, index) => {
      const placement = mixed?.[index];
      const subject = stickerSubjects[pageIndex * perPage + index] ?? "";
      const card = placement?.sticker ?? styledCards?.get(subject) ?? createPrintSticker(design, subject);
      return <div className="print-sticker" key={index} style={{ width: `${card.widthMm}mm`, height: `${card.heightMm}mm`, margin: placement ? undefined : `${circleGap}mm`, border: `${card.borderWidth}mm ${card.borderStyle} ${card.borderColor}`, outline: card.showCutline ? "0.25mm dashed #888" : "none", outlineOffset: card.showCutline ? "0.6mm" : "0", borderRadius: printCornerRadius(card), background: stickerFill(card.background, card.backgroundGradientEnd), position: placement ? "absolute" : "relative", left: placement ? `${placement.x + circleGap}mm` : undefined, top: placement ? `${placement.y + circleGap}mm` : undefined, boxSizing: "border-box" }}>
      {card.outerCircle && <span style={{ position: "absolute", inset: `-${outerCirclePadding(card)}mm`, border: `${card.outerCircleWidth ?? 1}mm solid ${card.outerCircleColor ?? "#a8c98d"}`, borderRadius: "50%", pointerEvents: "none", zIndex: 0 }}/>}
      {card.backgroundAssetId && assetUrls[card.backgroundAssetId] && <img src={assetUrls[card.backgroundAssetId]} alt="" style={{ position: "absolute", borderRadius: "inherit", inset: 0, width: "100%", height: "100%", objectFit: card.stretchBackground || card.labelMode === "subject" ? "fill" : "cover", pointerEvents: "none" }}/>}
      {card.innerBorder && <span style={{ position: "absolute", inset: "1.2mm", border: `0.25mm solid ${card.borderColor}88`, borderRadius: printCornerRadius(card), pointerEvents: "none" }}/>}
      <StickerDecoration variant={card.decoration} accent={card.texts.find(text => text.field === "name")?.color ?? card.borderColor} secondary={card.texts.find(text => text.field === "grade")?.color ?? card.borderColor}/>
      {card.images.map(image => assetUrls[image.assetId] &&
        <img key={image.id} src={assetUrls[image.assetId]} alt="" style={stickerImageStyle(image)}/>
      )}
      <WritingPanel card={card} />
      {visibleStickerTexts(card).map(text => {
        const fit = getStickerTextFit(text, card);
        return <span key={text.id} lang={textLanguage(text.text)} style={{ zIndex: stickerTextLayer, position: "absolute", left: `${text.x}%`, top: `${text.y}%`, width: `${text.width}%`, height: `${text.height ?? 20}%`, display: "flex", alignItems: "center", justifyContent: text.align === "left" ? "flex-start" : text.align === "right" ? "flex-end" : "center", transform: `translate(-50%,-50%) rotate(${text.rotation}deg)`, ...stickerTextPaint(text), fontFamily: textFontStack(text.fontFamily, text.sinhalaFontFamily), fontSize: `${fit.fontSize * 0.2646}mm`, fontWeight: resolvedFontWeight(text), textAlign: text.align, whiteSpace: text.wrap === false ? "nowrap" : "pre-wrap", overflow: "hidden", overflowWrap: "anywhere", lineHeight: text.lineHeight, letterSpacing: `${text.letterSpacing * 0.2646}mm` }}>{getDisplayText(text)}</span>;
      })}
    </div>;
    })}
  </div>;
}

function previewForTemplate(template: StickerTemplate, tamil = false, subjectOverride?: string): StickerDesign {
  if (tamil) {
    const subject = premiumDefaultSubject(template.id, true);
    const preview = createDesign(template.name, {
      name: "அமயா பெரேரா",
      grade: "தரம் 4",
      subject: subjectOverride ?? (subject ? localizeEnteredSubject(subject, "Tamil") : "கணிதம்"),
      school: "மாதிரி ஆரம்பப் பாடசாலை"
    }, template, "Tamil");
    if (!template.userCreated) preview.texts = tamilFieldLabels(preview.texts);
    return preview;
  }
  if (blackAndWhiteLabelTemplateIds.has(template.id)) {
    const subject = template.id === "bw-academic-double-frame" ? "ICT"
      : template.id === "bw-rounded-student" ? "" : "ගණිතය";
    return createDesign(template.name, {
      name: "අමායා පෙරේරා",
      grade: "4 ශ්‍රේණිය - බී",
      subject: subjectOverride ?? subject,
      school: "ආදර්ශ ප්‍රාථමික විද්‍යාලය"
    }, template, "Sinhala");
  }
  return createDesign("Your name", {
    name: "Amaya Perera", grade: "Grade 4", subject: subjectOverride ?? (premiumDefaultSubject(template.id, false) || (template.labelMode === "subject" ? "Subject" : "Art & crafts")),
    school: "Willow Primary School"
  }, template, "English");
}

function StickerPreview({ design, assetUrls, fitWithinStage = false, fitSquare = false, measureText = false, eagerImages = false, onEditPhoto, onEditText }: {
  design: StickerDesign; assetUrls: Record<string, string>; fitWithinStage?: boolean; fitSquare?: boolean; measureText?: boolean; eagerImages?: boolean;
  onEditPhoto?: (image: DesignImage) => React.HTMLAttributes<HTMLImageElement>;
  onEditText?: (text: TextElement) => React.HTMLAttributes<HTMLSpanElement> | undefined;
}) {
  const previewScale = Math.min(220 / design.widthMm, 180 / design.heightMm);
  const stageSize = fitWithinStage ? { width: `${design.widthMm * previewScale}px`, height: `${design.heightMm * previewScale}px`, flex: "none" } : {};
  const style: CSSProperties & { "--preview-ratio": number } = {
    ...stageSize,
    ...(fitSquare ? { width: `${94 * Math.min(1, design.widthMm / design.heightMm)}%` } : {}),
    "--preview-ratio": design.widthMm / design.heightMm,
    aspectRatio: `${design.widthMm}/${design.heightMm}`,
    background: stickerFill(design.background, design.backgroundGradientEnd),
    border: design.borderWidth > 0 ? `${Math.max(1, design.borderWidth)}px ${design.borderStyle} ${design.borderColor}` : "none",
    borderRadius: stickerCornerRadius(design),
    containerType: "inline-size"
  };
  return <div className="preview-sticker" style={style}>
    {design.innerBorder && blackAndWhiteLabelTemplateIds.has(design.templateId) && <div className="pointer-events-none absolute inset-[3px] rounded-[inherit]" style={{ border: `1px solid ${design.borderColor}` }}/>}
    {design.backgroundAssetId && assetUrls[design.backgroundAssetId] && <img src={assetUrls[design.backgroundAssetId]} alt="" loading={eagerImages ? "eager" : "lazy"} className="absolute inset-0 h-full w-full" style={{ zIndex: 0, objectFit: design.stretchBackground || design.labelMode === "subject" ? "fill" : "cover" }}/>}
    <StickerDecoration variant={design.decoration} accent={design.texts.find(text => text.field === "name")?.color ?? design.borderColor} secondary={design.texts.find(text => text.field === "grade")?.color ?? design.borderColor}/>
    {design.images.map(img => assetUrls[img.assetId] && <img key={img.id} src={assetUrls[img.assetId]} alt="" draggable={false}
      {...onEditPhoto?.(img)} style={{ ...stickerImageStyle(img), ...(onEditPhoto && img.id.startsWith("subject-photo:") ? { cursor: "move", touchAction: "none" } : {}) }}/>)}
    <WritingPanel card={design} />
    {visibleStickerTexts(design).map(t => {
      const fit = measureText ? getStickerTextFit(t, design) : getFittedFontSize(t, design.widthMm, design.heightMm);
      const edit = onEditText?.(t);
      return <span key={edit ? cardRowKey(t) : t.id} lang={textLanguage(t.text)} {...edit} style={{ zIndex: stickerTextLayer, pointerEvents: !edit && onEditPhoto ? "none" : undefined, ...(edit ? { touchAction: "none", cursor: "move", userSelect: "none" } : {}), padding: 0, left: `${t.x}%`, top: `${t.y}%`, width: `${t.width}%`, height: `${t.height ?? 20}%`, display: "flex", alignItems: "center", justifyContent: t.align === "left" ? "flex-start" : t.align === "right" ? "flex-end" : "center", transform: `translate(-50%,-50%) rotate(${t.rotation}deg)`, ...stickerTextPaint(t), fontWeight: resolvedFontWeight(t), textAlign: t.align, whiteSpace: t.wrap === false ? "nowrap" : "pre-wrap", overflow: "hidden", overflowWrap: "anywhere", lineHeight: t.lineHeight, letterSpacing: `${t.letterSpacing * 0.2646 / design.widthMm * 100}cqw`, fontSize: `${fit.fontSize * 0.2646 / design.widthMm * 100}cqw`, fontFamily: textFontStack(t.fontFamily, t.sinhalaFontFamily) }}>{getDisplayText(t)}</span>;
    })}
  </div>;
}

const QuickTemplateCard = memo(function QuickTemplateCard({ template, assetUrls, selected, choose }: {
  template: StickerTemplate; assetUrls: Record<string, string>; selected: boolean; choose: (id: string) => void;
}) {
  return <TemplateCard template={template} assetUrls={assetUrls} compact selected={selected} onChoose={() => choose(template.id)}/>;
});

function TemplateCard({ template, assetUrls, onChoose, preview, colorful = false, compact = false, selected = false, applyAction, favoriteAction, renameAction, duplicateAction, deleteAction }: { template: StickerTemplate; assetUrls: Record<string, string>; onChoose: () => void; preview?: StickerDesign; colorful?: boolean; compact?: boolean; selected?: boolean; applyAction?: () => void; favoriteAction?: () => void; renameAction?: () => void; duplicateAction?: () => void; deleteAction?: () => void }) {
  const { language } = useAppLanguage();
  const fake = preview ?? previewForTemplate(template, language === "ta");
  const sizeLabel = template.customDimensionUnit
    ? `Customizable · ${formatMeasurement(template.widthMm, template.customDimensionUnit)} × ${formatMeasurement(template.heightMm, template.customDimensionUnit)} ${template.customDimensionUnit}`
    : `${template.widthMm} × ${template.heightMm} mm`;
  return <LocalizedUi><div className={`template-card ${template.labelMode === "subject" ? "subject-template-card" : ""} ${compact ? "compact" : ""} ${selected ? "selected" : ""}`}>
    <button onClick={onChoose} className="template-preview-wrap" style={template.kind==="cover"?{aspectRatio: "202 / 289", padding: "6px"}:undefined} aria-label={`Choose ${template.name}`}><StickerPreview design={fake} assetUrls={assetUrls} fitSquare={template.kind!=="cover" && (colorful || compact)}/></button>
    <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-2"><button onClick={onChoose} className="min-w-0 text-left"><b className="block truncate text-xs">{template.name}</b><small className="text-[10px] text-slate-400">{sizeLabel}</small></button><div className="flex items-center">{applyAction && <button type="button" className="icon-action !p-1.5" title="Apply to current design" aria-label="Apply to current design" onClick={applyAction}><Palette size={13}/></button>}{favoriteAction && <button className="icon-action !p-1.5" title="Favourite template" onClick={e => { e.stopPropagation(); favoriteAction(); }}><Heart size={13} fill={template.favourite ? "#397b68" : "none"} color={template.favourite ? "#397b68" : "currentColor"}/></button>}{renameAction && <button className="icon-action !p-1.5" title="Rename template" onClick={renameAction}>✎</button>}{duplicateAction && <button className="icon-action !p-1.5" title="Duplicate template" onClick={duplicateAction}><Copy size={13}/></button>}{deleteAction && <button className="icon-action danger !p-1.5" title="Delete template" onClick={deleteAction}><Trash2 size={13}/></button>}</div></div>
  </div></LocalizedUi>;
}

function DesignCard({ item, assetUrls, onOpen }: { item: StickerDesign; assetUrls: Record<string, string>; onOpen: () => void }) {
  const { language } = useAppLanguage();
  return <button className="soft-card design-card text-left" onClick={onOpen}><div className="design-card-preview"><StickerPreview design={item} assetUrls={assetUrls}/></div><div className="p-3"><b className="block truncate text-xs" translate="no">{item.name}</b><small className="text-[10px] text-slate-400">{new Date(item.updatedAt).toLocaleDateString(language === "ta" ? "ta-LK" : undefined)}</small></div></button>;
}


function StickerFillControl({ label, color, end, onChange }: {
  label: string;
  color: string;
  end?: string;
  onChange: (color: string, end?: string) => void;
}) {
  return <fieldset className="sticker-fill-control">
    <legend className="field-label">{label}</legend>
    <label className="field-label">Fill style
      <select className="text-input mt-1" value={end ? "gradient" : "solid"} onChange={event =>
        onChange(color, event.target.value === "gradient" ? "#9bc5ff" : undefined)}>
        <option value="solid">Solid</option>
        <option value="gradient">Gradient</option>
      </select>
    </label>
    <div className="sticker-fill-colors">
      <label className="field-label">{end ? "Start colour" : "Colour"}<input type="color" value={color} onChange={event => onChange(event.target.value, end)}/></label>
      {end && <label className="field-label">End colour<input type="color" value={end} onChange={event => onChange(color, event.target.value)}/></label>}
    </div>
  </fieldset>;
}

function StoryGallery({templates,assetUrls,onChoose,onFavourite}:{templates:StickerTemplate[];assetUrls:Record<string,string>;onChoose:(item:StickerTemplate)=>void;onFavourite:(item:StickerTemplate)=>void}) {
  return (["full","subject","name"] as const).map(mode=><section key={mode} className="soft-card space-y-4 p-4">
          <h2 className="font-bold">{{full:"Full Details",subject:"Subject Only",name:"Name Only"}[mode]}</h2>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {templates.filter(item=>item.labelMode===mode && (Object.hasOwn(scholarAssets,item.id)||item.id.startsWith("story-"))).map(item=>
              <TemplateCard key={item.id} template={item} assetUrls={assetUrls}
                onChoose={()=>void onChoose(item)}
                favoriteAction={()=>void onFavourite(item)}/>)}
          </div>
        </section>);
}
