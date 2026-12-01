import type { Metadata } from "next";
import { StickerStudio } from "@/components/sticker-studio";
import { StudioAccess } from "@/components/studio-access";

export const metadata: Metadata = {
  title: "Strcle Sticker Studio Demo",
  description: "Try the Strcle Sticker Studio in your browser."
};

export default function DemoPage() {
  return <StudioAccess demo><StickerStudio /></StudioAccess>;
}
