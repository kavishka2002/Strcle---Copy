import type {StickerTemplate,TextElement} from "@/types";

const themes=[
  ["Rose Palace","#9f104c","#fff2f6","#ffcade"],
  ["Lavender Crown","#62247e","#fcf4ff","#ecd3ff"],
  ["Peach Castle","#9e3047","#fff6ef","#ffd6c6"],
  ["Ruby Bow","#830e51","#fff5fa","#ffcade"]
] as const;

function frame(cover:boolean,ink:string,paper:string,tint:string){
  const w=cover?808:900,h=cover?1156:450;
  const panel=cover
    ? '<rect x="42" y="717" width="724" height="404" rx="36"/><rect x="55" y="730" width="698" height="378" rx="29"/>'
    : '<rect x="453" y="24" width="425" height="402" rx="32"/>';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="gold"><stop stop-color="#b57424"/><stop offset=".45" stop-color="#fff3bb"/><stop offset="1" stop-color="#ce8834"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="${tint}"/>
    <rect x="8" y="8" width="${w-16}" height="${h-16}" rx="25" fill="${ink}" stroke="url(#gold)" stroke-width="6"/>
    <g fill="${paper}" stroke="url(#gold)" stroke-width="4">${panel}</g>
    ${cover?'<rect x="49" y="26" width="710" height="710" fill="none" stroke="url(#gold)" stroke-width="8"/>':'<rect x="19" y="22" width="407" height="407" fill="none" stroke="url(#gold)" stroke-width="7"/>'}
    <g transform="translate(${cover?404:665} ${cover?830:116})">
      <rect x="${cover?-305:-191}" y="${cover?-32:-44}" width="${cover?610:382}" height="${cover?64:88}" rx="31" fill="${tint}"/>
      <path transform="translate(${cover?-285:0} 0)" d="M-16 -43L-22 -65L-9 -55L0 -72L9 -55L22 -65L16 -43Z" fill="url(#gold)" stroke="#bc7528" stroke-width="2"/>
    </g></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

export const princessAssets:Record<string,string>={};
export const princessTemplates=themes.flatMap(([name,ink,paper,tint],i)=>{
  const assetId="princess-"+i;
  princessAssets[assetId]="/stickers/"+assetId+".png";
  return [false,true].map((cover):StickerTemplate=>{
    const id=assetId+(cover?"-cover":"-label");
    princessAssets[id]=frame(cover,ink,paper,tint);
    function field(key:TextElement["field"],y:number,size:number,height:number,label?:string,x=50,width=76):TextElement {
      return {id:id+"-"+(label??key),field:key,customLabel:label,visible:!label,text:"",
        x:cover?x:74,y,width:cover?width:41,height,fontFamily:"Nunito",sinhalaFontFamily:"Noto Sans Sinhala",
        fontSize:size,color:key==="name"||key==="subject"?ink:"#482439",bold:key!=="custom",
        align:"center",wrap:false,rotation:0,lineHeight:1.15,letterSpacing:0};
    }
    return {id,name:name+(cover?" · A4":""),kind:cover?"cover":"sticker",labelMode:"full",
      widthMm:cover?202:90,heightMm:cover?289:45,layout:cover?"cover":"split",
      background:paper,backgroundAssetId:id,borderWidth:0,borderColor:ink,borderStyle:"solid",accent:ink,
      radius:cover?0:12,decoration:"",favourite:false,createdAt:0,updatedAt:0,
      images:[{id:id+"-art",assetId,x:cover?50:24.75,y:cover?32.96:50,width:cover?86.6:44.3,rotation:0}],
      texts:cover?[
        field("subject",71.8,38,5.1),field("name",78,36,5.4),field("grade",83.2,28,4.5),field("school",88,26,4.3),
        field("custom",66,21,3.3,"Book title",50,55),
        field("custom",92.9,16,3.3,"Teacher",30,32),field("custom",92.9,16,3.3,"Year",54,15),
        field("custom",92.9,16,3.3,"Index number",73,22)
      ]:[field("subject",25.8,22,17),field("name",47,21,18),field("grade",65,17,15),field("school",82,16,15)]};
  });
});
