export const READER_CODE_LIMIT=20000;
export const READER_OVERRIDE_LIMIT=20;
export const READER_COLORS=["background","panel","accent","accentSoft","text","muted"] as const;
type ColorKey=typeof READER_COLORS[number];
export type ReaderDesign={mode:"standard"|"css"|"custom";colors:Partial<Record<ColorKey,string>>;font:"inherit"|"serif"|"sans"|"mono";fontSize:number;lineHeight:number;paragraphSpacing:number;width:number;rail:"left"|"right"|"top"|"hidden";dropCap:boolean;separator:"inherit"|"none"|"diamond"|"line"|"ornate";html:string;css:string};
export type ReaderDesignSet={base?:ReaderDesign;overrides:Record<string,ReaderDesign>};
export const READER_STARTER_HTML='<main class="edition"><aside><p>{{story.title}}</p><h1>{{chapter.title}}</h1><a href="{{story.url}}">Volver a la obra</a></aside><article>\n{{content}}\n</article></main>';
export const READER_STARTER_CSS='.edition{max-width:1000px;margin:auto;padding:2rem;display:grid;grid-template-columns:14rem minmax(0,1fr);gap:2rem} aside{border-right:1px solid var(--story-accent);padding:1rem} article{min-width:0} @media(max-width:700px){.edition{grid-template-columns:1fr}aside{border-right:0;border-bottom:1px solid var(--story-accent)}}';
const record=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
function choose<T extends string>(v:unknown,values:readonly T[],fallback:T):T{return typeof v==="string"&&values.includes(v as T)?v as T:fallback}
function bound(v:unknown,min:number,max:number,fallback:number){return typeof v==="number"&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback}
export function readerCodeError(html:string,css:string):string|null{
 if(html.length>READER_CODE_LIMIT||css.length>READER_CODE_LIMIT)return "HTML/CSS excede el límite de 20.000 caracteres.";
 if((html.match(/\{\{content\}\}/g)||[]).length!==1||!/>\s*\{\{content\}\}\s*</.test(html))return "Incluye {{content}} exactamente una vez como contenido de un elemento.";
 if(/<\s*\/?\s*(script|iframe|object|embed|form|input|button|textarea|select|link|base|meta|style)\b|\son[a-z0-9_-]+\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|data-reader-mount/i.test(html))return "HTML activo o reservado no permitido.";
 return readerCssError(css);
}
export function readerCssError(css:string):string|null{
 if(css.length>READER_CODE_LIMIT)return "CSS excede el límite de 20.000 caracteres.";
 if(/@import\b|javascript\s*:|vbscript\s*:|expression\s*\(|-moz-binding\s*:|<\/style|url\s*\(\s*['"]?\s*data\s*:\s*text\/html/i.test(css))return "CSS no permitido.";
 return null;
}
export function normalizeReaderDesign(value:unknown):ReaderDesign{
 const v=record(value),colors:ReaderDesign["colors"]={};const raw=record(v.colors);
 for(const k of READER_COLORS){const c=raw[k];if(typeof c==="string"&&/^#[0-9a-f]{6}$/i.test(c))colors[k]=c;}
 const html=typeof v.html==="string"?v.html.slice(0,READER_CODE_LIMIT):"",css=typeof v.css==="string"?v.css.slice(0,READER_CODE_LIMIT):"";
 return {mode:v.mode==="custom"&&!readerCodeError(html,css)?"custom":v.mode==="css"&&!readerCssError(css)?"css":"standard",colors,font:choose(v.font,["inherit","serif","sans","mono"],"inherit"),fontSize:bound(v.fontSize,14,30,19),lineHeight:bound(v.lineHeight,1.35,2.4,1.85),paragraphSpacing:bound(v.paragraphSpacing,.4,2,1.15),width:Math.round(bound(v.width,40,100,68)),rail:choose(v.rail,["left","right","top","hidden"],"left"),dropCap:v.dropCap===true,separator:choose(v.separator,["inherit","none","diamond","line","ornate"],"inherit"),html,css};
}
export function normalizeReaderDesignSet(value:unknown):ReaderDesignSet{
 const v=record(value),overrides:Record<string,ReaderDesign>={};
 for(const [id,d] of Object.entries(record(v.overrides)).slice(0,READER_OVERRIDE_LIMIT)){if(/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&!["__proto__","constructor","prototype"].includes(id))overrides[id]=normalizeReaderDesign(d)}
 return {...(v.base!==undefined?{base:normalizeReaderDesign(v.base)}:{}),overrides};
}
export function resolveReaderDesign(value:unknown,chapterId:string):ReaderDesign|undefined{
 const set=normalizeReaderDesignSet(value);return Object.hasOwn(set.overrides,chapterId)?set.overrides[chapterId]:set.base;
}
