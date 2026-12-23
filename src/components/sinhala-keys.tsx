"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const marks = Array.from("්ාැෑිීුූෘෲෙේෛොෝෞෟෳංඃඁ");
const groups = [
  { name: "පිල්ලම් සහ ලකුණු", values: marks },
  { name: "සංකේත", values: Array.from("•·–—/()[]✓★♥✿☎№°×÷±") },
  { name: "බැඳි අකුරු", values: ["්‍ර", "්‍ය", "ර්‍", "ශ්‍රී", "ක්‍ෂ", "ක්‍ර", "ත්‍ර", "ප්‍ර", "ග්‍ර", "ද්‍ර", "බ්‍ර", "ශ්‍ර", "ඥ", "න්‍ද", "න්‍ධ", "ද්‍ධ", "ත්‍ථ", "ද්‍ය", "ව්‍ය", "ෂ්ට", "ෂ්ඨ"] },
  { name: "විශේෂ අකුරු", values: Array.from("ඟඞඦඤඥඬඳඹණළශෂඛඝඡඣඨඪථධඵභෆ") },
  { name: "ස්වර", values: Array.from("අආඇඈඉඊඋඌඍඎඏඐඑඒඓඔඕඖ") },
  { name: "සෙසු අකුරු", values: Array.from("කගචජටඩතදනපබමයරලවසහ") }
];
const symbols = new Set(groups.flatMap(group => group.values));
const names: Record<string, string> = { "්‍ර": "රකාරාංශය", "්‍ය": "යංශය", "ර්‍": "රේඵය", "්": "හල් කිරීම" };
const initial = ["්", "ා", "ැ", "ි", "ී", "ු", "ූ", "ෙ", "ේ"];
const storageKey = "paperbloom.sinhalaKeys";
const display = (value: string) => marks.includes(value[0]) ? "◌" + value : value;
type Target = HTMLTextAreaElement | HTMLInputElement;

export function SinhalaInsert({ children, disabled = false }: { children: ReactNode; disabled?: boolean }) {
  if (disabled) return <>{children}</>;
  return <span className="sinhala-field">
    {children}
    <button type="button" className="sinhala-insert no-print" translate="no" title="අකුරු හා පිල්ලම් (Alt + S)"
      aria-haspopup="dialog" aria-controls="sinhala-palette" onMouseDown={event => event.preventDefault()}
      onClick={event => {
        event.preventDefault();
        const field = event.currentTarget.parentElement?.querySelector<Target>("input,textarea");
        field?.dispatchEvent(new Event("sinhala-insert", { bubbles: true }));
      }}>අ Insert</button>
  </span>;
}

export function SinhalaKeys() {
  const target = useRef<Target | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<Target | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [keys, setKeys] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved) && saved.length === 9 && saved.every(key => symbols.has(key))) return saved;
    } catch { /* Defaults also work without storage. */ }
    return initial;
  });

  function insert(value: string) {
    const input = target.current;
    if (!input?.isConnected) return;
    input.focus({ preventScroll: true });
    input.setRangeText(value, input.selectionStart ?? input.value.length, input.selectionEnd ?? input.value.length, "end");
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
  }

  useLayoutEffect(() => {
    const menu = panel.current;
    if (!open || !menu || !anchor) return;
    const place = () => {
      const rect = (anchor.closest(".sinhala-field") ?? anchor).getBoundingClientRect();
      const right = rect.right + 10;
      const left = rect.left - menu.offsetWidth - 10;
      const side = right + menu.offsetWidth <= window.innerWidth - 8 ? right : left >= 8 ? left : null;
      const above = rect.top - 78;
      const below = window.innerHeight - rect.bottom - 16;
      const up = above > below;
      const height = Math.max(120, Math.min(480, side !== null ? window.innerHeight - 96 : up ? above : below));
      menu.style.maxHeight = height + "px";
      menu.style.left = (side ?? Math.max(8, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8))) + "px";
      const top = side !== null ? rect.top - 40 : up ? rect.top - menu.offsetHeight - 6 : rect.bottom + 6;
      menu.style.top = Math.max(8, Math.min(window.innerHeight - menu.offsetHeight - 8, top)) + "px";
      menu.style.visibility = !anchor.isConnected || rect.bottom < 62 || rect.top > window.innerHeight ? "hidden" : "visible";
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, open]);

  useEffect(() => {
    function focus(event: FocusEvent) {
      const el = event.target;
      if (el instanceof Node && panel.current?.contains(el)) return;
      const valid = (el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type === "text"))
        && el.closest(".main-content") && !el.readOnly && !el.matches('[data-english-only], [aria-label="Search subjects"]');
      if (el instanceof Element && el.closest(".sinhala-insert")) return;
      if (el !== target.current) { setOpen(false); setSlot(null); }
      target.current = valid ? el : null;
      setAnchor(target.current);
    }
    function toggle(event: Event) {
      const input = event.target;
      if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return;
      const same = target.current === input;
      input.focus({ preventScroll: true });
      target.current = input;
      setAnchor(input);
      setOpen(value => !same || !value);
      setSlot(null);
    }
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Element) || event.target.closest(".sinhala-keys,.sinhala-insert") || event.target === target.current) return;
      setOpen(false);
      setSlot(null);
    }
    function shortcut(e: KeyboardEvent) {
      if (!target.current?.isConnected || e.isComposing) return;
      if (e.key === "Escape") { setOpen(false); setSlot(null); target.current.focus({ preventScroll: true }); return; }
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.code === "KeyS") { e.preventDefault(); setOpen(value => !value); setSlot(null); }
      if (/^Digit[1-9]$/.test(e.code)) { e.preventDefault(); insert(keys[Number(e.code.slice(-1)) - 1]); }
    }
    document.addEventListener("focusin", focus);
    document.addEventListener("sinhala-insert", toggle);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("focusin", focus);
      document.removeEventListener("sinhala-insert", toggle);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", shortcut);
    };
  }, [keys]);

  if (!anchor || !open) return null;
  return createPortal(<div id="sinhala-palette" role="dialog" aria-label="අකුරු හා පිල්ලම්" className="sinhala-keys no-print soft-card" translate="no" ref={panel} onMouseDown={e => e.preventDefault()}>
    <header><b>අකුරු හා පිල්ලම්</b><small>Alt + S</small>
      <button type="button" aria-label="වසන්න" onClick={() => { setOpen(false); setSlot(null); anchor.focus({ preventScroll: true }); }}>×</button>
    </header>
    <section lang="si">
      <p>{slot === null ? "කෙටිමඟක් වෙනස් කරන්න අංකයක් තෝරන්න." : `Alt+${slot + 1} සඳහා අකුරක් හෝ පිල්ලමක් තෝරන්න.`}</p>
      <div>{keys.map((key, index) => <button type="button" key={index} aria-pressed={slot === index}
        onClick={() => setSlot(slot === index ? null : index)}><small>Alt+{index + 1}</small>{display(key)}</button>)}</div>
      {groups.map(group => <fieldset key={group.name}><legend>{group.name}</legend><div>{group.values.map(value => <button key={value} type="button" title={names[value] ?? display(value)} onClick={() => {
        if (slot === null) return insert(value);
        const next = keys.map((key, i) => i === slot ? value : key);
        setKeys(next);
        setSlot(null);
        try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep session shortcuts. */ }
      }}>{display(value)}</button>)}</div></fieldset>)}
    </section>
  </div>, document.body);
}
