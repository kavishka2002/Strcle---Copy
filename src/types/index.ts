export type LanguageMode = "English" | "Tamil" | "Sinhala" | "Sinhala + English";
export type TextInputMode = "Sinhala Keyboard" | "Singlish to Sinhala" | "English" | "Tamil Keyboard";
export type EnglishFontFamily =
  | "Poppins"
  | "Nunito"
  | "Inter"
  | "Lato"
  | "Montserrat"
  | "Quicksand"
  | "Playfair Display"
  | "Fredoka"
  | "Baloo 2"
  | "Roboto"
  | "Lora"
  | "DM Sans"
  | "Georgia"
  | "Cambria"
  | "Trebuchet MS"
  | "Comic Sans MS";
export type SinhalaFontFamily = "Noto Sans Sinhala" | "Noto Serif Sinhala" | "Abhaya Libre" | "Gemunu Libre" | "Yaldevi" | "Maname" | "AdBhashitha" | "Saddha" | "Seela" | "Viriya" | "Nirmala UI" | "Iskoola Pota";
export type FontWeight = 400 | 500 | 600 | 700;
export type BorderStyle = "solid" | "dashed" | "dotted";
export type AssetCategory = "Cartoon" | "Flowers" | "Animals" | "Nature" | "School" | "Sports" | "Space" | "Custom";
export type DesignKind = "sticker" | "cover";
export type MeasurementUnit = "in" | "cm";

export type SubjectTextStyles = Partial<Record<
  Exclude<TextElement["field"], "custom">,
  Partial<Pick<TextElement, "text" | "visible" | "fontFamily" | "sinhalaFontFamily" | "fontSize" | "fillTextBox" | "manualFontSize" | "color" | "gradientEnd" | "prefix" | "x" | "y" | "width" | "height">>
>>;

export interface TextElement {
  id: string;
  field: "name" | "grade" | "subject" | "school" | "custom";
  customLabel?: string;
  prefix?: string;
  placeholder?: string;
  text: string;
  visible: boolean;
  fontFamily: EnglishFontFamily | SinhalaFontFamily;
  sinhalaFontFamily?: SinhalaFontFamily;
  fontWeight?: FontWeight;
  fontSize: number;
  fillTextBox?: boolean;
  manualFontSize?: boolean;
  height?: number;
  wrap?: boolean;
  color: string;
  gradientEnd?: string;
  rainbowTitle?: boolean;
  outlineColor?: string;
  shadowColor?: string;
  bold: boolean;
  align: "left" | "center" | "right";
  x: number;
  y: number;
  width: number;
  rotation: number;
  lineHeight: number;
  letterSpacing: number;
}

export interface DesignImage {
  id: string;
  assetId: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  shape?: "circle" | "full";
  role?: "reference-character";
}

export interface PrintSubjectCopy {
  subject: string;
  copies: number;
}

export type SubjectPhotoLayout = Pick<DesignImage, "x" | "y" | "width" | "shape">;

export interface WritingArea { width: number; height: number; left: number; top: number }

export type CardRow = Omit<TextElement, "id" | "field" | "placeholder">;
export interface CardAdjustment {
  templateDefault?: boolean;
  subject: string;
  templateId: string;
  rows: Record<string, Partial<CardRow>>;
}

export interface StickerDesign {
  cardAdjustments?: CardAdjustment[];
  previewedSubject?: string;
  hideCaptions?: boolean;
  phoneNumber?: string;
  extraDetails?: { label: string; value: string }[];
  omitSchoolWithoutSubject?: boolean;
  writingAreas?: Record<string, WritingArea | undefined>;
  id: string;
  name: string;
  kind: DesignKind;
  templateId: string;
  labelMode?: "full" | "name" | "subject";
  layout?: StickerTemplate["layout"];
  language: LanguageMode;
  widthMm: number;
  heightMm: number;
  customDimensionUnit?: MeasurementUnit;
  customStyleTemplateId?: string;
  background: string;
  backgroundGradientEnd?: string;
  backgroundAssetId?: string;
  decoration?: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: BorderStyle;
  radius: number;
  innerBorder: boolean;
  showCutline: boolean;
  outerCircle?: boolean;
  outerCircleColor?: string;
  outerCircleWidth?: number;
  outerCircleGap?: number;
  texts: TextElement[];
  printSubjects?: string[];
  englishSubjects?: string[];
  sheetSettings?: { autoFill?: boolean; copies: number; margin: number; gapX: number; gapY: number; orientation: "portrait" | "landscape" };
  includeSubjectless?: boolean;
  subjectPrintSetId?: string;
  fillableMode?: "blank" | "filled";
  independentSubjectText?: boolean;
  printSubjectCopies?: PrintSubjectCopy[];
  printSubjectStyles?: { subject: string; templateId: string; photoAssetId?: string | null; photoLayout?: SubjectPhotoLayout; photoLayers?: DesignImage[]; textStyles?: SubjectTextStyles }[];
  sharedSubjectPhotoAssetId?: string;
  sharedSubjectPhotoLayout?: SubjectPhotoLayout;
  templateStickerSizes?: Record<string, Pick<StickerDesign, "widthMm" | "heightMm">>;
  stretchBackground?: boolean;
  defaultCardName?: string;
  defaultCardGrade?: string;
  defaultCardSchool?: string;
  englishCardName?: string;
  englishCardGrade?: string;
  englishGradeOverride?: string;
  englishCardSchool?: string;
  images: DesignImage[];
  favourite: boolean;
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number;
}

export interface StickerTemplate {
  id: string;
  name: string;
  kind: DesignKind;
  widthMm: number;
  heightMm: number;
  customDimensionUnit?: MeasurementUnit;
  customStyleTemplateId?: string;
  labelMode?: "full" | "name" | "subject";
  background: string;
  backgroundGradientEnd?: string;
  backgroundAssetId?: string;
  borderColor: string;
  accent: string;
  borderStyle: BorderStyle;
  radius: number;
  borderWidth?: number;
  innerBorder?: boolean;
  showCutline?: boolean;
  texts?: TextElement[];
  images?: DesignImage[];
  layout: "stack" | "split" | "badge" | "banner" | "centered" | "playful" | "cover";
  decoration: string;
  favourite: boolean;
  userCreated?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ImageAsset {
  id: string;
  name: string;
  category: AssetCategory;
  type: string;
  blob: Blob;
  createdAt: number;
  bundled?: boolean;
}

export interface SubjectPreset {
  gradeBand: string;
  stream?: string;
  subjects: Array<{ en: string; si: string }>;
  starterVersion?: number;
}
