import init, { candidates, reverse_transliterate, transliterate } from "singlish-sinhala";
import type { InitInput } from "singlish-sinhala";

let initialization: Promise<void> | undefined;

export function initializeSinglish(input?: InitInput): Promise<void> {
  if (!initialization) {
    initialization = init({ module_or_path: input ?? "/singlish_core_bg.wasm" })
      .then(() => undefined)
      .catch(error => {
        initialization = undefined;
        throw new Error("Could not initialize the local Sinhala typing engine.", { cause: error });
      });
  }
  return initialization;
}

export function transliterateSinglish(value: string): string {
  return value.replace(/[A-Za-z]+/g, word => {
    const lower = word.toLowerCase();
    if (lower === "jnya") return "ඥ";

    const preferredConsonants = Array.from(word.matchAll(/Sh|T|D|N|L/g), match => {
      switch (match[0]) {
        case "Sh": return "ෂ";
        case "T": return "ට";
        case "D": return "ඩ";
        case "N": return "ණ";
        default: return "ළ";
      }
    });
    const alternatives = candidates(word);
    const preferredCandidate = alternatives.find(candidate =>
      preferredConsonants.every(consonant => candidate.includes(consonant))
    );
    const conjunctCandidate = lower.includes("ksh")
      ? alternatives.find(candidate => candidate.includes("ක්ෂ"))
      : undefined;
    const converted = preferredCandidate ?? conjunctCandidate ?? transliterate(word);
    return converted
      .replace(/ක්ශ/g, "ක්‍ෂ")
      .replace(/([\u0D9A-\u0DC6])\u0DCA([රය])/g, "$1\u0DCA\u200D$2");
  });
}

export interface TransliterationDraft {
  rawValue: string;
  displayedValue: string;
}

export type PortraitTyping = "direct" | "sinhala" | "english";

export function portraitText(raw: string, mode: PortraitTyping) {
  if (mode === "sinhala") return transliterateSinglish(raw);
  if (mode === "english") return raw.replace(/[\u0D80-\u0DFF][\u0D80-\u0DFF\u200C\u200D]*/gu, word => reverse_transliterate(word));
  return raw;
}

// Keep the original keystrokes when the visible text has a different length.
export function editPortraitText(raw: string, mode: PortraitTyping, next: string, caret: number) {
  const before = portraitText(raw, mode);
  if (mode === "direct" || !next) return { raw: next, caret };
  if (next.startsWith(before)) {
    const value = raw + next.slice(before.length);
    return { raw: value, caret: portraitText(value, mode).length };
  }
  // Preserve unchanged words in their original script during edits and deletions.
  const chunks = raw.split(/(\s+)/);
  let left = 0, right = chunks.length, start = 0, end = next.length;
  while (left < right) {
    const part = portraitText(chunks[left], mode);
    if (start + part.length > caret || !next.startsWith(part, start)) break;
    start += part.length;
    left++;
  }
  while (right > left) {
    const part = portraitText(chunks[right - 1], mode);
    if (end - part.length < caret || !next.endsWith(part, end)) break;
    end -= part.length;
    right--;
  }
  const prefix = chunks.slice(0, left).join("") + next.slice(start, caret);
  const value = prefix + next.slice(caret, end) + chunks.slice(right).join("");
  return { raw: value, caret: portraitText(prefix, mode).length };
}

function displayOffsetToRawOffset(rawValue: string, displayedValue: string, displayOffset: number): number {
  if (displayOffset <= 0) return 0;
  if (displayOffset >= displayedValue.length) return rawValue.length;
  const rawCharacters = Array.from(rawValue);
  const rawCharacterIndex = Math.round((displayOffset / displayedValue.length) * rawCharacters.length);
  return rawCharacters.slice(0, rawCharacterIndex).join("").length;
}

export function updateLiveTransliterationDraft(
  draft: TransliterationDraft,
  nextDisplayedValue: string,
  selectionStart: number
): { draft: TransliterationDraft; caret: number } {
  let prefixLength = 0;
  while (
    prefixLength < draft.displayedValue.length
    && prefixLength < nextDisplayedValue.length
    && draft.displayedValue[prefixLength] === nextDisplayedValue[prefixLength]
  ) prefixLength++;
  while (
    prefixLength > 0
    && ((draft.displayedValue.charCodeAt(prefixLength - 1) >= 0xd800 && draft.displayedValue.charCodeAt(prefixLength - 1) <= 0xdbff)
      || (nextDisplayedValue.charCodeAt(prefixLength - 1) >= 0xd800 && nextDisplayedValue.charCodeAt(prefixLength - 1) <= 0xdbff))
  ) prefixLength--;

  let suffixLength = 0;
  while (
    suffixLength < draft.displayedValue.length - prefixLength
    && suffixLength < nextDisplayedValue.length - prefixLength
    && draft.displayedValue[draft.displayedValue.length - suffixLength - 1] === nextDisplayedValue[nextDisplayedValue.length - suffixLength - 1]
  ) suffixLength++;

  const rawStart = displayOffsetToRawOffset(draft.rawValue, draft.displayedValue, prefixLength);
  const rawEnd = displayOffsetToRawOffset(
    draft.rawValue,
    draft.displayedValue,
    draft.displayedValue.length - suffixLength
  );
  const inserted = nextDisplayedValue.slice(prefixLength, nextDisplayedValue.length - suffixLength);
  if (prefixLength < draft.displayedValue.length) {
    const convertedInsertion = inserted ? transliterateSinglish(inserted) : "";
    const displayedValue = draft.displayedValue.slice(0, prefixLength)
      + convertedInsertion
      + draft.displayedValue.slice(draft.displayedValue.length - suffixLength);
    const caret = prefixLength + convertedInsertion.length;
    return {
      draft: { rawValue: displayedValue, displayedValue },
      caret: Math.min(caret, displayedValue.length)
    };
  }
  const rawValue = draft.rawValue.slice(0, rawStart) + inserted + draft.rawValue.slice(rawEnd);
  const rawCaret = Math.min(rawValue.length, rawStart + Math.max(0, selectionStart - prefixLength));
  const displayedValue = transliterateSinglish(rawValue);
  const rawCharacterIndex = Array.from(rawValue.slice(0, rawCaret)).length;
  const displayedCharacterIndex = rawValue.length === 0
    ? 0
    : Math.round((rawCharacterIndex / Array.from(rawValue).length) * Array.from(displayedValue).length);
  const caret = rawCaret === rawValue.length
    ? displayedValue.length
    : Array.from(displayedValue).slice(0, displayedCharacterIndex).join("").length;
  return { draft: { rawValue, displayedValue }, caret: Math.min(caret, displayedValue.length) };
}
