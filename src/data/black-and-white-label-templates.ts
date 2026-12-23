import type { SinhalaFontFamily, StickerTemplate, TextElement } from "@/types";
import { plainStickerTemplate } from "./plain-sticker-template";

function text(field: TextElement["field"], y: number, fontSize: number, sinhalaFontFamily: SinhalaFontFamily, options: Partial<TextElement> = {}): TextElement {
  return {
    id: field,
    field,
    text: "",
    visible: true,
    fontFamily: "Lora",
    sinhalaFontFamily,
    fontSize,
    height: 19,
    wrap: false,
    color: "#000000",
    bold: false,
    align: "center",
    x: 50,
    y,
    width: 90,
    rotation: 0,
    lineHeight: 1.12,
    letterSpacing: 0,
    ...options
  };
}

function label(id: string, name: string, texts: TextElement[], options: Partial<StickerTemplate> = {}): StickerTemplate {
  return {
    ...plainStickerTemplate,
    id,
    name,
    widthMm: 90,
    heightMm: 44,
    innerBorder: true,
    labelMode: "full",
    ...options,
    texts: texts.map((item, index) => ({ ...item, id: `${id}-${index}` }))
  };
}

export const blackAndWhiteLabelTemplates = [
  label("bw-school-fill-in", "Black & White Fill-in School Label",
    ["Name", "Grade", "Subject", "School", "T.P. No."].map((customLabel, index) =>
      text("custom", 14 + index * 18, 18, "Abhaya Libre", {
        customLabel,
        placeholder: "…".repeat(17),
        align: "left"
      })
    )),
  label("bw-academic-double-frame", "Black & White Academic Double Frame", [
    text("name", 18, 25, "Abhaya Libre", { bold: true }),
    text("grade", 36, 18, "Abhaya Libre", { bold: true }),
    text("subject", 54, 24, "Saddha", { bold: true }),
    text("school", 77, 16, "Abhaya Libre", { height: 29, wrap: true })
  ]),
  label("bw-rounded-subject", "Black & White Rounded Subject", [
    text("name", 50, 22, "Seela", { visible: false }),
    text("grade", 50, 18, "Seela", { visible: false }),
    text("school", 50, 18, "Seela", { visible: false }),
    text("subject", 50, 32, "Seela", { height: 56 })
  ], { widthMm: 76, heightMm: 32, radius: 9, innerBorder: false, labelMode: "subject" }),
  label("bw-notebook-double-frame", "Black & White Notebook Double Frame", [
    text("name", 18, 23, "Seela"),
    text("grade", 36, 17, "Saddha", { bold: true }),
    text("school", 55, 16, "Seela"),
    text("subject", 77, 22, "Seela")
  ], { borderWidth: 1.4 }),
  label("bw-title-band","Bold Subject & Student",[
    text("subject",19,26,"Saddha",{bold:true,height:26}),
    text("name",43,19,"Abhaya Libre",{bold:true}),
    text("grade",62,16,"Abhaya Libre"),
    text("school",81,16,"Abhaya Libre")
  ],{radius:6,borderWidth:1.2}),
  label("bw-slim","Slim School Lines",(["name","school","grade","subject"] as const).map((key,i)=>
    text(key,17+i*22,14,"Abhaya Libre",{align:"left",prefix:["Name","School","Grade","Subject"][i]})),
    {heightMm:32,radius:5,innerBorder:false,borderWidth:0.4}),
  label("bw-rounded-student", "Black & White Rounded Student Label", [
    text("name", 21, 25, "Saddha", { bold: true }),
    text("grade", 42, 19, "Saddha", { bold: true }),
    text("school", 63, 17, "Saddha"),
    text("subject", 82, 17, "Viriya")
  ], { radius: 9, innerBorder: false })
];

// Keep the dotted write-in original available for blank sheets.
export const studentLabelTemplates = blackAndWhiteLabelTemplates.map(template =>
  template.id !== "bw-school-fill-in" ? template : {
    ...template,
    texts: (["name", "grade", "subject", "school"] as const).map((field, i) =>
      text(field, 17 + i * 22, 18, "Abhaya Libre", {
        prefix: ["Name", "Grade", "Subject", "School"][i], align: "left"
      }))
  });

export const blackAndWhiteLabelTemplateIds = new Set(blackAndWhiteLabelTemplates.map(template => template.id));
