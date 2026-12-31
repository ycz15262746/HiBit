/* LHUI V11 · ITEM variants. The parent command and the scrollable roster
   have independent bounds; a row's index always points into the full model.
   Geometry is shared by studio, still SVG, PNG and transparent sequences. */
;(function(root){
'use strict';
const friends=m=>m.mode==='list'&&m.rowStyle==='friends'&&['ITEM','ZONE'].includes(m.kind);
const quest=m=>m.kind==='ITEM'&&m.mode==='list'&&m.template==='questitem'&&['compact','auto'].includes(m.rowStyle);
const handles=m=>friends(m)||quest(m);
const pageSize=m=>Math.max(1,Math.min(24,m.friendRows||4));
const hasEntry=m=>friends(m)&&!!m.title.trim();
function place(g,rows,end){
 const delta=end-g.body.end;
 g.rows=rows;g.choices=false;g.body.end=end;g.bottom+=delta;g.height+=delta;g.footer.y+=delta;
 return g;
}
function questLayout(g,m,h){
 const b=g.body,L=b.left,R=b.right,W=R-L;
 const unit=h.clamp(W/435,.77,1.13),marker=h.clamp(.052*W,15,25);
 const bullet=marker+13,begin=L+bullet+23,right=R-marker-19;
 const avail=right-begin;
 const widest=Math.max(0,...m.rows.map(r=>h.len(r.value,18*unit,h.sans)));
 const col=Math.min(avail*.37,Math.max(39,widest+6));
 const rows=[];let y=b.y+3;
 for(const [dataIndex,rec] of m.rows.entries()){
  const label=h.markBox(m,dataIndex,rec.label,begin,y,avail-(rec.value?col+17:0),21.3*unit,14.25,'left',h.serif,1.19);
  const value=h.box(rec.value,right-col,y,col,18*unit,12,'right',h.sans,1.2);
  const height=Math.ceil(Math.max(41*unit,34,label.h+13,rec.value?value.h+13:0));
  h.center(label,y,height);h.center(value,y,height);
  rows.push({y,h:height,dataIndex,label,value,marker,bullet:true,indent:bullet,unit});
  y+=height;
 }
 return place(g,rows,Math.max(b.y+52,y+3));
}
function splitPresence(s){
 const match=s.trim().match(/^(?:(.*?)\s*[\/／]\s*)?(log[\s_-]*(?:in|on|off|out)|online|offline|在线|离线|線上|離線|ログイン|ログアウト)$/i);
 if(match)return {guild:(match[1]||'').trim(),active:!/(off|out|离线|離線|アウト)/i.test(match[2]),status:''};
 // Preserve nonstandard text: an optional slash separates guild and free status.
 const sep=s.search(/[\/／]/);
 return {guild:(sep<0?s:s.slice(0,sep)).trim(),active:null,status:sep<0?'':s.slice(sep+1).trim()};
}
function flipPresence(s){
 const v=splitPresence(s);
 if(v.active===null)return null;
 const next=v.active?'LOG-OFF':'LOG-IN';
 return (v.guild?v.guild+' / ':'')+next;
}
function entryLayout(g,m,h){
 if(!hasEntry(m))return;
 const W=g.width,cut=25,tip=Math.floor(Math.min(W-20,Math.max(W*.8,312)));
 const edge=5.1,iconX=50,labelX=g.badge?133:104,room=tip-labelX-51;
 const title=h.markBox(m,'title',m.title,labelX,0,room,27,14,'center',h.serif,1.22);
 const H=Math.max(66,Math.ceil(title.h+21)),T=18,B=T+H,cy=(T+B)/2;
 h.center(title,T,H);
 const edgeA=[tip-cut,T],edgeB=[tip,T+cut];
 const outline=[[iconX,T],edgeA,edgeB,[tip,B-cut],[tip-cut,B],[iconX,B],[iconX-cut,B-cut],[iconX-cut,T+cut]];
 const close=m.close?h.midClose(edgeA,edgeB,11.3,edge):null;
 g.friendEntry={T,B,H,cy,tip,title,outline,edge,close,iconX};
 // Move the whole sheet, not its rows or its rail, under the retained command.
 const dy=g.badge?B+61+m.rails.top.offset-g.anchor.y:B+4-g.top;
 g.top+=dy;g.height+=dy;g.bottom+=dy;g.body.y+=dy;g.body.end+=dy;
 for(const p of [g.anchor,g.close,g.icon,g.footer,g.title])if(p)p.y+=dy;
 // The title belongs to the parent; the second badge belongs to the list.
 g.title={...g.title,lines:[],h:0};
}
function rosterLayout(g,m,h){
 entryLayout(g,m,h);
 const b=g.body,W=b.right-b.left,unit=h.clamp(W/350,.72,1.12);
 const narrow=W<250,inset=Math.round(20*unit+4),gap=narrow?5:10;
 const side=Math.max(67,Math.round(93*unit)),right=b.right-inset;
 const col=right-side,left=b.left+inset+5; 
 const records=m.rows.map((rec,dataIndex)=>{
  const {guild,active,status}=splitPresence(rec.value);
  const hasStatus=active!==null||!!status;
  const avail=(hasStatus?col-gap:right)-left;
  const lead=guild?h.box(guild,left+11,0,avail-22,16.9*unit,narrow?11.1:11.8,'left',h.serif,1.22):null;
  const label=h.markBox(m,dataIndex,rec.label,left+8,0,Math.max(15,avail-13),27.6*unit,narrow?12.9:15.3,'left',h.serif,1.19);
  const value=h.box(status,col+2,0,side-4,15.8*unit,11.6,'center',h.sans,1.2);
  const online=h.box('LOG-IN',col+10,0,side-20,16.9*unit,10,'center',h.sans,1.18);
  const offline=h.box('LOG-OFF',col+10,0,side-20,16.9*unit,10,'center',h.sans,1.18);
  const lh=label.h+(lead?lead.h+4:0),rh=active===null?value.h:online.h+offline.h+4;
  const height=Math.ceil(Math.max(66,84*unit,lh+24*unit,rh+24*unit));
  return {dataIndex,h:height,unit,label,lead,value,online,offline,active,lh,rh,section:false,special:true};
 });
 const count=pageSize(m),start=h.clamp(m.friendStart||0,0,Math.max(0,records.length-count));
 const shown=records.slice(start,start+count),total=rs=>rs.reduce((s,r)=>s+r.h,0);
 // Reserve the tallest *consecutive* page, not 24 rows or 4×the tallest row.
 // This keeps both enclosing rails still on page changes, even with user text.
 let contentH=0;
 for(let j=0;j<=Math.max(0,records.length-count);j++)contentH=Math.max(contentH,total(records.slice(j,j+count)));
 const extra=shown.length?(contentH-total(shown))/shown.length:0;
 let y=b.y+3;
 for(const r of shown){
  r.y=y;r.h+=extra;
  const l=y+(r.h-r.lh)/2,t=y+(r.h-r.rh)/2;
  if(r.lead)r.lead.y=l;
  r.label.y=l+(r.lead?r.lead.h+4:0);
  r.online.y=t;r.offline.y=t+r.online.h+4;h.center(r.value,y,r.h);
  y+=r.h;
 }
 place(g,shown,b.y+Math.max(56,contentH+6));
 // The retained command stays at its world position with its child closed,
 // including in transparent frame exports and re-open transitions.
 return g;
}
function enhance(g,m,h){
 if(friends(m))return rosterLayout(g,m,h);
 if(quest(m))return questLayout(g,m,h);
 return g;
}
function entry(a,h){
 const {g,m,c,t}=a,p=g.friendEntry;
 if(!p)return '';
 const {shell,tip,text,rim}=c,q=m.rails.top;
 const {T,B,H,cy,iconX:x,tip:r,edge,outline,title}=p;
 const outer=h.poly(outline),inner=h.poly(h.inset(outline,edge));
 const rail=q.color||c.rail,bright=h.mix(rail,c.accent,.31);
 const stroke=h.pts([[x,T+9],[r-29,T+9],[r-9,T+29],[r-9,B-29],[r-29,B-9],[x,B-9]]);
 const d=Math.min(8.6,H/6);
 const plate=h.surface?h.surface(a,{points:outline,gap:edge,key:'friend-head',
   beds:[{key:'top',d:stroke,w:5*q.thickness,nodes:[[r-29,cy,d],[r-15,cy,6.5]]}],kind:'tag'}):
   h.path(outer+inner,c.body,'data-role="outer-shell" fill-rule="evenodd" fill-opacity="'+h.n(m.bodyOpacity)+'"')+
    h.path(inner,shell,'data-role="inner-shell" fill-opacity="'+h.n(m.shellOpacity)+'"')+h.line(outer,rim,1.23,'data-role="rim" stroke-opacity=".72"');
 const track=h.line(stroke,rail,5*q.thickness)+h.line(stroke,bright,1.9*q.thickness)+
    h.path(h.dm(r-29,cy,d),shell)+h.ring(r-29,cy,d,d*.56,bright)+h.shift(r-15,cy,h.line('M-3 -6 3 0 -3 6',tip,3.45));
 const icon=h.path(h.dm(0,0,45),c.body,'fill-opacity="'+h.n(m.bodyOpacity)+'"')+h.line(h.dm(0,0,45),rim,1.2,'stroke-opacity=".68"')+
    h.path(h.dm(0,0,40.5),shell,'fill-opacity="'+h.n(m.shellOpacity)+'"')+h.ring(0,0,39,31,h.mix(rail,'#6af599',.51))+
    h.ring(0,0,30.4,29.6,c.rim,'opacity=".5"');
 // Separate clip id for two copies of a custom bitmap on the same canvas.
 const local={...a,id:a.id+'-entry',defs:''};
 const symbol=h.symbol(local,m.icon,34);a.defs+=local.defs;
 const interactive=a.interactive&&!a.baseOnly;
 const address=interactive?' data-friend-entry="" role="button" tabindex="0" aria-expanded="'+(!m.collapsed)+'" aria-label="'+h.esc((m.collapsed?'展开':'收起')+m.title)+'" style="cursor:pointer"':'';
 const tap=interactive?h.path(outer+h.dm(x,cy,45),'transparent','pointer-events="all"'):'';
 const ink=h.textBox(a,title,'friend-title',text,Math.min(10,title.w*.04));
 const badge=h.shift(x,cy,icon+symbol);
 const turn=h.phase(t,.056,.145),open=h.phase(t,.075,.222);
 const label=h.group('data-role="friend-command"'+address,
   h.fade(open,h.transform(x,cy,.16+.84*open,1,plate+track+ink))+
   h.fade(turn,h.transform(x,cy,turn,turn,badge))+tap);
 const close=p.close?h.dismiss({...a,g:{...g,close:p.close}},{label:'关闭好友入口和名单'}).replace('data-role="dismiss"','data-role="friend-exit"'):'';
 return h.group('data-role="friend-entry"',label+h.fade(open,close));
}
function focusGlow(a,h,body,key){
 const id=a.id+'-'+key;
 a.defs+='<filter id="'+id+'" x="-16%" y="-40%" width="132%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.15" result="halo"/><feMerge><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
 return h.group('filter="url(#'+id+')"',body);
}
function questRow(a,r,h,selected){
 const {c,g}=a,{left:l,right:b}=g.body,cy=r.y+.5*r.h;
 const x=l+r.marker,y=b-r.marker;
 const ink=selected?h.choicePaint(a).ink:h.mix(c.text,'#d9eccf',.26);
 let art='';
 if(selected){
  const half=r.h/2-5.7,p=Math.min(half-1,7.2);
  // Paired shoulders and *independent* small end diamonds. Nothing here
  // crosses the main straight brackets. The full row remains a hit target.
  const stroke=h.pts([[-3,-half-1.9],[-3,-p],[-3-p,0],[-3,p],[-3,half+1.9]]);
  const state=h.choicePaint(a);
  const ornament=h.line(stroke,state.hover,2.7)+h.ring(1,0,6.35,2.65,state.cue,h.cueBevel(a));
  const glints=h.shift(x,cy,ornament)+h.shift(y,cy,h.group('transform="scale(-1 1)"',ornament));
  art+=h.group('data-role="item-stops"',glints);
 }
 const size=Math.max(6.3,8.6*r.unit),dot=h.path('M'+h.n(l+r.indent-size/2)+' '+h.n(cy-size/2)+'h'+h.n(size)+'v'+h.n(size)+'h-'+h.n(size)+'Z',ink,'data-role="bullet"');
 const markHost={};
 const copy=dot+h.wordInk(a,r.label,'label',ink,Math.min(7,r.label.w*.028),{on:selected,max:7.3,markHost})+h.textBox(a,r.value,'value',ink);
 return art+(selected?focusGlow(a,h,copy,'item-lit'):copy)+(markHost.ink||'');
}
function chips(a,h,b,ink,mirror=false,selected=false){
 const width=Math.max(0,...b.lines.map(t=>Math.min(b.w-2,h.len(t,b.font,b.family))));
 if(!width)return '';
 const l=b.x+(b.align==='center'?(b.w-width)*.5:0),r=l+width,y=b.y+b.h*.5;
 const mark=h.path('M-2.7 -5.5 -6.5 0 -2.7 5.5 1.7 5.5 -1.6 0 1.7 -5.5Z',selected?h.choicePaint(a).cue:h.mix(ink,'#0060ab',.58),selected?h.cueBevel(a):'')+
    h.path(h.dm(1.35,0,2.95),ink);
 const pair=h.shift(l-6.8,y,mark)+h.shift(r+6.8,y,h.group('transform="scale(-1 1)"',mark));
 return h.group('data-role="'+(mirror?'presence-stops':'guild-stops')+'"',pair);
}
function friendRow(a,r,h,selected){
 const {c,m,g}=a,b=g.body,cy=r.y+r.h*.5;
 const u=r.unit,half=r.h*.5-5,step=8.5*u,side= Math.max(11,13*u);
 const L=b.left+side,R=b.right-side;
 const plate=h.poly([[L,cy-half],[R,cy-half],[R,cy-step],[R+step,cy],[R,cy+step],[R,cy+half],[L,cy+half],[L,cy+step],[L-step,cy],[L,cy-step]]);
 const passive=h.mix(c.body,'#001512',.61);
 const tint=passive;
 const edge=selected?h.choicePaint(a).hover:h.mix(m.rails.top.color||c.rail,c.accent,.25);
 const cap=selected?h.choicePaint(a).ink:h.mix(c.accent,'#84fac3',.21);
 let art=h.path(plate,tint,'data-role="friend-band" fill-opacity="'+h.n(.51*m.bodyOpacity)+'"')+
   h.line(plate,c.rim,.74,'stroke-opacity=".127"');
 const spine=h.pts([[0,-half+3.5],[0,-step],[-step,0],[0,step],[0,half-3.5]]);
 const arm=h.line(spine,edge,3.3)+h.line(spine,h.mix(edge,c.shell,.44),.92)+
   h.ring(0,-half,5.25,2.13,cap)+h.ring(0,half,5.25,2.13,cap)+
   h.line(h.pts([[-3.3,-step-1.3],[-step-4.6,0],[-3.3,step+1.3]]),c.tip,3.15)+
   h.ring(3.1,0,4.8,1.98,cap);
 const arms=h.shift(L,cy,arm)+h.shift(R,cy,h.group('transform="scale(-1 1)"',arm));
 art+=h.group('data-role="friend-stops"',selected?focusGlow(a,h,arms,'friend-lit'):arms);
 if(a.baseOnly)return art;
 const text=selected?h.choicePaint(a).ink:c.text,subInk=h.mix(c.text,c.rim,.45);
 const ink={inheritInk:r.active===false};
 const label=h.wordInk(a,r.label,'label',text,Math.min(9,r.label.w*.034),{on:selected,inheritInk:r.active===false&&!selected,max:6.4});
 const guild=r.lead?h.textBox(a,r.lead,'guild',subInk,0,ink):'';
 if(r.lead)art+=chips(a,h,r.lead,cap,false,selected);
 if(r.active===false){
  art+=h.group('data-role="offline" fill-opacity=".26" stroke="'+text+'" stroke-opacity=".49" stroke-width=".78"',guild+(selected?'':label));
  if(selected)art+=label;
 }else art+=guild+label;
 if(r.active===null)return art+h.textBox(a,r.value,'value',subInk);
 const live=r.active?r.online:r.offline,dimmed=r.active?r.offline:r.online;
 art+=chips(a,h,live,cap,true,selected)+h.textBox(a,live,'presence-on',text)+h.fade(.24,h.textBox(a,dimmed,'presence-dim',subInk));
 return art;
}
function row(a,r,i,h){
 const {m,g}=a,k=r.dataIndex,record=m.rows[k],isFriend=friends(m);
 const live=a.interactive&&!a.baseOnly,selected=m.selected===k&&!a.baseOnly;
 const draw=isFriend?friendRow(a,r,h,selected):questRow(a,r,h,selected);
 const {left:l,right:b}=g.body;
 const label=h.esc([record.label||'第 '+(k+1)+' 行',record.value].filter(Boolean).join('，'));
 const address=live?' data-word-choice="" data-list-row="'+(isFriend?'friends':'item')+'" data-row-index="'+k+'" role="button" aria-label="'+label+'" aria-pressed="'+selected+'" tabindex="0" style="cursor:pointer;--lh-hover:'+h.choicePaint(a).hover+';'+(isFriend&&m.rows.length>pageSize(m)?'touch-action:none;':'')+'"':'';
 const hit=live?'<rect x="'+h.n(l+1)+'" y="'+h.n(r.y)+'" width="'+h.n(b-l-2)+'" height="'+h.n(r.h)+'" fill="transparent" pointer-events="all"/>':'';
 return h.group('data-row="'+k+'" data-kind="'+record.type+'" data-view-slot="'+i+'"'+address,draw+hit);
}
root.LHlist=Object.freeze({handles,friends,quest,hasEntry,pageSize,splitPresence,flipPresence,enhance,entry,row});
})(typeof window==='undefined'?globalThis:window);
