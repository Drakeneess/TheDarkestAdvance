import {useState,useMemo} from "react"
import type {Story} from "../../domain/models"
import {chapters} from "../../data/database"
import {isActive} from "../../domain/sync-metadata"
import {READER_COLORS,READER_CODE_LIMIT,READER_OVERRIDE_LIMIT,READER_STARTER_HTML,READER_STARTER_CSS,normalizeReaderDesign,normalizeReaderDesignSet,readerCodeError,type ReaderDesign} from "../../domain/reader-design"
import {updateStoryReaderDesign} from "./stories.service"
import {StoryPublicationControls} from "../publishing/StoryPublicationControls"
import "../../styles/reader-design.css"

const escape=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
export function ReaderDesignEditor({story}:{story:Story}){
 const [set,changeSet]=useState(()=>normalizeReaderDesignSet(story.layout?.readerDesign))
 const [target,selectTarget]=useState("")
 const [mobile,setMobile]=useState(false)
 const [message,setMessage]=useState("")
 const [dirty,setDirty]=useState(false)
 const list=useMemo(()=>chapters.find({storyId:story.id},{reactive:false,sort:{order:1}}).fetch().filter(isActive),[story.id])
 const current=set.overrides[target]??set.base??normalizeReaderDesign({})
 const enabled=target?Object.hasOwn(set.overrides,target):Boolean(set.base)
 const change=(next:ReaderDesign)=>{changeSet(s=>target?{...s,overrides:{...s.overrides,[target]:next}}:{...s,base:next});setDirty(true);setMessage("")}
 const clear=()=>{changeSet(s=>{if(!target)return {overrides:s.overrides};const overrides={...s.overrides};delete overrides[target];return {...s,overrides}});setDirty(true);setMessage("")}
 const invalid=current.mode==="custom"?readerCodeError(current.html,current.css):null
 const selected=list.find(c=>c.id===target)
 const colors={background:story.visuals.background||"#08080b",panel:story.visuals.panel||"#101014",accent:story.visuals.accent||"#812638",accentSoft:story.visuals.accentSoft||"#c1afb4",text:story.visuals.text||"#eeeae8",muted:story.visuals.muted||"#c1b9bc",...current.colors}
 const font=current.font==="inherit"?story.visuals.bodyFontKey:current.font
 const family=font==="mono"?"monospace":font==="sans"?"system-ui":"Georgia,serif"
 const title=selected?.title||"Capítulo de ejemplo"
 const sample=selected?.draftContent?.trim()||"Una página de muestra.\n\nEl texto real del capítulo se insertará automáticamente al publicar."
 const text=sample.slice(0,3500).split(/\n\s*\n/).map(p=>"<p>"+escape(p)+"</p>").join("")
 const vars=Object.entries(colors).filter(([,v])=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)).map(([k,v])=>"--story-"+({background:"bg",accentSoft:"accent-soft"}[k as "background"|"accentSoft"]||k)+":"+v).join(";")
 const markup=current.mode==="custom"&&!invalid?current.html.replace(/\{\{(?:story\.title|chapter\.title|chapter\.number|story\.url|content)\}\}/g,k=>k==="{{content}}"?"<div class='reader-content'>"+text+"</div>":escape(k==="{{story.title}}"?story.title:k==="{{chapter.title}}"?title:k==="{{chapter.number}}"?String(selected?.order||1):"#")):`<main class="sample ${current.rail}"><aside><p>${escape(story.title)}</p><h2>${escape(title)}</h2></aside><article class="reader-content">${current.separator!=="none"?"<hr>":""}${text}</article></main>`
 const doc=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'none';connect-src 'none';style-src 'unsafe-inline';img-src https: http: data:;font-src https: http: data:;form-action 'none';base-uri 'none'"><style>*{box-sizing:border-box}body{${vars};margin:0;background:var(--story-bg);color:var(--story-text);font-family:${family}}.sample{display:grid;grid-template-columns:12rem minmax(0,1fr);min-height:100vh;background:var(--story-panel)}.sample.right{grid-template-columns:minmax(0,1fr) 12rem}.sample.right aside{grid-column:2;grid-row:1}.sample.right article{grid-column:1;grid-row:1}.sample.top,.sample.hidden{grid-template-columns:1fr}.sample.hidden aside{display:none}aside{padding:1rem;background:var(--story-bg);color:var(--story-accent-soft)}.reader-content{max-width:${current.width}ch;margin:auto;padding:1.5rem;font-size:${current.fontSize}px;line-height:${current.lineHeight};overflow-wrap:anywhere}.reader-content p{margin:0 0 ${current.paragraphSpacing}em} ${current.dropCap?".reader-content>p:first-child::first-letter{float:left;font-size:3em;line-height:1;color:var(--story-accent-soft);margin-right:.12em}":""}hr{border:0;border-top:1px solid var(--story-accent);margin:0 0 1.5rem}@media(max-width:600px){.sample,.sample.right{grid-template-columns:1fr}.sample.right aside,.sample.right article{grid-column:auto;grid-row:auto}}${current.mode==="custom"&&!invalid?current.css.replace(/<\/style/gi,""):""}</style></head><body>${markup}</body></html>`
 function save(){const designs=[set.base,...Object.values(set.overrides)].filter((d):d is ReaderDesign=>!!d);if(designs.some(d=>(d.mode==="custom"&&readerCodeError(d.html,d.css))||Object.values(d.colors).some(c=>c&&!/^#[0-9a-f]{6}$/i.test(c)))){setMessage("Corrige el HTML/CSS o los colores de todos los diseños antes de guardar.");return}updateStoryReaderDesign(story,set);setDirty(false);setMessage("Diseño guardado localmente. Publica la historia para actualizar Codex.")}
 return <div className="reader-design-editor"><div className="reader-design-controls"><h3>Diseño del lector</h3><label>Ámbito<select value={target} onChange={e=>selectTarget(e.target.value)}><option value="">Toda la historia</option>{list.map(c=><option key={c.id} value={c.id}>{c.order} · {c.title}{Object.hasOwn(set.overrides,c.id)?" (override)":""}</option>)}</select></label>
 <p>{target?"El capítulo hereda el diseño de la historia hasta activar un override completo.":"Sin diseño explícito se conserva el lector de Codex."}</p>
 {!enabled?<button type="button" disabled={!!target&&Object.keys(set.overrides).length>=READER_OVERRIDE_LIMIT} onClick={()=>change({...current})}>Activar {target?"override":"diseño"}</button>:<><button type="button" onClick={clear}>Restablecer herencia</button>
 <label>Modo<select value={current.mode} onChange={e=>change({...current,mode:e.target.value as ReaderDesign["mode"],html:current.html||READER_STARTER_HTML,css:current.css||READER_STARTER_CSS})}><option value="standard">Lector configurable</option><option value="custom">HTML + CSS aislado</option></select></label>
 <div className="reader-design-fields">{READER_COLORS.map(k=><label key={k}>{k}<input placeholder={colors[k]} value={current.colors[k]||""} maxLength={7} onChange={e=>change({...current,colors:{...current.colors,[k]:e.target.value}})}/></label>)}
 <label>Fuente<select value={current.font} onChange={e=>change({...current,font:e.target.value as ReaderDesign["font"]})}>{["inherit","serif","sans","mono"].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Barra lateral<select value={current.rail} onChange={e=>change({...current,rail:e.target.value as ReaderDesign["rail"]})}>{["left","right","top","hidden"].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Separador<select value={current.separator} onChange={e=>change({...current,separator:e.target.value as ReaderDesign["separator"]})}>{["inherit","none","diamond","line","ornate"].map(v=><option key={v}>{v}</option>)}</select></label>
 {([["fontSize",14,30,1],["lineHeight",1.35,2.4,.05],["paragraphSpacing",.4,2,.05],["width",40,100,1]] as const).map(([k,min,max,step])=><label key={k}>{k} · {current[k]}<input type="range" min={min} max={max} step={step} value={current[k]} onChange={e=>change({...current,[k]:Number(e.target.value)})}/></label>)}
 <label><input type="checkbox" checked={current.dropCap} onChange={e=>change({...current,dropCap:e.target.checked})}/> Capitular</label></div>
 {current.mode==="custom"&&<><p>HTML: usa {"{{content}}"} una vez dentro de un elemento. Otros tokens: {"{{story.title}}"}, {"{{chapter.title}}"}, {"{{chapter.number}}"}, {"{{story.url}}"}. Sin JavaScript.</p><label>HTML<textarea rows={9} maxLength={READER_CODE_LIMIT} value={current.html} onChange={e=>change({...current,html:e.target.value})}/></label><label>CSS<textarea rows={9} maxLength={READER_CODE_LIMIT} value={current.css} onChange={e=>change({...current,css:e.target.value})}/></label>{invalid&&<p role="alert">{invalid}</p>}</>}
 </>}<button type="button" disabled={!dirty||!!invalid||Object.values(current.colors).some(c=>c&&!/^#[0-9a-f]{6}$/i.test(c))} onClick={save}>Guardar diseño del lector</button><p role="status">{message|| (dirty?"Cambios sin guardar":"Sin cambios pendientes")}</p>{!dirty&&<StoryPublicationControls story={story}/>}</div>
 <section className="reader-design-preview"><h3>Vista previa del lector</h3><button type="button" onClick={()=>setMobile(false)} aria-pressed={!mobile}>Escritorio</button> <button type="button" onClick={()=>setMobile(true)} aria-pressed={mobile}>Móvil</button><iframe title="Vista previa del lector" sandbox="" srcDoc={doc} style={{width:mobile?"min(100%,390px)":"100%"}}/><small>Previsualización aproximada; el Codex procesa el MDX real. La barra, ancho y separadores del modo HTML/CSS dependen de su plantilla.</small></section></div>
}
