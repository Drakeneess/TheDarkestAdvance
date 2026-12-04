import type {ReaderDesign} from "./reader-design";
export const READER_CSS_EXAMPLE = `/* Estilos de la edición, no del sitio institucional */
.reader-rail {
  background: #241a13;
  border-color: #a77c49;
}
.reader-reading-area {
  background: #1b1510;
}
.reader-manuscript {
  color: #f1e4d0;
  font-family: Georgia, serif;
}
.reader-manuscript p {
  margin-bottom: 1.2em;
}
@media (max-width: 700px) {
  .reader-rail { padding: 1rem; }
}`;
export const READER_CSS_SELECTORS=[".reader-shell",".reader-rail",".reader-local-nav",".reader-story-title",".reader-chapter-number",".reader-chapter-title",".reader-reading-area",".reader-manuscript",".reader-content",".reader-content p",".reader-content h2",".reader-page-rule"] as const;
export function readerCssTemplate(design:ReaderDesign){
 const rule=design.separator==="none"||design.separator==="inherit"?"":'<div class="reader-page-rule" data-separator="'+design.separator+'" aria-hidden="true"><span></span></div>';
 return '<main class="reader-shell" data-reader-rail="'+design.rail+'" data-reader-drop-cap="'+design.dropCap+'"><aside class="reader-rail"><nav class="reader-local-nav"><a href="/">Volver al Códice</a><a href="{{story.url}}">Volver a la obra</a></nav><div class="reader-rail-meta"><p class="reader-kicker">Historia</p><p class="reader-story-title">{{story.title}}</p><hr><p class="reader-kicker">Capítulo</p><p class="reader-chapter-number">{{chapter.number}}</p><p class="reader-chapter-title">{{chapter.title}}</p></div></aside><section class="reader-reading-area"><header class="reader-shell-header">{{story.title}} / {{chapter.title}}</header><div class="reader-manuscript">'+rule+'<article class="reader-prose-column">{{content}}</article>'+rule+'</div></section></main>';
}
export const READER_CSS_BASE=`
.reader-shell{display:grid;grid-template-columns:clamp(12rem,20vw,17rem) minmax(0,1fr);min-height:100vh;border:1px solid var(--story-accent);background:var(--story-bg)}
.reader-rail{padding:clamp(1rem,3vw,2rem);border-right:1px solid var(--story-accent);background:var(--story-bg);color:var(--story-text);position:sticky;top:0;align-self:start;min-width:0;max-height:100vh;overflow:auto}
.reader-local-nav{display:grid;gap:.8rem;font-size:.85rem}.reader-local-nav a{text-decoration:none}.reader-rail-meta{margin-top:2rem}.reader-kicker{font-size:.68rem;letter-spacing:.15em;text-transform:uppercase;color:var(--story-muted)}.reader-story-title,.reader-chapter-title,.reader-chapter-number{font-family:var(--story-display-font,Georgia,serif);overflow-wrap:anywhere}.reader-story-title{font-size:1.7rem}.reader-chapter-number{font-size:2.5rem;color:var(--story-accent-soft)}.reader-rail hr{border:0;border-top:1px solid var(--story-accent)}
.reader-reading-area{min-width:0;background:var(--story-panel);color:var(--story-text)}.reader-shell-header{display:none;padding:.8rem 1rem;border-bottom:1px solid var(--story-accent);color:var(--story-muted);font-size:.8rem}
.reader-manuscript{max-width:var(--reader-line-width,68ch);margin:0 auto;padding:clamp(1rem,4vw,3rem);box-sizing:content-box;overflow-wrap:anywhere;font-size:var(--reader-font-size,19px);line-height:var(--reader-line-height,1.85)}
.reader-manuscript .reader-content{color:inherit;font-family:inherit;padding:0;max-width:100%;}.reader-page-rule{display:flex;align-items:center;gap:.5rem;width:min(100%,16rem);margin:0 auto 1.5rem;color:var(--story-accent-soft)}.reader-page-rule:before,.reader-page-rule:after{content:"";height:1px;background:currentColor;opacity:.5;flex:1}.reader-page-rule[data-separator="diamond"] span,.reader-page-rule[data-separator="ornate"] span{width:.45rem;height:.45rem;background:currentColor;transform:rotate(45deg)}.reader-page-rule[data-separator="ornate"]{border-block:1px solid color-mix(in srgb,currentColor 30%,transparent);padding-block:.3rem}
.reader-shell[data-reader-rail="right"]{grid-template-columns:minmax(0,1fr) clamp(12rem,20vw,17rem)}.reader-shell[data-reader-rail="right"] .reader-rail{grid-column:2;grid-row:1;border-left:1px solid var(--story-accent);border-right:0}.reader-shell[data-reader-rail="right"] .reader-reading-area{grid-column:1;grid-row:1}
.reader-shell[data-reader-rail="top"],.reader-shell[data-reader-rail="hidden"]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}.reader-shell[data-reader-rail="top"] .reader-rail,.reader-shell[data-reader-rail="hidden"] .reader-rail{position:static;border-right:0;border-bottom:1px solid var(--story-accent);padding:.75rem 1rem}.reader-shell[data-reader-rail="top"] .reader-rail-meta,.reader-shell[data-reader-rail="hidden"] .reader-rail-meta{display:none}.reader-shell[data-reader-rail="top"] .reader-local-nav,.reader-shell[data-reader-rail="hidden"] .reader-local-nav{display:flex;justify-content:space-between;flex-wrap:wrap}.reader-shell[data-reader-rail="top"] .reader-shell-header,.reader-shell[data-reader-rail="hidden"] .reader-shell-header{display:block}
@media(max-width:700px){.reader-shell,.reader-shell[data-reader-rail="right"]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}.reader-shell .reader-rail,.reader-shell[data-reader-rail="right"] .reader-rail{position:static;grid-column:1;grid-row:1;border-right:0;border-left:0;border-bottom:1px solid var(--story-accent);padding:.8rem 1rem}.reader-shell .reader-reading-area,.reader-shell[data-reader-rail="right"] .reader-reading-area{grid-column:1;grid-row:2}.reader-rail-meta{display:none}.reader-local-nav{display:flex;justify-content:space-between;flex-wrap:wrap}.reader-shell-header{display:block}.reader-manuscript{padding:1.25rem}}
`;
