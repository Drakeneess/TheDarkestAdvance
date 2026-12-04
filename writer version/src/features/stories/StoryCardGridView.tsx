import type { CSSProperties } from "react";
import type { StoryCardGrid, StoryCardSlotKey } from "../../domain/story-profile";

type GridValues = Partial<Record<StoryCardSlotKey, string>>;
export function StoryCardGridView({grid,values,imageOpacity=1}:{grid:StoryCardGrid;values:GridValues;imageOpacity?:number}){
 return <div style={{display:"grid",gridTemplateColumns:"repeat(12,minmax(0,1fr))",gridTemplateRows:"repeat(12,minmax(0,1fr))",minHeight:grid.minHeight,gap:grid.gap,padding:grid.padding,position:"relative",isolation:"isolate",flex:1}}>
 {grid.slots.map(slot=>{
 const value=values[slot.key];if(!value)return null;
 const media=slot.key==="art"||slot.key==="logo";
 const style:CSSProperties={gridColumn:slot.x+" / span "+slot.w,gridRow:slot.y+" / span "+slot.h,zIndex:slot.layer,minWidth:0,minHeight:0,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:slot.align==="start"?"flex-start":slot.align==="end"?"flex-end":"center",textAlign:slot.align,fontSize:slot.size,lineHeight:1.18,overflowWrap:"anywhere",color:slot.color??(slot.key==="description"||slot.key==="metadata"?"var(--story-muted)":"var(--story-text)"),background:slot.background??undefined,opacity:slot.opacity,fontFamily:slot.key==="title"?"var(--story-display-font,Georgia,serif)":"var(--story-body-font,system-ui,sans-serif)"};
 return <div key={slot.key} data-card-slot={slot.key} style={style}>{media?<img src={value} alt="" loading="lazy" decoding="async" style={{width:"100%",height:"100%",objectFit:slot.key==="logo"?"contain":slot.fit,opacity:slot.key==="art"?imageOpacity:1}}/>:slot.key==="title"?<h2 style={{fontSize:"inherit",fontWeight:600}}>{value}</h2>:<span>{value}</span>}</div>
 })}</div>;
}
