import { StickerStudio } from "@/components/sticker-studio";
import { DesktopUpdateManager } from "@/components/desktop-update-manager";
import { StudioAccess } from "@/components/studio-access";

export default function Home() {
  return <><DesktopUpdateManager showSettings={false}/><StudioAccess><StickerStudio /></StudioAccess></>;
}
