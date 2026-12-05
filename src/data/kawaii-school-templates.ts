import type { StickerTemplate } from "@/types";
import type { CustomArtworkAsset } from "./custom-art-templates";

const designs = [
  ["bunny", "Rainbow Bunny", "#76294f", 77.4, 20.8, 23.9, 29, 37, 55, 73],
  ["dinosaur", "Jungle Dinosaur", "#185b42", 77.2, 21, 24, 29, 37, 55, 73],
  ["astronaut", "Little Astronaut", "#173e77", 77.2, 21, 23.5, 29, 36, 54, 73],
  ["kitten", "Library Kitten", "#5b2986", 77.2, 21, 24, 29, 36, 54, 73],
  ["fox", "Autumn Fox", "#793524", 79.6, 21, 23, 29, 35, 53, 71],
  ["penguin", "Seaside Penguin", "#135570", 79.6, 21, 23, 29, 35, 53, 71]
] as const;

const artworkId = (slug: string) => `kawaii-school-${slug}`;

export const kawaiiSchoolAssets: CustomArtworkAsset[] = designs.map(([slug, name]) => ({
  id: artworkId(slug), name: `${name} label background`, file: `${artworkId(slug)}.png`, category: "School"
}));

export const kawaiiSchoolTemplates: StickerTemplate[] = designs.map(
  ([slug, name, accent, heightMm, , , , firstRow, gradeY, subjectY]) => ({
    id: `${artworkId(slug)}-template`,
    name,
    kind: "sticker",
    layout: "split",
    labelMode: "full",
    widthMm: 90,
    heightMm,
    background: "#ffffff",
    backgroundAssetId: artworkId(slug),
    accent,
    borderColor: "#ffffff",
    borderStyle: "solid",
    borderWidth: 0,
    radius: 6,
    decoration: "",
    favourite: false,
    createdAt: 0,
    updatedAt: 0,
    images: [],
    texts: ([
      ["name", firstRow - 3, 15, 8],
      ["school", firstRow + 5, 10, 6],
      ["grade", gradeY, 15, 12],
      ["subject", subjectY, 15, 12]
    ] as const).map(([field, y, fontSize, height]) => ({
      id: `${slug}-${field}`, field, y, fontSize, height, visible: true, text: "", color: accent,
      fontFamily: "Inter", bold: field !== "school", align: "center", x: 67, width: 52,
      wrap: true, rotation: 0, lineHeight: 1.1, letterSpacing: 0
    }))
  })
);

export const kawaiiSchoolTemplateIds = new Set(kawaiiSchoolTemplates.map(template => template.id));

const photoFrames = new Map(designs.map(([slug, , , , x, y, width]) => [artworkId(slug), { x, y, width }]));

export function getKawaiiPhotoFrame(backgroundAssetId: string | undefined) {
  return backgroundAssetId ? photoFrames.get(backgroundAssetId) : undefined;
}
