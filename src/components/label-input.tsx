"use client";

import { useRef, useState } from "react";
import { editPortraitText, portraitText, type PortraitTyping } from "@/lib/sinhala";

export function LabelInput({ raw, mode, onValue, ...props }: {
  raw: string; mode: PortraitTyping; onValue: (value: string) => void;
  className: string; lang: string; placeholder?: string; "aria-label"?: string;
}) {
  const [composition, setComposition] = useState<string | null>(null);
  const composing = useRef(false);
  function commit(input: HTMLInputElement) {
    const edit = editPortraitText(raw, mode, input.value, input.selectionStart ?? input.value.length);
    onValue(edit.raw);
    const displayed = portraitText(edit.raw, mode);
    if (input.value !== displayed) requestAnimationFrame(() => {
      if (document.activeElement === input && input.value === displayed) input.setSelectionRange(edit.caret, edit.caret);
    });
  }
  return <input {...props} autoComplete="off" spellCheck={false} autoCorrect="off" autoCapitalize="off"
    value={composition ?? portraitText(raw, mode)}
    onCompositionStart={e => { composing.current = true; setComposition(e.currentTarget.value); }}
    onCompositionEnd={e => { composing.current = false; setComposition(null); commit(e.currentTarget); }}
    onChange={e => composing.current ? setComposition(e.currentTarget.value) : commit(e.currentTarget)}/>;
}
