import { describe, expect, it } from "vitest";
import { translateUiText } from "./app-language";

describe("Tamil application localization", () => {
  it("translates sticker creation, templates, printing, and desktop controls", () => {
    for (const label of [
      "Create sticker",
      "Tamil Keyboard",
      "Black & White",
      "T.P. No.",
      "Add the student name to create a sticker.",
      "Sheet setup",
      "Install and Restart",
      "Activate LittlePaper"
    ]) {
      expect(translateUiText(label, "ta")).toMatch(/[\u0B80-\u0BFF]/u);
      expect(translateUiText(label, "en")).toBe(label);
    }
  });

  it("localizes dynamic controls without rewriting their names or numbers", () => {
    expect(translateUiText("Page 2 of 4", "ta")).toBe("பக்கம் 2 / 4");
    expect(translateUiText(" Copies for கணிதம் ", "ta")).toBe(" கணிதம் பாடத்திற்கான பிரதிகள் ");
    expect(translateUiText("Delete “A $& A” from this device? This cannot be undone.", "ta"))
      .toBe("“A $& A” என்பதை இந்தச் சாதனத்திலிருந்து நீக்கவா? இதை மீட்டெடுக்க முடியாது.");
    expect(translateUiText("A. Amaya Perera", "ta")).toBe("A. Amaya Perera");
  });
});
