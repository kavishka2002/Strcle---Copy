"use client";

import { LocalizedUi, useAppLanguage } from "@/components/app-language";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, FileText, History, Printer, Save, Search, Trash2 } from "lucide-react";
import { AppToast } from "@/components/app-toast";
import { db } from "@/lib/database";
import { printCurrentPage } from "@/lib/print-page";
import {
  categoryForDocument, documentCategories, documentTemplates, englishDocumentTemplates, initialDocumentValues,
  renderDocumentContent, searchDocumentTemplate, validateDocument,
  type DocumentLanguage, type DocumentTemplate, type SavedDocumentDraft
} from "@/lib/document-library";

const dateToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

export function DocumentLibrary() {
  const { language: appLanguage, selectLanguage } = useAppLanguage();
  const language: DocumentLanguage = appLanguage === "en" ? "en" : "si";
  const copy = (sinhala: string, english: string) => language === "en" ? english : sinhala;
  const templates = language === "en" ? englishDocumentTemplates : documentTemplates;
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [selectedId, setSelectedId] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [editedContent, setEditedContent] = useState<Partial<Record<DocumentLanguage, string>>>({});
  const [draftIds, setDraftIds] = useState<Partial<Record<DocumentLanguage, string>>>({});
  const [recent, setRecent] = useState<SavedDocumentDraft[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isPreparing, setIsPreparing] = useState(false);

  const selected = templates.find(template => template.id === selectedId);
  const documentContent = selected ? editedContent[language] ?? renderDocumentContent(selected, values) : "";
  const visibleTemplates = useMemo(() => templates.filter(template =>
    (categoryId === "all" || template.categoryId === categoryId) && searchDocumentTemplate(template, query)
  ), [categoryId, query, templates]);

  const refreshRecent = useCallback(async () => {
    try {
      const drafts = await db.getAllDocumentDrafts();
      setRecent(drafts.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load locally saved documents.");
    }
  }, []);

  useEffect(() => {
    void db.getAllDocumentDrafts()
      .then(drafts => setRecent(drafts.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8)))
      .catch(cause => setError(cause instanceof Error ? cause.message : "Could not load locally saved documents."));
  }, []);

  const selectTemplate = (template: DocumentTemplate) => {
    setSelectedId(template.id);
    setValues(initialDocumentValues(template));
    setEditedContent({});
    setDraftIds({});
    setError("");
    setNotice("");
  };

  const updateField = (fieldId: string, value: string) => {
    if (!selected) return;
    setValues(previous => ({ ...previous, [fieldId]: value }));
    setEditedContent(previous => ({ ...previous, [language]: undefined }));
    setNotice("");
  };

  const openDraft = (draft: SavedDocumentDraft) => {
    const template = documentTemplates.find(item => item.id === draft.templateId);
    if (!template) {
      setError("This saved document uses a template that is no longer available.");
      return;
    }
    const savedLanguage = draft.language ?? "si";
    if (savedLanguage !== language) selectLanguage(savedLanguage);
    setSelectedId(template.id);
    setValues({ ...initialDocumentValues(template), ...draft.values });
    setEditedContent({ [savedLanguage]: draft.content });
    setDraftIds({ [savedLanguage]: draft.id });
    setError("");
    setNotice("");
  };

  const saveDocument = async () => {
    if (!selected || selected.officialLinks) return;
    const missing = validateDocument(selected, values);
    if (missing.length) {
      setError(`${copy("සුරැකීමට පෙර අවශ්‍ය තොරතුරු පුරවන්න", "Complete the required fields before saving")}: ${missing.join(", ")}`);
      return;
    }
    if (!documentContent.trim()) {
      setError(copy("හිස් ලේඛනයක් සුරැකිය නොහැක.", "Enter content before saving."));
      return;
    }
    try {
      const draft: SavedDocumentDraft = {
        id: draftIds[language] || crypto.randomUUID(),
        templateId: selected.id,
        language,
        title: `${copy(selected.titleSi, selected.titleEn)} · ${values.sender || values.customer || values.payer || values.studentName || values.business || dateToday()}`,
        values,
        content: documentContent,
        updatedAt: Date.now()
      };
      await db.putDocumentDraft(draft);
      setDraftIds(previous => ({ ...previous, [language]: draft.id }));
      setNotice(copy("ලේඛනය මෙම උපාංගයේ පමණක් සුරැකිණි.", "Document saved on this device."));
      setError("");
      await refreshRecent();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this document on this device.");
    }
  };

  const deleteDraft = async (id: string) => {
    try {
      await db.deleteDocumentDraft(id);
      setDraftIds(previous => ({
        si: previous.si === id ? undefined : previous.si,
        en: previous.en === id ? undefined : previous.en
      }));
      setNotice(copy("සුරැකි ලේඛනය ඉවත් කරන ලදී.", "Saved document deleted."));
      setError("");
      await refreshRecent();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete this saved document.");
    }
  };

  const printDocument = async () => {
    if (!selected || selected.officialLinks) return;
    const missing = validateDocument(selected, values);
    if (missing.length) {
      setError(`${copy("මුද්‍රණයට පෙර අවශ්‍ය තොරතුරු පුරවන්න", "Complete the required fields before printing")}: ${missing.join(", ")}`);
      return;
    }
    if (!documentContent.trim()) {
      setError(copy("හිස් ලේඛනයක් මුද්‍රණය කළ නොහැක.", "Enter content before printing."));
      return;
    }
    setIsPreparing(true);
    setError("");
    try {
      await document.fonts.load('400 16px "Noto Sans Sinhala", "Noto Sans Tamil"', documentContent);
      await document.fonts.load('700 16px "Noto Sans Sinhala", "Noto Sans Tamil"', documentContent);
      await document.fonts.ready;
      document.documentElement.classList.add("document-print-mode");
      const result = await printCurrentPage();
      if (result.status === "browser") setNotice(copy("මුද්‍රණ කවුළුවෙන් ඔබගේ printer එක තෝරා Print ඔබන්න.", "Choose a printer in the print dialog."));
      else if (result.status === "previewed") setNotice(copy("මුද්‍රණ පෙරදසුන විවෘත කළා. Printer එක තෝරා Print ඔබන්න.", "Print preview opened. Choose a printer and select Print."));
      else if (result.status === "printed") setNotice(`Print job sent to ${result.printerName}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not prepare the document for print or PDF.");
    } finally {
      window.setTimeout(() => {
        document.documentElement.classList.remove("document-print-mode");
        setIsPreparing(false);
      }, 500);
    }
  };

  return <LocalizedUi><div className="document-library">
    <section className="document-library-workspace">
      <div className="document-library-main">
        <h1 className="page-title">{copy("ලේඛන සහ පෝරම පුස්තකාලය", "Documents & Forms Library")}</h1>
        <p className="document-library-intro">{copy(
          "ලිපි සහ පෝරම සකස් කර A4 ප්‍රමාණයෙන් මුද්‍රණය කරන්න.",
          "Prepare letters and forms to print on A4."
        )}</p>
        <div className="mb-3 flex gap-2" role="group" aria-label={copy("ලේඛනයේ භාෂාව", "Document language")}>
          {(["si", "en"] as const).map(option => <button type="button" key={option} data-trial-allow aria-pressed={language === option}
            className={`filter-chip ${language === option ? "selected" : ""}`} translate="no"
            onClick={() => { selectLanguage(option); setError(""); setNotice(""); }}>
            {option === "si" ? "සිංහල" : "English"}
          </button>)}
        </div>

        <label className="document-search">
          <Search size={17}/>
          <input data-trial-allow className="text-input" type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder={copy("සිංහලෙන් හෝ English වලින් සොයන්න", "Search in Sinhala or English")} aria-label="Search document templates"/>
        </label>
        <div className="document-category-list" aria-label="Document categories">
          <button data-trial-allow className={`filter-chip ${categoryId === "all" ? "selected" : ""}`} onClick={() => setCategoryId("all")}>{copy("සියල්ල", "All")}</button>
          {documentCategories.map(category => <button data-trial-allow key={category.id} className={`filter-chip ${categoryId === category.id ? "selected" : ""}`} onClick={() => setCategoryId(category.id)}>{category[language]}</button>)}
        </div>

        <div className="document-template-grid">
          {visibleTemplates.map(template => {
            const category = categoryForDocument(template.categoryId);
            return <button key={template.id} data-trial-allow className={`document-template-card ${selected?.id === template.id ? "selected" : ""}`} onClick={() => selectTemplate(template)}>
              <span className="document-template-icon"><FileText size={18}/></span>
              <span className="document-template-card-title">{copy(template.titleSi, template.titleEn)}</span>
              {language === "si" && <span className="document-template-card-en">{template.titleEn}</span>}
              <span className="document-template-card-description">{template.description}</span>
              <span className="document-template-category">{category?.[language]}</span>
            </button>;
          })}
          {!visibleTemplates.length && <div className="empty-large document-empty"><div className="empty-illustration"><Search size={24}/></div><h3>{copy("සැකිලි හමු නොවීය", "No matching templates")}</h3><p>{copy("වෙනත් සිංහල හෝ ඉංග්‍රීසි වචනයක් සොයන්න.", "Try another Sinhala or English search term.")}</p></div>}
        </div>

        <section className="document-recent-panel">
          <div className="document-section-heading"><div><History size={17}/><h2>{copy("මෑතකදී සුරැකි ලේඛන", "Recently saved documents")}</h2></div><span>{copy("මෙම උපාංගයේ පමණි", "On this device")}</span></div>
          {recent.length ? <ul className="document-recent-list">{recent.map(draft => <li key={draft.id}>
            <button data-trial-allow className="document-recent-open" onClick={() => openDraft(draft)}><b translate="no">{draft.title}</b><small>{new Date(draft.updatedAt).toLocaleString()}</small></button>
            <button className="icon-action danger" data-paid-feature aria-label={`Delete ${draft.title}`} onClick={() => void deleteDraft(draft.id)}><Trash2 size={14}/></button>
          </li>)}</ul> : <p className="document-muted">{copy("ඔබ සුරකින ලේඛන මෙහි දිස්වේ.", "Documents you save appear here.")}</p>}
        </section>
      </div>

      <aside className="document-editor-column">
        {!selected ? <div className="document-empty-state"><div className="document-template-icon"><FileText size={22}/></div><h2>{copy("සැකිල්ලක් තෝරන්න", "Choose a template")}</h2><p>{copy("සැකිල්ලක් තෝරා අවශ්‍ය විස්තර පුරවන්න. අවසන් ලේඛනය මෙහි සජීවීව සකස් වේ.", "Select a template and fill in the details to preview your document here.")}</p></div>
          : <div className="document-editor-card">
            <div className="document-editor-heading"><h2>{copy(selected.titleSi, selected.titleEn)}</h2><p>{selected.description}</p></div>
            {selected.officialLinks ? <div className="official-directory">
              <div className="official-source-note">{copy("නිල ආයතනවල වෙබ් අඩවි වෙත පමණක් යොමු කරයි.", "Visit the issuing agency for the official form and instructions.")}</div>
              {selected.officialLinks.map(link => <article className="official-link-card" key={link.label}>
                <div><b>{link.label}</b><small>{link.agency}</small><p>{link.detail}</p><small>{copy("අවසන් වරට පරීක්ෂා කළේ", "Last checked")}: {link.verifiedOn}</small></div>
                <a data-trial-allow className="secondary-button official-link-button" href={link.url} target="_blank" rel="noopener noreferrer">{copy("නිල වෙබ් අඩවිය", "Official website")} <ExternalLink size={14}/></a>
                <a data-trial-allow className="official-source-link" href={link.sourceUrl} target="_blank" rel="noopener noreferrer">{copy("මූලාශ්‍ර පිටුව පෙන්වන්න", "View source page")}</a>
              </article>)}
            </div> : <>
              <div className="document-form-fields">
                {(selected.fields ?? []).map(field => <label className="document-field" key={field.id}>
                  <span>{field.label}{field.required && <i aria-label="required"> *</i>}</span>
                  {field.multiline
                    ? <textarea className="text-input" lang={language} dir="auto" rows={3} value={values[field.id] ?? ""} placeholder={field.placeholder} onChange={event => updateField(field.id, event.target.value)}/>
                    : <input className="text-input" lang={language} dir="auto" type={field.type ?? "text"} value={values[field.id] ?? ""} placeholder={field.placeholder} onChange={event => updateField(field.id, event.target.value)}/>}
                </label>)}
              </div>
              {selected.legalNotice && <div className="document-legal-notice"><b>{copy("වැදගත් නීතිමය දැනුම්දීම", "Important legal note")}</b><p>{selected.legalNotice}</p></div>}
              <div className="document-final-editor">
                <label htmlFor="document-final-content">{copy("අවසන් ලේඛනය සංස්කරණය කරන්න", "Edit the final document")}</label>
                <textarea id="document-final-content" className="text-input" lang={language} dir="auto" rows={11} value={documentContent}
                  onChange={event => {
                    const value = event.target.value;
                    setEditedContent(previous => ({ ...previous, [language]: value }));
                  }}/>
              </div>
              <div className="document-action-row">
                <button className="secondary-button" data-paid-feature onClick={() => void saveDocument()}><Save size={15}/> {copy("මෙම උපාංගයේ සුරකින්න", "Save on this device")}</button>
                <button className="primary-button" data-paid-feature disabled={isPreparing} onClick={() => void printDocument()}><Printer size={15}/> {copy("මුද්‍රණය කරන්න", "Print")}</button>
              </div>
              <p className="document-pdf-guidance">{copy("A4 ප්‍රමාණයෙන් මුද්‍රණය කිරීමට මුද්‍රණ කවුළුවේ ඔබගේ printer එක තෝරන්න.", "Choose your printer to print on A4.")}</p>
              <div className="document-print-root" aria-label="A4 document print preview">
                <div className="document-paper" lang={language} translate="no">
                  <pre className="document-paper-content">{documentContent}</pre>
                </div>
              </div>
            </>}
          </div>}
      </aside>
    </section>
    {notice && <AppToast variant="success" message={notice} onClose={() => setNotice("")}/>}
    {error && <AppToast variant="error" message={error} onClose={() => setError("")}/>}
  </div></LocalizedUi>;
}
