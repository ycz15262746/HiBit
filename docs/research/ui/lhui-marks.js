/* LHUI · optional typographic furniture, independent of button state.
 * Both workbenches and exported frames use the same measured line boxes.
 * The source strings never contain substitute punctuation or icon fonts. */
;(function(root){
'use strict';
const modes=['none','left','right','pair'];
const mode=s=>modes.includes(s)?s:'none';
const hex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:'';
const pct=(x,min,max)=>{const v=typeof x==='number'?x:typeof x==='string'&&x.trim()?Number(x):100;
 return Number.isFinite(v)?Math.round(Math.max(min,Math.min(max,v))):100;};
const n=x=>+x.toFixed(4),coral='#f55e77';
function normalize(input){
 const p=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
 return {title:mode(p.title),subtitle:mode(p.subtitle),lines:Array.isArray(p.lines)?Array.from(p.lines.slice(0,1201),mode):[],
   size:pct(p.size,65,135),spacing:pct(p.spacing,50,220),anchor:p.anchor==='lane'?'lane':'word',
   tint:p.tint==='theme'?'theme':hex(p.tint)||'coral'};
}
function scope(m={}){
 const frame=m.kind==='PANEL',card=m.kind==='STATUS',item=m.kind==='ITEM',tag=item||m.kind==='ZONE';
 const signal=item&&m.mode==='short'&&m.tagStyle!=='system'&&
  (m.tagStyle==='map'||m.tagStyle==='signal'||m.overlay==='deny')&&!['ring','connect'].includes(m.overlay);
 return {title:frame||card||tag,subtitle:frame||card||signal,lines:frame?'body':card||tag&&m.mode!=='short'?'rows':''};
}
// A single unit has two disjoint silhouettes. The air between the cut elbow
// and its smaller diamond survives at text sizes, unlike a Unicode arrow.
const shape='<path data-part="chevron" d="M8.5 -22H14L36 0 14 22H8.5V13.5L22 0 8.5 -13.5Z"/>'+
            '<path data-part="diamond" d="M0 0L8 -8 16 0 8 8Z"/>';
function icon(variant,tint=coral){
 const sides=mode(variant),left=sides==='left'||sides==='pair',right=sides==='right'||sides==='pair';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 114 52" width="36" height="17" aria-hidden="true" fill="'+(hex(tint)||coral)+'">'+
 (left?'<g transform="translate(39 26) scale(-1 1)">'+shape+'</g>':'')+
 (right?'<g transform="translate(75 26)">'+shape+'</g>':'')+'</svg>';
}
// Leave normal box coordinates intact. Rail stops, bullets, image columns
// and dividers are attached to the original column, never to the shrunken ink.
function box(m,key,make,len,args){
 const p=m.marks,side=typeof key==='number'?p.lines[key]:p[key];
 if(!side||side==='none'||!String(args[0]).trim())return make(...args);
 const left=side!=='right',right=side!=='left',count=left&&right?2:1;
 const w=args[3],min=args[5]??args[4];
 const room=Math.max(0,w-Math.min(w*.65,Math.max(9,min+3.25)))/count;
 if(room<2.8)return make(...args);
 const slot=fs=>{
   const h=fs*.96*p.size/100;
   const gap=Math.max(1.6,fs*.215*p.spacing/100),need=h*36/44+gap+.6;
   const k=Math.min(1,room/need);
   return {pad:n(need*k),height:n(h*k),gap:n(gap*k)};
 };
 // Solve font and both end reserves together: a long title should not drop
 // to two lines just because the initial, unconstrained title size was large.
 let fs=args[4];
 if(min<fs){
   const natural=make(...args),units=Math.max(1,len(args[0],1,natural.family));
   let lo=min,hi=fs;
   for(let i=0;i<13;i++){
    const test=(lo+hi)/2;
    if(units*test+3+count*slot(test).pad<=w)lo=test;else hi=test;
   }
   fs=lo;
 }
 const pad=slot(fs).pad,inner=args.slice();
 inner[3]=w-count*pad;
 const b=make(...inner),actual=slot(b.font);
 const keyName=typeof key==='number'?'lines.'+key:key;
 b.mark={slot:keyName,left:left?pad:0,right:right?pad:0,inner:b.w,
   height:Math.min(actual.height,slot(fs).height),gap:Math.min(actual.gap,slot(fs).gap)};
 // Give an enlarged mark real leading rather than capping the size knob
 // silently or allowing its top and bottom to touch neighbouring lines.
 if(b.mark.height+1.25>b.lineHeight){
   b.lineHeight=Math.ceil((b.mark.height+1.25)*100)/100;
   b.h=Math.round(b.lineHeight*b.lines.length*100)/100;
 }
 b.w=Math.round(w*100)/100;
 return b;
}
// A bracket pair belongs to an authored line, not every wrap fragment.
// The first and last nonblank ink runs own its two ends.
function draw(a,b,runs,bounds){
 if(!runs.length)return '';
 const mark=b.mark,config=a.m.marks;
 const ink=config.tint==='theme'?a.c.accent:hex(config.tint)||coral;
 const id=a.id+'-text-mark';
 if(!a.defs.includes('id="'+id+'"'))a.defs+='<filter id="'+id+'" x="-16%" y="-16%" width="132%" height="132%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation=".86"/></filter>';
 const k=mark.height/44;
 function end(line,side){
   const dir=side==='left'?-1:1;
   // Optional four-em lane: short category names share a column stop;
   // longer labels and narrower columns still use the measured line width.
   const spare=config.anchor==='lane'?Math.max(0,Math.min(b.w,b.font*4)-line.w):0;
   const offset=b.align==='center'?.5:b.align==='right'?1:0;
   const edge=dir<0?Math.max(b.x,line.x-spare*offset):Math.min(b.x+b.w,line.x+line.w+spare*(1-offset));
   const x=edge+dir*mark.gap;
   if(bounds){
    if(dir<0)bounds.l=Math.min(bounds.l,x-36*k);else bounds.r=Math.max(bounds.r,x+36*k);
    // If this word is itself a button, its dark state cue follows the outer
    // slope as a narrow lip. It sits behind, never replaces, the red glyph.
    const lip=Math.min(4.6,Math.max(2.25,mark.height*.164));
    const point=(u,v,w)=>[x+dir*(u*k+w),line.y+v*k];
    bounds[side]=[point(14,-22,-.65),point(36,0,-.65),point(14,22,-.65),
      point(14,22,lip),point(36,0,lip),point(14,-22,lip)];
   }
   return '<g data-role="text-mark" data-slot="'+mark.slot+'" data-side="'+side+'" aria-hidden="true" pointer-events="none" fill="'+ink+'" fill-opacity="1" stroke="none" transform="translate('+n(x)+' '+n(line.y)+') scale('+n(dir*k)+' '+n(k)+')" filter="url(#'+id+')">'+shape+'</g>';
 }
 return (mark.left?end(runs[0],'left'):'')+(mark.right?end(runs[runs.length-1],'right'):'');
}
const api=Object.freeze({normalize,scope,icon,box,draw});
root.LHMarks=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
