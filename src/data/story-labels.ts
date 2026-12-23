import type {StickerTemplate, TextElement} from "@/types";

const themes = [
  ["Story Bunny","#a51657",54], ["Lilac Wings","#643097",50],
  ["Pop Star","#632098",64], ["Moon Kitten","#492287",50],
  ["Web Club","#064a99",53], ["Football Hero","#981d24",51],
  ["Rainbow Unicorn","#953379",52], ["Lotus Temple","#134e88",53],
  ["Teddy Hugs","#084d96",61], ["Rose Bow","#aa235e",62],
  ["Daisy Bear","#884315",58], ["Gingham Bunny","#a12961",56],
  ["Book Buddy","#143f81",62], ["School Bus","#834410",61],
  ["Sunday School","#196037",66], ["Bright Lab","#075366",70]
] as const;

export const storyAssets = Object.fromEntries(themes.map((_,i)=>["story-"+i,"/stickers/story-"+i+".png"]));

function label(i:number, mode:"full"|"name"|"subject"|"blank"):StickerTemplate {
  const [name,accent,left] = themes[i];
  const id = "story-"+i+"-"+mode;
  const single = mode==="name" || mode==="subject";
  const blank = mode==="blank";
  const fields = ["name","grade","school","subject"] as const;
  return {
    id,name,accent,kind:"sticker",labelMode:blank?"full":mode,
    background:"#ffffff",backgroundAssetId:"story-"+i,widthMm:90,heightMm:60,
    borderWidth:0,borderColor:accent,borderStyle:"solid",radius:0,layout:"split",
    favourite:false,decoration:"",images:[],createdAt:0,updatedAt:0,
    texts:fields.map((field,index):TextElement=>({
      id:id+"-"+field,field,text:"",visible:!single||field===mode,
      fontFamily:"Nunito",sinhalaFontFamily:"Noto Sans Sinhala",
      fontSize:single?32:blank?14:[20,16,15,22][index],bold:true,
      x:(left+95)/2,y:single?50:19+index*20,width:95-left,height:single?57:18,
      color:blank||field==="school"?"#182747":accent,align:blank?"left":"center",
      wrap:single,rotation:0,lineHeight:1.15,letterSpacing:0
    }))
  };
}

export const storyWriteIns = themes.map((_,i)=>label(i,"blank"));
export const storyLabels = [
  ...themes.map((_,i)=>label(i,"full")),
  ...[0,1,2,3,4,5,6,7,12,13,14,15].map(i=>label(i,"subject")),
  ...[8,9,10,11].map(i=>label(i,"name"))
];
