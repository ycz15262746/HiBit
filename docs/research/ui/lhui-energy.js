/* LHUI • shared resource surface and overhead tags. No media or timeline reads.
   The moving texture is a set of closed SVG contours, not a video, bitmap, or
   a full-width sweep. Its coordinates occupy the whole *unclipped* reservoir.
   Recomputed only by tick() in an active host, or at explicit export times. */
;(function(root){
'use strict';
const limit=(x,l=0,r=1)=>Math.max(l,Math.min(r,x)),smooth=t=>t*t*(3-2*t);
const rounded=n=>Math.round(n*1e6)/1e6;
const seed=new Float32Array(65536);
let r=0xab13de39;
for(let i=0;i<seed.length;i++){r^=r<<13;r^=r>>>17;r^=r<<5;seed[i]=(r>>>0)/2147483648-1}
function noise(x,y){
 const u=Math.floor(x),v=Math.floor(y),f=smooth(x-u),g=smooth(y-v);
 const l=(u&255),s=(u+1)&255,b=(v&255)<<8,t=((v+1)&255)<<8;
 const low=seed[l+b]*(1-f)+seed[s+b]*f,high=seed[l+t]*(1-f)+seed[s+t]*f;
 return low*(1-g)+high*g;
}
// Domain-warp a broad density field with a second current, then pick out
// local caustic ridges. MP uses different spatial scales and phase, not recoloured HP.
const W=224,H=22,DX=2,NX=121,NY=20,N=NX*NY;
function potential(key,time){
 const a=new Float32Array(N),m=key==='mp',t=(m?time+11.31:time)*1.92;
 for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){
  const x=(i*DX-8)/(m?12.35:13.95)+(m?2.9:0),y=(j*DX-8)/(m?30:15.8)+(m?7.4:0);
  const u=noise(x*1.17+t*.24,y*.96-.50*t+26);
  const v=noise(x*1.31-t*.21+36,y*1.12+.53*t);
  const X=x+.42*u+.07*v,Y=y+.40*v-.08*u;
  const density=noise(.90*X-.20*t,1.1*Y+.4*t);
  const curl=noise(1.59*X+.12*t+11,1.43*Y-.30*t+13);
  const detail=noise(2.05*X-.14*t+17,1.96*Y+.20*t+4);
  const crest=1-limit(Math.abs(curl+.22*density+.097*detail)*3.1);
  a[i+j*NX]=density*.72+.31*detail+.13*curl+.69*crest*crest-.115;
 }
 return a;
}
// March both edge classes on one fixed lattice. Crossing coordinates are
// interpolated across the shared edges so fine contours never split at a cell.
function iso(a,threshold,invert){
 const data=new Float32Array(N);data.fill(-2);
 for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){
  const k=j*NX+i;data[k]=(invert?-a[k]:a[k])-threshold;
 }
 const one=new Int16Array(2*N),two=new Int16Array(2*N),edges=[];
 function link(e,q){
  if(!one[e]){one[e]=q;edges.push(e)}else two[e]=q;
  if(!one[q]){one[q]=e;edges.push(q)}else two[q]=e;
 }
 for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){
  const p=i+j*NX,tl=data[p],tr=data[p+1],br=data[p+1+NX],bl=data[p+NX];
  const z=(tl>0?1:0)+(tr>0?2:0)+(br>0?4:0)+(bl>0?8:0);
  if(z===0||z===15)continue;
  const T=p*2,R=T+3,B=T+2*NX,L=T+1;
  switch(z){
   case 1:case 14:link(T,L);break;
   case 2:case 13:link(T,R);break;
   case 3:case 12:link(L,R);break;
   case 4:case 11:link(B,R);break;
   case 6:case 9:link(T,B);break;
   case 7:case 8:link(B,L);break;
   default:
    if((tl>0)===(tl+tr+bl+br>0)){link(T,R);link(B,L)}
    else{link(T,L);link(B,R)}
  }
 }
 let path='';
 for(let i=0;i<edges.length;i++){
  const start=edges[i];if(!one[start])continue;
  let prev=-1,q=start;path+='M';
  do{
   const k=q>>1,s=q&1,b=data[k],d=b/(b-data[k+(s?NX:1)]);
   const x=(k%NX+(s?0:d))*DX-8,y=(Math.floor(k/NX)+(s?d:0))*DX-8;
   path+=(Math.round(x*10)/10)+' '+(Math.round(y*10)/10)+' ';
   const old=q;q=one[q]===prev?two[q]:one[q];one[old]=0;prev=old;
  }while(q!==start&&q>0);
  path+='Z';
 }
 return path||'M0 0Z';
}
const bands=[['shade',.17,true],['depth',.46,true],['pearl',.12,false],['filament',.39,false],['spark',.67,false]];
function contours(key,t){
 const values=potential(key,t);return bands.map(b=>iso(values,b[1],b[2]));
}
function timeOf(t){return Number.isFinite(t)?rounded(limit(t,0,1e6)):0}
// C 52–55 s: the current "1" breathes about once per second, with a
// short rise and a longer fall. 5% is the editor rule, not a film-derived
// threshold. Test integers directly: 0 is a warning, exactly 5% is not.
function lowValue(m,key){
 return m.kind==='STATUS'&&m[key]*20<m[key+'Max'];
}
function hasWarning(m){return !!m&&(lowValue(m,'hp')||lowValue(m,'mp'))}
function beat(t){
 // Shared clock; neither pool phase nor number state starts over on edits.
 const q=(t+.35)%1;
 const p=Math.sin(Math.PI/2*Math.min(q*5,(1-q)*1.25));
 return {alpha:rounded(.76+.24*p),strength:rounded(.05+1.05*p*p),rise:rounded(-.19*p)};
}
function warning(a,key,digits){
 if(!digits||!lowValue(a.m,key))return digits;
 const t=timeOf(a.pulsePhase??a.phase??a.t), f=beat(t),b=a.g[key],box=b.digits;
 const id=a.id+'-'+key+'-warning',color=key==='hp'?'#ff1857':'#e545ff';
 // Only the one numeric text node is filtered, not the slash or maximum.
 // The filter box ends before either the neighbouring symbols or the pool.
 const w=box.w+9,y=box.y-4,height=b.y-y-1.5;
 const filter='<filter id="'+id+'" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="'+(box.x-5)+'" y="'+y+'" width="'+w+'" height="'+height+'">'+
   '<feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur"/>'+
   '<feFlood flood-color="'+color+'"/><feComposite in2="blur" operator="in"/>'+
   '<feComponentTransfer><feFuncA data-strength="1" type="linear" slope="'+f.strength+'"/></feComponentTransfer>'+
   '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
 return '<g data-low-number="'+key+'" data-phase="'+t+'" opacity="'+f.alpha+'" transform="translate(0 '+f.rise+')">'+
 '<defs>'+filter+'</defs><g filter="url(#'+id+')" text-rendering="geometricPrecision">'+digits+'</g></g>';
}
function pulseTick(svg,t){
 let changed=0;
 for(const el of svg.querySelectorAll('[data-low-number]')){
  if(+el.dataset.phase===t)continue;
  const f=beat(t);
  el.setAttribute('opacity',f.alpha);
  el.setAttribute('transform','translate(0 '+f.rise+')');
  el.querySelector('[data-strength]').setAttribute('slope',f.strength);
  el.dataset.phase=String(t);changed++;
 }
 return changed;
}
function tick(svg,seconds){
 if(!svg||!svg.querySelectorAll)return 0;
 const t=timeOf(seconds),layers=svg.querySelectorAll('[data-liquid]'),memo={};let count=0;
 for(const layer of layers){
  if(+layer.dataset.phase===t)continue;
  const key=layer.dataset.liquid==='mp'?'mp':'hp';
  const list=memo[key]||(memo[key]=contours(key,t));
  for(let i=0;i<list.length;i++)layer.children[i].setAttribute('d',list[i]);
  layer.dataset.phase=String(t);count++;
 }
 return count+pulseTick(svg,t);
}
// Stops are always spread across W, even at 1 HP. Percentages interpolate
// between art-directed palettes; they are not thresholds claimed from footage.
const hpTones=[
 [0,   '#a92d45','#cf473a','#dc4f32','#e29f38','#e6c048','#ff7e7e'],
 [.41, '#c43c45','#d64c39','#e89c38','#e5c142','#ccda47','#ff8067'],
 [.60, '#e27b64','#e2a35d','#c3d652','#a3ec39','#a3f037','#f0da55'],
 [.76, '#d7a04d','#c9af53','#adcc46','#7bf04b','#6bea40','#b9ef46'],
 [1,   '#eff560','#adfa53','#72fb70','#25f242','#1ee34b','#57e391']
];
const mpTones=[
 [0,   '#b52f9f','#d144cc','#9d47da','#914dd9','#8c5aed','#e9b8e7'],
 [.64, '#da36c6','#ec7af1','#a03ed9','#9558ea','#7152df','#e1c0e8'],
 [1,   '#7025df','#9e79fa','#4859f5','#38a5ff','#2abaff','#57daed']
];
function tones(key,m,p,mix){
 if(key==='hp'&&m.hpStyle==='cool')return ['#36cc49','#4add89','#66f5ed','#40a6ef','#3065d8','#6fdbdf'];
 if(key==='hp'&&m.hpStyle==='warm')return ['#bb3a38','#d55134','#e48035','#ecaa4a','#f0d147','#ffbb65'];
 const arr=key==='hp'?hpTones:mpTones;
 const k=arr.findIndex(z=>z[0]>=p),f=arr[Math.max(0,k-1)],g=arr[k<0?arr.length-1:k];
 const q=g[0]>f[0]?smooth(limit((p-f[0])/(g[0]-f[0]))):0;
 return f.slice(1).map((v,i)=>mix(v,g[i+1],q));
}
function surface(a,key,x,y,w,height,ratio,h,hull=""){
 if(a.baseOnly||ratio<=0)return '';
 const {m}=a,{n,group,path,gradient,mix}=h,hp=key==='hp',t=m.texture?timeOf(a.phase??a.t):0;
 const id=a.id+'-'+key+'-pool',amount=rounded(w*ratio),ink=tones(key,m,ratio,mix);
 const base=gradient(a,key+'-field',ink.slice(0,5)),film=gradient(a,key+'-film',hp?['#fff8bc','#ffffc4','#4e773a']:['#ffebf9','#f1ceff','#3721a4'],true);
 const light=hp?['#243426','#413026','#faffc9','#fffee9','#fffef0']:['#3a1263','#241747','#fff0ff','#fff3ff','#fffaff'];
 const opacity=hp?[.162,.114,.206,.338,.49]:[.132,.105,.303,.45,.71];
 const bleed=hull?6:0;
 const mask='<clipPath id="'+id+'-mask" clipPathUnits="userSpaceOnUse"><rect x="'+n(x)+'" y="'+n(y-bleed)+'" width="'+amount+'" height="'+n(height+2*bleed)+'"/></clipPath>';
 if(hull)a.defs+='<clipPath id="'+id+'-hull"><path d="'+hull+'"/></clipPath>';
 a.defs+=mask+'<filter id="'+id+'-soft" filterUnits="userSpaceOnUse" x="-7" y="-7" width="238" height="36" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.05"/></filter>';
 const layer=contours(key,t).map((d,i)=>path(d,light[i],'data-band="'+bands[i][0]+'" fill-rule="evenodd" opacity="'+opacity[i]+'"')).join('');
 const flow=group((m.texture?'data-liquid="'+key+'" ':'')+'data-phase="'+t+'" filter="url(#'+id+'-soft)"',layer);
 const tint='<rect y="-11" width="'+W+'" height="'+(H+22)+'" fill="'+base+'"/><rect width="'+W+'" height="'+H+'" fill="'+film+'" opacity=".09"/>';
 const art=group('transform="translate('+n(x)+' '+n(y)+') scale('+rounded(w/W)+' '+rounded(height/H)+')"',tint+flow);
 return group('data-role="'+key+'-fill" data-current="'+m[key]+'" data-max="'+m[key+'Max']+'" data-width="'+amount+'" data-ratio="'+rounded(ratio)+'" clip-path="url(#'+id+'-mask)"',hull?group('clip-path="url(#'+id+'-hull)"',art):art);
}
function gauge(a,key,amount,h){
 const {m,g,c}=a,{poly,path,line,ring,dm,textBox,shift,clipRect,group,gradient,mix}=h,info=g[key],hp=key==='hp',x=info.x+13,y=info.cy,half=info.h/2,end=info.x+info.w-7;
 const d=poly([[x-17,0],[x-4,-half-5],[x+1,-half],[end,-half],[end+11,0],[end,half],[x+1,half],[x-4,half+5]]);
 const edge=hp?'#c6f9c8':'#bcc7ff',track=path(d,'#0a0a1c','fill-opacity=".94" data-role="'+key+'-track"');
 const outline=line(d,edge,1.55,'opacity=".92"');
 const active=surface(a,key,info.x,-half,info.w,half*2,info.ratio,h,d);
 const left=path('M92 -5L103 -16 114 -5 111 -2 103 -10 95 -2Z M92 5L103 16 114 5 111 2 103 10 95 2Z',c.neon)+
  path(dm(103,0,11),c.shell)+ring(103,0,10,6.9,c.neon)+ring(103,0,6.4,3.1,c.aqua);
 const right=path(dm(347,0,6.1),c.neon)+path(dm(347,0,2.8),c.shell)+path('M352 -7L354 -9 363 0 354 9 352 7 359 0Z',c.aqua);
 const number=tones(key,m,info.ratio,mix)[5];
 const current=gradient(a,key+'-number',[mix(number,'#f7ffe8',.32),number,mix(number,'#5c3960',.11)],true);
 const txt=textBox(a,info.label,key+'-label',hp?'#95ebac':'#7ae1df')+warning(a,key,textBox(a,info.digits,key+'-value',current))+textBox(a,info.slash,key+'-slash',c.rim)+textBox(a,info.max,key+'-max');
 let art=txt+shift(0,y,track+active+outline+left+right);
 if(amount<1)art=clipRect(a,key+'-in',90,y-42,280*amount,64,art);
 return group('id="'+a.id+'-'+key+'" data-role="'+key+'"',art);
}
function sample(name,stock=false){
 if(name!=='enemy'&&name!=='npc')name='adventurer';
 const enemy=name==='enemy',npc=name==='npc';
 const row=enemy?(stock?['ブライアウィーゼル','ランク / ノーマル',28]:['雾脊山猫','级别 / 普通',32]):npc?(stock?['アルベール','大地人',0]:['温妮','大地人',0]):(stock?['シロエ','冒険者',0]:['青禾','冒险者',0]);
 return {kind:'HUD',mode:'short',hud:name,title:row[0],subtitle:row[1],level:row[2],hp:stock?10000:enemy?7640:9300,hpMax:10000,hpStyle:'auto',texture:true,theme:enemy?'amber':npc?'green':'violet',width:420,close:false,topArrow:false,bottomArrow:false,icon:'none',rows:[],footer:'',shellOpacity:.90,bodyOpacity:.68};
}
function layout(m,h){
 const {box,center,sans,serif}=h,w=m.width,k=limit(w/420,.83,1.14),enemy=m.hud==='enemy';
 const left=37*k,right=w-left,top=6*k,bodyL=left+30*k,bodyR=right-30*k,bodyW=bodyR-bodyL;
 const identified=!!m.subtitle.trim(),levelText='Lv. '+m.level,end=!enemy&&!identified?0:enemy?Math.max(70,Math.min(bodyW*.35,h.len(levelText,23*k,sans)+8)):Math.min(bodyW*.43,Math.max(57*k,h.len(m.subtitle,23*k,serif)+7));
 const gap=(enemy?6:!identified?0:18)*k;
 // Minimum-size CJK glyphs sometimes overshoot the nominal em at small sizes.
 // Keep compact single rows, but leave a full ink gap for wrapped names/ranks.
 const label=(...args)=>{
  const b=box(...args);
  if(b.lines.length>1){b.lineHeight=Math.max(b.lineHeight,Math.ceil(1.19*b.font+2));b.h=b.lines.length*b.lineHeight;}
  return b;
 };
 const title=label(m.title,bodyL,top,bodyW-gap-end,23*k,13*k,'left',serif,1.11);
 const suffix=end?label(enemy?levelText:m.subtitle,bodyR-end,top,end,23*k,13*k,'right',enemy?sans:serif,1.11):null;
 const slash=enemy||!identified?null:box('/',bodyR-end-gap,top,gap,22*k,13*k,'center',sans,1.16);
 const th=Math.max(32*k,Math.max(title.h,suffix?suffix.h:0)+7*k);
 center(title,top,th);if(suffix)center(suffix,top,th);if(slash)center(slash,top,th);
 const cy=top+th+24*k,bar={x:32*k,y:cy-15*k,cy,w:w-64*k,h:30*k,ratio:m.hp/m.hpMax};
 const rankText=m.subtitle,rankWidth=Math.min(w-left*2,Math.max(197*k,h.len(rankText,17*k,serif)+44*k));
 const rank=enemy&&identified?label(rankText,left+19*k,cy+20*k,rankWidth-38*k,17*k,12*k,'center',serif,1.16):null;
 const rh=rank?Math.max(25*k,rank.h+6*k):0,ry=cy+20*k;
 if(rank)center(rank,ry,rh);
 return {kind:'HUD',width:w,height:Math.ceil(cy+29*k+rh),scale:1,anchor:{x:bar.x,y:cy},k,top,th,left,right,title,suffix,slash,hp:bar,rank,rankWidth,ry,rh,close:null,icon:null,portrait:null,rows:[]};
}
function render(a,h){
 const {m,g,t}=a,{mix,group,path,line,poly,dm,ring,fade,textBox,clipRect,phase,gradient}=h;
 const {k,top,th,left:L,right:R,hp:b,width:w}=g,y=b.cy;
 const theme={
  violet:['#1d1426','#735679','#b392b7','#fff5ff','#e6dce9'],
  amber:['#300008','#8b191b','#ce363b','#ffd0d7','#f9a6bc'],
  green:['#072e23','#0c876a','#54dbb1','#d9fff4','#def8e0'],
  blue:['#081f37','#1a659c','#63c6e1','#effcff','#bbdefa'],
  gold:['#221809','#8b7519','#ead14b','#fffce2','#fff7c9'],
  stone:['#182630','#426586','#a2bfca','#f1f7f9','#d5e9f1']
 }[m.theme]||['#1d1426','#735679','#b392b7','#fff5ff','#e6dce9'];
 const base=m.shellColor||theme[0],band=m.bodyColor||theme[1],light=theme[2],txt=theme[3],end=theme[4];
 const plate=(x1,x2,top,height,cut)=>{
  const cy=top+height/2;
  // Tall wrapped labels lengthen the straight run, never flatten a 45° cap.
  const d=Math.min(cut,height/2);
  return poly([[x1,cy],[x1+d,cy-d],[x1+d,top],[x2-d,top],[x2-d,cy-d],[x2,cy],[x2-d,cy+d],[x2-d,top+height],[x1+d,top+height],[x1+d,cy+d]]);
 };
 const wedge=(x,cy,dir,n=2,q=1)=>{
  const unit=k*q,mid=8.1*unit;
  let result='';
  for(let i=0;i<n;i++){
   const dx=x+i*7.25*dir*unit,xx=dx+dir*mid,v=cy;
   result+=line('M'+dx+' '+v+'L'+xx+' '+(v-mid)+'M'+dx+' '+v+'L'+xx+' '+(v+mid),i===0?light:mix(light,band,.25),3.4*unit,'stroke-linecap="square"');
  }
  return result+path(dm(x+(n*7.25+1.8)*dir*unit,cy,3.2*unit),light);
 };
 const hpOutline=poly([[4*k,y],[32*k,y-27*k],[37*k,y-22*k],[w-37*k,y-22*k],[w-32*k,y-27*k],[w-4*k,y],[w-32*k,y+27*k],[w-37*k,y+22*k],[37*k,y+22*k],[32*k,y+27*k]]);
 const inner=plate(14*k,w-14*k,b.y-1.8*k,b.h+3.6*k,16.8*k);
 // Nested, aligned 45° cuts; the tinted shoulders sit behind the end diamonds.
 const shoulder=plate(17*k,w-17*k,b.y,b.h,15*k);
 const body=plate(26*k,w-26*k,b.y,b.h,15*k);
 const lower=gradient(a,'hud-core',[mix(base,light,.12),base,mix(base,band,.34)],true);
 let art=path(hpOutline,base,'fill-opacity="'+m.shellOpacity+'" data-role="shell"')+line(hpOutline,light,k*1.7,'opacity=".8" data-role="rim"')+
     line(inner,band,k*4.7,'opacity="'+m.bodyOpacity+'"')+path(shoulder,mix(band,light,.38),'fill-opacity="'+m.bodyOpacity+'"')+
     line(shoulder,light,1.3*k,'opacity=".8"')+path(body,'#110e1e','data-role="hp-track" fill-opacity=".93"')+
     surface(a,'hp',b.x,b.y,b.w,b.h,b.ratio,h,body)+line(body,end,1.7*k,'opacity=".91"');
 for(const x of [b.x,w-b.x]){
  art+=path(dm(x,y,10.7*k),end)+ring(x,y,10.7*k,8.6*k,mix(light,'#fffdec',.38))+path(dm(x,y,4.3*k),base);
 }
 if(!a.baseOnly){
  const legend=h.box('HP',b.x+12*k,b.y,39*k,18*k,12*k,'left',h.serif,1.1);h.center(legend,b.y,b.h);
  art+=group('stroke="#301333" stroke-opacity=".78" stroke-width="'+h.n(2.4*k)+'" paint-order="stroke fill" stroke-linejoin="round"',textBox(a,legend,'hp-label','#fff9db'));
 }
 const topPlate=plate(L,R,top,th,16*k),cap=plate(L+3.5*k,R-3.5*k,top+3.2*k,th-6.4*k,12.8*k);
 const topY=top+th/2;
 const crown=path(topPlate,band,'fill-opacity="'+m.bodyOpacity+'"')+line(topPlate,light,1.65*k,'opacity=".91"')+path(cap,lower,'fill-opacity="'+m.shellOpacity+'"')+line(cap,mix(light,band,.55),1.3*k)+
   wedge(L+7*k,topY,1)+wedge(R-7*k,topY,-1)+textBox(a,g.title,'heading',txt)+textBox(a,g.suffix,'subtitle',txt)+textBox(a,g.slash,'slash',txt);
 let foot='';
 if(g.rank){
  const bottom=plate(L,L+g.rankWidth,g.ry,g.rh,12.5*k);
  foot=path(bottom,base,'fill-opacity="'+m.shellOpacity+'"')+line(bottom,band,2.9*k)+line(bottom,light,1.1*k,'opacity=".89"')+
      wedge(L+5.3*k,g.ry+g.rh/2,1,1,.77)+wedge(L+g.rankWidth-5.3*k,g.ry+g.rh/2,-1,1,.77)+textBox(a,g.rank,'rank',txt);
 }
 if(t<.34&&!a.stable){
  const p=phase(t,0,.205),q=phase(t,.035,.284),u=phase(t,.085,.34);
  art=fade(p,clipRect(a,'hud-bar-in',0,0,w*p,g.height,art));
  art+=fade(q,clipRect(a,'hud-name-in',L-2*k,0,(R-L+4*k)*q,g.height,crown));
  art+=fade(u,clipRect(a,'hud-rank-in',L-2*k,0,(g.rankWidth+4*k)*u,g.height,foot));
 }else art+=crown+foot;
 return group('data-role="hud-'+(m.hud==='enemy'||m.hud==='npc'?m.hud:'adventurer')+'"',art);
}
root.LHenergy=Object.freeze({gauge,layout,render,tick,sample,hasWarning});
})(typeof window!=='undefined'?window:globalThis);
