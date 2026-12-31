/* LHUI · editable plate and command families.
 * Geometry is orthographic.  Entry phases follow E 17.98 / G 0.38 (corner),
 * A 9.83 (moon) and D 37.22 (shield).  Race images and the other professions
 * have no complete entrance recording: their motion is an authoring choice.
 * No bitmap or font outlines embedded. SVG is computed from the model.
 */
;(function(root){
'use strict';
const commands=['skill','equip','item','quest'];
const crestExtent={moon:180,shield:173,tree:207,fist:160,swords:167,heart:165,notes:166,wind:174};
const crests=Object.keys(crestExtent);
const bi=(s,stock)=>s[stock?0:1];
function sample(name,stock=true){
 const base={kind:'PLATE',plate:'term',mode:'short',width:548,theme:'green',title:'',subtitle:'',footer:'',icon:'fold',close:true,rows:[],shellOpacity:.83,bodyOpacity:.63};
 switch(name){
  case 'race': return {...base,plate:'race',theme:stock?'amber':'blue',width:462,icon:'none',close:false,shellOpacity:.62,bodyOpacity:.5,title:bi(['猫人族','雾海族'],stock)};
  case 'emptyquest':return {...base,plate:'braid',theme:'blue',width:615,icon:'none',close:true,title:bi(['現在受注しているクエストはありません','当前没有接受任何委托'],stock),shellOpacity:.87,bodyOpacity:.53};
  case 'theory': return {...base,plate:'theory',width:484,title:bi(['魂魄理論','潮汐共鸣'],stock),subtitle:bi(['スピリット・セオリー','Tidal Resonance'],stock)};
  case 'raku': return {...base,plate:'ruby',title:bi(['落魄','星潮'],stock),subtitle:bi(['らく はく','xīng cháo'],stock)};
  case 'resurrect': return {...base,theme:'gold',title:bi(['あなたは蘇生しました','你已回到安全区域'],stock),width:550};
  case 'subclass':return {...base,plate:'paired',theme:'gold',width:488,title:bi(['サブ職業','副职业'],stock),subtitle:bi(['料理人  Lv.90','航海士  Lv.48'],stock),
   rails:{top:{color:'#866314'},bottom:{color:'#896315'}},shellColor:'#231307',shellOpacity:.73};
  case 'searchpair':return {...base,plate:'paired',icon:'friends',width:605,title:bi(['フレンド： セララ の|現在位置を表示中','正在显示好友澪的|当前位置'],stock),
   subtitle:bi(['現在位置  /  ススキノ  /  時の回廊','当前位置  /  雾海港  /  灯塔'],stock),shellOpacity:.77};
  case 'menu': return {kind:'MENU',width:640,mode:'list',theme:stock?'green':'blue',crest:stock?'moon':'shield',icon:'fold',title:bi(['メインメニュー','远行指令'],stock),footer:'',close:true,selected:-1,collapsed:false,hiddenCommands:[],
    rows:bi([['特技','装備','アイテム','クエスト'],['特技','装备','道具','委托']],stock).map((label,i)=>({type:'item',label,value:commands[i]}))};
  default:return {...base,title:bi(['世界級魔法','星图导航术'],stock)};
 }
}
function duration(m){
 if(m.kind==='MENU')return m.crest==='moon'?.79:m.crest==='shield'?.47:.60;
 if(m.plate==='race'||m.plate==='braid')return .38;
 return m.plate==='paired'&&m.subtitle?.trim() ? .72 : .42;
}
function paintRail(a,h,key,hex,base){
 const option=(a.m.rails||{})[key]||{}, tone=h.clamp(+option.tone||1,.3,1.3),ink=/^#[a-f\d]{6}$/i.test(option.color)?option.color:hex;
 const tint=value=>tone>=1?h.mix(value,'#ffffff',tone-1):h.mix('#070e17',value,tone);
 const color=tint(ink);
 // G0.85: the two shoulders remain cyan, not white. A darker green core
 // still has emitted color. Hollow and solid are separate rendering modes.
 const teal=a.m.kind==='PLATE'&&a.m.theme==='green'&&!option.color&&!['braid','race'].includes(a.m.plate);
 const lit=teal?tint(ink==='#12706b'?'#289792':'#26bdb3'):h.mix(color,'#fafff5',.32);
 return {key,color,lit,teal,shade:h.mix(color,'#0a1620',teal?.15:.45),
   profile:option.profile||'channel',tip:option.tip||'guard',thick:base*h.clamp(+option.thickness||1,.7,1.3)};
}
// Intersect parallel offsets of a polyline. A hollow rail has a real open
// center: two independent ribbons, no black stroke to cover the middle.
function parallel(points,dist){
 const norms=points.slice(1).map(([x,y],i)=>{const dx=x-points[i][0],dy=y-points[i][1],L=Math.hypot(dx,dy)||1;return [-dy/L,dx/L]});
 return points.map(([x,y],i)=>{const [l,t]=norms[i-1]||norms[0],[r,b]=norms[i]||norms[norms.length-1],
   s=dist/Math.max(.05,1+l*r+t*b);return [x+(l+r)*s,y+(t+b)*s]});
}
function ribbon(h,pts,r,role,returnAtY){
 const {path,poly,group}=h,k=r.thick/2;
 // A return into a diamond is a diagonal joint. Each strand must meet the
 // receiving face at its own ordinate, including the sides of a hollow rail.
 const edge=d=>{
  const q=parallel(pts,k*d);
  if(returnAtY){const p=q[q.length-1];p[0]=returnAtY(p[1]);}
  return q;
 };
 const band=(e,f,color,attr='')=>path(poly(edge(e).concat(edge(f).reverse())),color,attr);
 let art;
 if(r.profile==='hollow')art=band(-1,-.34,r.color)+band(.34,1,r.color)+band(-1,-.77,r.lit)+band(.78,1,r.lit);
 else if(r.profile==='channel'){
  const inset=r.teal?.72:.83;
  art=band(-1,1,r.lit)+band(-inset,inset,r.color)+band(-.48,.48,r.shade,'opacity=".25"');
 }
 else art=band(-1,1,r.color);
 return group('data-role="'+role+'" data-rail="'+r.key+'" data-profile="'+r.profile+'"',art);
}
// The rim, diamond and guard share one envelope. At small radii a guard
// scaled from radius alone used to cut into the receiving diamond. Reserve
// the actual projected ink width on each side plus a sliver of dark ground.
function terminalGeometry(R,width){
 const k=Math.min(width*.71,R*.45);
 const guardWidth=Math.min(.95*width,R*.42);
 const guardRadius=Math.max(1.66*R,R+k+guardWidth/Math.SQRT2+R*.08*Math.SQRT2);
 return {k,guardWidth,guardRadius};
}
function terminalExtent(tip,r,thick,pad){
 if(tip==='none')return 0;
 const {k,guardWidth,guardRadius}=terminalGeometry(r,thick);
 return Math.ceil((tip==='guard'?guardRadius+guardWidth/Math.SQRT2:r+k)+pad);
}
function socket(h,r,x,y,R,shade){
 const {ring,path,dm,group}=h;
 if(r.tip==='none')return '';
 const {k,guardWidth,guardRadius}=terminalGeometry(R,r.thick);
 let out=r.tip==='solid'?path(dm(x,y,R+k),r.color):r.profile==='hollow'?
   ring(x,y,R+k,R+.30*k,r.color)+ring(x,y,R-.30*k,R-k,r.color):
   ring(x,y,R+k,R-k,r.color)+(r.profile==='channel'?ring(x,y,R+k,R+.72*k,r.lit)+ring(x,y,R-.69*k,R-k,r.lit):'');
 if(r.tip==='guard'){
  const cap=x+guardRadius,arm=.86*R;
  out+=ribbon(h,[[cap-arm,y-arm],[cap,y],[cap-arm,y+arm]],{...r,thick:guardWidth,color:shade,profile:'solid'},'terminal-guard');
 }
 return group('data-role="terminal" data-tip="'+r.tip+'"',out);
}
function local(h,z,body){return h.group('transform="scale('+(+z.toFixed(7))+')"',body)}
function addFX(a,k,amount,alpha=.33){
 const id=a.id+'-em-'+k,ref='id="'+id+'"';
 if(!a.defs.includes(ref))a.defs+='<filter '+ref+' x="-35%" y="-65%" width="170%" height="230%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+amount+'"/><feComponentTransfer><feFuncA type="linear" slope="'+alpha+'"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
 return 'filter="url(#'+id+')"';
}
// A horizontal exposure trail is different from a glow. In E17.98 and
// G0.58 the right glyphs are already visible as bands before they resolve.
function smear(a,h,key,pixels,body){
 const id=a.id+'-em-streak-'+key;
 if(!a.defs.includes('id="'+id+'"'))a.defs+='<filter id="'+id+'" x="-35%" y="-10%" width="170%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+h.n(Math.max(.03,pixels))+' .06"/></filter>';
 return h.group('filter="url(#'+id+')"',body);
}
function palette(a){
 const p={
 green:['#179e96','#12706b','#60dad4','#e1f9b0','#0b2424','#bee9db'],
 gold:['#b2a612','#85790a','#e8de63','#ffffef','#1e1b0a','#faffb2'],
 amber:['#cf5928','#8b311c','#ffa76d','#ffedc1','#240f12','#ffd48a'],
 blue:['#2262b0','#173f73','#74d0f1','#bbf6b3','#0e1925','#eaffff'],
 violet:['#923a89','#66185c','#e897cc','#fde6ff','#240c26','#ffe3fa'],
 stone:['#677f94','#415871','#b9d0dc','#e2efdf','#121a24','#e3f4f4']
 }[a.m.theme]||['#179e96','#12706b','#60dad4','#e1f9b0','#0b2424','#bee9db'];
 return {top:p[0],bottom:p[1],edge:p[2],guard:p[3],deep:p[4],token:p[5]};
}
function foundation(a,h,shape,z,fill,inset=11,localID=''){
 const {mix,n,group,path,line,poly}=h,m=a.m,outer=poly(shape),inside=poly(h.inset(shape,inset));
 const glass=m.bodyColor||mix(fill,a.c.rim,.13),rim=a.c.rim||'#e3fbf9';
 const ink=m.shellColor||fill;
 return group('data-role="shell" data-plate="'+localID+'" data-inset="'+n(inset)+'"',
  path(outer+inside,glass,'data-role="outer-shell" fill-rule="evenodd" fill-opacity="'+n(m.bodyOpacity)+'"')+
  (m.kind==='PLATE'&&h.plateFinish?h.plateFinish(a,shape,localID,z,ink,outer,inside):
   path(inside,ink,'data-role="inner-shell" fill-opacity="'+n(m.shellOpacity)+'"'))+
  line(outer,rim,1.0/z,'data-role="rim" stroke-opacity=".57"'));
}
function mirrorEnds(h,axis,half){
 return half+h.group('transform="translate('+h.n(axis*2)+' 0) scale(-1 1)"',half);
}
function compactBraidLayout(m,h){
 // D38.98: the recording has a button at the tip of the right clasp.
 // V10 intentionally moves it to the rim bevel, like the other families.
 const z=Math.min(.61,m.width/935),W=m.width/z,L=54,R=W-54;
 const title=h.box(m.title,(L+52)*z,0,(R-L-104)*z,53*z,Math.min(15,32*z),'center',h.serif,1.18);
 const rise=Math.max(0,(title.h/z-78)/2),cy=71+rise;
 h.center(title,0,cy*2*z);
 return {kind:m.kind,width:m.width,height:Math.ceil(cy*2*z),scale:1,anchor:{x:h.round((L+R)*z/2),y:h.round(cy*z)},
  close:m.close?h.midClose([(R-31)*z,(cy-63-rise)*z],[(R-8)*z,(cy-40-rise)*z],13.5*z,9*z):null,
  icon:null,portrait:null,title,rows:[],z,W,L,R,cy,rise};
}
function compactBraid(a,h){
 const {m,g,t}=a,{z,L,R,cy,rise,title}=g,{n,mix,group,path,line,shift,fade,phase,transform,clipRect}=h;
 const launch=phase(t,0,.168),ignite=1-phase(t,.162,.198);
 if(!launch)return '';
 const c=palette(a),blue=m.theme==='blue',trim=blue?'#a1e8de':c.token,quartz=blue?'#4d96b3':c.edge;
 const T=paintRail(a,h,'top',blue?'#174d74':c.top,10),B=paintRail(a,h,'bottom',blue?'#10294b':c.bottom,10);
 const mid=(L+R)/2,span=.12*phase(t,.165,.187)+.88*phase(t,.211,.256);
 let seed='';
 if(ignite>0){
  const dash=1-launch;
  const spark=path(h.dm(0,0,34),trim)+h.ring(0,0,29,22,'#f8fffe')+local(h,.85,labyrinth(a,h,'#fcfff9'));
  seed=fade(ignite*phase(t,0,.022),shift(mid+dash*142,cy+dash*28,group(addFX(a,'launch',9,.85),spark)));
 }
 if(span<.041)return local(h,z,seed);
 const d=(R-L)*Math.max(.115,span)/2,left=mid-d,right=mid+d;
 const outside=[[left+31,cy-63-rise],...(rise?[[left+8,cy-40-rise]]:[]),[left+8,cy-40],[left,cy-48],[left-48,cy],[left,cy+48],[left+8,cy+40],...(rise?[[left+8,cy+40+rise]]:[]),[left+31,cy+63+rise]];
 const skin=foundation(a,h,outside.concat(outside.slice().reverse().map(([x,y])=>[2*mid-x,y])).reverse(),z,blue?'#050b15':c.deep,9,'braid');
 const strand=(sign,r)=>ribbon(h,[[left+7,cy+sign*31],...(rise?[[left+7,cy+sign*(31+rise)]]:[]),
  [left+29,cy+sign*(53+rise)],[right-29,cy+sign*(53+rise)],...(rise?[[right-7,cy+sign*(31+rise)]]:[]),[right-7,cy+sign*31]],r,'braid-rail');
 const band='M18 -23L0 -41 -41 0 0 41 18 23 M10 -15L0 -25 -25 0 0 25 10 15';
 const inner='M14 -16L5 -7V7L14 16 M-3 -15L-18 0 -3 15';
 const buckle=group('data-role="braid"',shift(left,cy,line(band,quartz,11)+line(band,trim,5.5)+line(inner,trim,6.8)+h.ring(-4,0,10,5,quartz)));
 const gleam=1-phase(t,.233,.333);
 const ends=mirrorEnds(h,mid,buckle)+fade(gleam,mirrorEnds(h,mid,shift(left,cy,path(h.dm(0,0,37),'#e5ffff'))));
 const bridge=fade(phase(t,.17,.221),skin+strand(-1,T)+strand(1,B));
 let out=local(h,z,bridge+group(addFX(a,'buckle',4,.43),ends)+seed);
 if(g.close&&t>.204){
  const a2={...a,c:{...a.c,tip:trim,text:'#e7ffff',shadow:c.deep},interactive:a.interactive&&t>.347};
  out+=fade(phase(t,.204,.243),shift((right-R)*z,0,h.dismiss(a2)));
 }
 if(!a.baseOnly&&t>.211){
  let words=h.textBox(a,title,'heading','#f5fbff',Math.min(27*z,title.w*.03));
  const settle=phase(t,.234,.351);
  if(settle<1){
   const blur=smear(a,h,'braid',z*(18*(1-settle)+.8),words);
   const spread=title.w*span,focus=title.w*settle;
   const cut=clipRect(a,'braid-type',mid*z-focus/2,0,focus,cy*2*z,words);
   words=clipRect(a,'braid-opening',mid*z-spread/2,0,spread,cy*2*z,fade(1-settle*.43,blur)+cut);
  }
  out+=fade(phase(t,.211,.267),words);
 }
 return group('data-role="compact-braid" data-spread="'+n(span)+'"',out);
}
function raceLayout(m,h){
 // Original end crowns (09/16) remain the same size; only the bridge grows.
 const z=Math.min(.60,m.width/620),W=m.width/z;
 let title=h.box(m.title,z*170,0,m.width-z*340,123*z,Math.min(17,32*z),'center',h.serif,1.11);
 // Leave enough room for the 45° return to clear its thickest inner miter.
 const add=Math.max(6,(title.h/z+18-142)/2),cy=111+add;
 h.center(title,0,cy*2*z);
 return {kind:m.kind,width:m.width,height:Math.ceil(cy*2*z),scale:1,anchor:{x:m.width/2,y:h.round(cy*z)},close:null,icon:null,portrait:null,title,rows:[],z,W,cy,add};
}
function race(a,h){
 const {m,g,t}=a,{z,W,cy,add}=g,{path,line,group,shift,fade,phase,transform,n,mix,clipRect}=h;
 const k=phase(t,0,.33),p=phase(t,.02,.14),q=phase(t,.14,.38);
 if(!k)return '';
 const blue=m.theme==='blue',warm=m.theme==='amber'||m.theme==='gold',c=palette(a);
 const [top,bottom,bright,inner,core,ink,deep]=blue?
 ['#0b67a4','#0c568f','#69b5f4','#ffceda','#295fd2','#f9f9ff','#18162e']:warm?
 ['#be3519','#86201b','#ffcd7d','#fff6ff','#da8a30','#fffbf9','#2d1216']:[c.top,c.bottom,c.edge,c.token,h.mix(c.top,c.edge,.35),a.c.text,c.deep];
 const T=paintRail(a,h,'top',top,13),B=paintRail(a,h,'bottom',bottom,13);
 // Bind the small square end caps to the woven knot, not to the text box.
 // When a long name wraps, only the central bridge and its bevel grow.
 const shoulder=add>10?[[154,cy-83-add],[144,cy-73-add],[144,cy-83]]:[[144+add,cy-83-add]];
 const half=[...shoulder,[140,cy-79],[129,cy-90],[129,cy-101],[98,cy-101],[98,cy-89],[24,cy-15],[14,cy-15]];
 const left=half.concat(half.slice().reverse().map(([x,y])=>[x,2*cy-y]));
 const body=foundation(a,h,left.concat(left.slice().reverse().map(([x,y])=>[W-x,y])),z,deep,9,'race');
 const rail=(sign,r)=>ribbon(h,[[87,cy],[158,cy+sign*71],[158,cy+sign*(71+add)],[W-158,cy+sign*(71+add)],[W-158,cy+sign*71],[W-87,cy]],r,'race-rail');
 const span=phase(t,.062,.288);
 let bridge=body+rail(-1,T)+rail(1,B);
 if(span<1)bridge=clipRect(a,'race-reveal',W/2-(W/2-5)*span,0,(W-10)*span,cy*2,bridge);
 // The return band passes under the pair of colored strands and peeks out
 // in two small diagonal crossings. It is not a filled-in diamond.
 const crown='M157 101L113 57 80 90 119 129V156L80 195 113 228 157 184';
 const inset='M117 76L50 143 117 210 M131 116L142 105 123 87 68 143 123 198 142 180 131 169';
 const square='M27 143L71 100 114 143 71 186Z';
 const ribbonEdge=mix(core,deep,.64);
 let buckle=line(inset,ribbonEdge,15)+line(inset,inner,10.8)+line('M119 82L59 143 119 204',deep,2.4,'opacity=".55"');
 for(const d of [crown,square]){
  buckle+=line(d,ribbonEdge,15,'opacity=".44"')+line(d,bright,12)+line(d,core,6.2);
 }
 buckle+=path('M23 137H35V149H23Z M107 49H119V61H107Z M107 224H119V236H107Z',bright)+
  path('M25 140H32V146H25Z M110 52H116V60H110Z M110 225H116V233H110Z',core)+
  line('M104 139L109 143 104 147 M96 121L119 143 96 165',core,5.4)+
  line('M84 106L97 119 M84 180L97 167',inner,5.9)+line('M92 113L97 108 M92 173L97 178',deep,2,'opacity=".61"')+
  line('M108 131L114 137 M108 155L114 149',bright,3.8);
 const lead=(W*.5-113)*(1-span),snap=.63+.37*p;
 const knot=group('data-role="braid"',shift(lead,cy-143,transform(113,143,snap,snap,buckle)));
 const knots=fade(p,mirrorEnds(h,W/2,knot));
 let label=h.textBox(a,g.title,'heading',ink,(Array.from(m.title).length-1)*22*z);
 if(label)label=group(addFX(a,'race-text',1.5,.26),label);
 return local(h,z,fade(phase(t,.05,.18),bridge)+knots)+fade(q,label);
}
function plateLayout(m,h){
 const paired=m.plate==='paired',titleText=m.title||'',subText=(m.subtitle||'').trim(),groups=subText.split(/[\s|｜]+/u),glyphs=Array.from(titleText);
 const forced=paired?titleText.split(/[|｜]/u).map(s=>s.trim()).filter(Boolean):[];
 if(forced.length>4)forced.splice(3,forced.length-3,forced.slice(3).join(' '));
 const many=forced.length>1;
 const longNotice=!paired&&!subText&&h.len(titleText,1)>7;
 const z=Math.min(.55,m.width/(many?1125:longNotice?1085:805)),W=m.width/z,L=96,R=W-94,T=116;
 const x=L+(paired?92:60),w=R-x-60,cap=x*z;
 const segmented=m.plate==='ruby'&&subText&&glyphs.length>0&&glyphs.length<=8&&groups.length===glyphs.length;
 const hasSub=!paired&&!!subText;
 // A one-line notice carries the same corner but a more compact stroke-to-
 // stroke distance. The approach to a short headword stays relatively wide.
 const maxFS=(many?65:paired?111:hasSub?125:136)*z;
 const align=paired?'left':'center',minFS=Math.min(19,z*40);
 const title=h.box(titleText,cap,0,w*z,maxFS,minFS,align,h.serif,longNotice?1.17:1.09);
 if(paired&&forced.length){
  // Composing marks in a multi-line heading is independent of where the
  // inset information strip begins. A vertical bar is a hard line break.
  const fs=Math.min(...forced.map(s=>h.box(s,cap,0,w*z,maxFS,minFS,align,h.serif,1.1).font));
  const chunks=forced.map(s=>h.box(s,cap,0,w*z,fs,fs,align,h.serif,1.18));
  const lines=chunks.flatMap(t=>t.lines);
  Object.assign(title,chunks[0],{lines,h:lines.length*chunks[0].lineHeight});
 }
 const subtitle=hasSub?h.box(subText,cap,0,w*z,42*z,Math.min(12,z*26),'center',h.serif,1.1):null;
 const pairs=[];let titleH=title.h,subH=subtitle?subtitle.h:0;
 if(segmented){
  const slot=Math.min(w,glyphs.length*265)/glyphs.length,cell=slot*z;
  for(let i=0;i<glyphs.length;i++){
   const left=(L+R)*z/2+(i-glyphs.length/2)*cell,margin=3*z;
   const u=h.box(glyphs[i],left+margin,0,cell-margin*2,125*z,Math.min(16,z*32),'center',h.serif,1.08);
   const v=h.box(groups[i],left+margin,0,cell-margin*2,41*z,Math.min(10,z*22),'center',h.serif,1.1);
   pairs.push({title:u,subtitle:v});
  }
  titleH=Math.max(...pairs.map(p=>p.title.h));subH=Math.max(...pairs.map(p=>p.subtitle.h));
 }
 const gap=hasSub?5*z:0;
 const height=Math.max((longNotice?154:m.plate==='theory'&&hasSub?232:205)*z,titleH+subH+gap+20*z);
 const origin=T*z+(height-titleH-subH-gap)/2;
 h.center(title,origin,titleH);
 if(subtitle)h.center(subtitle,origin+titleH+gap,subH);
 for(const p of pairs){h.center(p.title,origin,titleH);h.center(p.subtitle,origin+titleH+gap,subH)}
 const B=T+height/z,d=hasSub&&!segmented?Math.min(height/z*.42,107):Math.min(height/z/2,112),Y=T+d;
 let attach=null;
 if(paired&&subText){
  const left=L+41,right=R-4,top=B+56;
  const text=h.box(subText,(left+72)*z,0,(right-left-144)*z,(many?70:112)*z,Math.min(16,35*z),'center',h.serif,1.1);
  const gh=Math.max(many?168:186,text.h/z+43);
  h.center(text,top*z,gh*z);
  attach={left,right,top,bottom:top+gh,tipY:top+gh/2,text,beacon:m.icon==='friends'};
 }
 return {kind:m.kind,width:m.width,height:Math.ceil(((attach?.bottom??B)+29)*z),scale:1,anchor:{x:h.round((L+8)*z),y:h.round((T+5)*z)},
  close:m.close?h.midClose([(R-28)*z,(T-17)*z],[(R+16)*z,(T+27)*z],22*z,13*z):null,icon:{x:h.round((L+8)*z),y:h.round((T+5)*z),r:h.round(64*z)},
  portrait:null,title,subtitle,pairs,attach,rows:[],z,W,L,R,T,Y,B};
}
function labyrinth(a,h,ink){
 const arms='M-18 0V-18H0 M-14 -2V-14H-2 M-10 -3V-10H-3 M-6 -4V-6H-4';
 let out='';
 for(let i=0;i<4;i++)out+=h.group('transform="rotate('+(90*i)+')"',h.line(arms,ink,2.28));
 return h.group('data-role="woven-sigil" transform="rotate(45)"',out+h.line(h.dm(0,0,11),ink,2.5)+
  h.path('M-1.6 -18H1.6V-1.6H18V1.6H1.6V18H-1.6V1.6H-18V-1.6H-1.6Z',ink));
}
// B14.30 / B35.85 · a notched, dependent strip, not a second floating
// window. Its tip, contour and ink can change without changing the host.
function plateSeat(a,h,key,z,points,top,bottom,rail,returnRail,terminal,corner){
 const beds=[{key:rail.key,d:h.pts(top),w:rail.thick,nodes:[],branches:[],apron:.69*rail.thick},
             {key:returnRail.key,d:h.pts(bottom),w:returnRail.thick,nodes:[],apron:.69*returnRail.thick}];
 const {x,y,R}=terminal;
 if(rail.tip!=='none'){
   const {k,guardWidth,guardRadius}=terminalGeometry(R,rail.thick);
   beds[0].nodes.push([x,y,R+k]);
   if(rail.tip==='guard'){
     const cap=x+guardRadius,arm=.86*R;
     beds[0].branches.push([h.pts([[cap-arm,y-arm],[cap,y],[cap-arm,y+arm]]),guardWidth]);
   }
 }
 if(corner)beds[0].nodes.push(corner);
 return h.surface(a,{points,gap:13,key,kind:'plate',scale:z,beds});
}
function attachment(a,h,c){
 const {m,g,t}=a,{z,W}=g,{phase,fade,shift,clipRect,group,mix}=h;
 if(!g.attach)return '';
 const {left:L,right:R,top:T,bottom:B,tipY:Y,text,beacon}=g.attach;
 const p=phase(t,.351,.631),q=phase(t,.473,.698);
 if(!p)return '';
 const r=paintRail(a,h,'bottom',c.top,16),hasTip=r.tip!=='none',tipR=41;
 const outside=terminalExtent(r.tip,tipR,r.thick,8);
 // The inside 45° return needs sqrt(2) times the offset along its x axis.
 const notch=38-18*Math.SQRT2;
 const shape=[[L-18,T-18],[R+18,T-18],...(hasTip?[[R+18,Y-outside+18],[R+outside,Y],[R+18,Y+outside-18]]:[]),
  [R+18,B+18],[L-18,B+18],[L-18,Y+notch+18],[L+notch,Y],[L-18,Y-notch-18]];
 const upperSpine=[[L,T+17],[L,T],[R,T],[R,hasTip?Y-tipR:Y+1]];
 const lowerSpine=[[R,hasTip?Y+tipR:Y-1],[R,B],[L,B],[L,Y+38],[L+38,Y],[L,Y-38],[L,T+15]];
 const strip=plateSeat(a,h,'attached',z,shape,upperSpine,lowerSpine,r,r,{x:R,y:Y,R:tipR});
 const upper=ribbon(h,upperSpine,r,'attached-cap');
 const lower=ribbon(h,lowerSpine,{...r,color:mix(r.color,c.deep,.21)},'attached-base');
 const terminal=socket(h,r,R,Y,tipR,c.guard);
 let marker='';
 if(beacon){
  // Only the tracking variant has a luminous pointer at the return notch.
  const blink=.89+.11*Math.cos((Math.min(t,.72)-.54)*Math.PI*3);
  const wedge=ribbon(h,[[L-5,Y-43],[L+38,Y],[L-5,Y+43]],{...r,profile:'solid',thick:23,color:mix(c.edge,'#35f6ff',.62)},'tracking-return');
  marker=fade(blink,group(addFX(a,'notch',11,.96),wedge));
 }
 let railArt=strip+upper+lower+terminal+marker;
 if(p<1)railArt=clipRect(a,'pair-extend',L-55,T-25,W*p,B-T+51,fade(Math.min(p*2.4,1),railArt));
 let content=h.textBox(a,text,'attached-caption',a.c.text,10*z);
 if(q<1)content=clipRect(a,'pair-text',text.x-3,T*z,(text.w+6)*q,(B-T)*z,shift(-17*z*(1-q),0,content));
 return group('data-role="attached-plate"',local(h,z,railArt)+fade(q,content));
}
function term(a,h){
 const {m,g,t}=a,{z,W,L,R,T,B,Y}=g,{n,path,line,group,phase,clipRect,transform,fade,shift,ring,dm}=h,c=palette(a);
 const top=paintRail(a,h,'top',c.top,13),lower=m.plate==='paired'?{...top,color:h.mix(top.color,c.deep,.27)}:paintRail(a,h,'bottom',c.bottom,12.5),tip=top.tip;
 const rubyLead=m.plate==='ruby'?.170:.178;
 const pin=phase(t,0,rubyLead),run=phase(t,rubyLead-.008,rubyLead+.125);
 const edge=phase(t,rubyLead+.060,rubyLead+.158),foot=phase(t,rubyLead+.103,rubyLead+.188);
 const cross=phase(t,rubyLead-.016,rubyLead+.061),chars=phase(t,rubyLead+.021,rubyLead+.207);
 const face=phase(t,rubyLead+.062,rubyLead+.191);
 if(!pin)return '';
 const dx=L+8,dy=T+5,hasTip=tip!=='none';
 // A compact one-line notice cannot accept a full-height guard. Shrink the
 // terminal, not its diagonal or the return inset, to preserve a clean miter.
 const tipR=Math.min(38,(Y-T-36)/1.66),outside=terminalExtent(tip,tipR,top.thick,9);
 const shellPoints=[[dx-95,T-10],[dx,T-105],[dx+88,T-17],[R-28,T-17],[R+16,T+27],
  ...(hasTip?[[R+16,Y-outside+16],[R+outside,Y],[R+16,Y+outside-16]]:[]),
  [R+16,B+17],[L+37,B+17],[L-16,B-36],[L-16,T+61]];
 const topArtSpine=[[dx-77,T-6],[dx,T-83],[dx+83,T],[R-34,T],[R,T+34],[R,hasTip?Y-tipR:Y+1]];
 const lowerArtSpine=[[R,hasTip?Y+tipR:Y-1],[R,B],[L+41,B],[L,B-41],[L,T+23]];
 const skin=plateSeat(a,h,'term',z,shellPoints,topArtSpine,lowerArtSpine,top,lower,{x:R,y:Y,R:tipR},[dx,dy,66]);
 const pegKind=m.icon||'fold',col=m.theme==='green'?'#e2fcc8':c.token,border=m.theme==='gold'&&m.plate==='paired'?'#ffecb2':c.edge;
 let sign='';
 if(!a.baseOnly&&pegKind!=='none'){
   if(pegKind==='fold')sign=local(h,1.66,labyrinth(a,h,col));
   else if(pegKind.startsWith('data:'))sign=h.customImage(a,pegKind,51,'term-glyph');
   else sign=h.symbol(a,pegKind,48);
 }
 const ignition=1-phase(t,rubyLead+.028,rubyLead+.117);
 let badge=path(dm(0,0,66),m.shellColor||c.deep,'fill-opacity=".92"')+ring(0,0,65,51,border)+
  ring(0,0,65,62.3,h.mix(border,'#ffffff',.61))+ring(0,0,49,47,c.top)+group(addFX(a,'sigil',3.4,.33),sign);
 if(ignition>0){
  badge+=fade(.70*ignition,path(dm(0,0,54),col));
  badge=group(addFX(a,'seed',5,.58),badge);
 }
 const topArt=ribbon(h,topArtSpine,top,'upper-rail');
 const lowerArt=ribbon(h,lowerArtSpine,lower,'lower-rail');
 const terminal=hasTip?socket(h,top,R,Y,tipR,c.guard):'';
 let art=fade(face,skin);
 if(run>0)art+=clipRect(a,'term-top',0,0,dx+18+(W-dx)*run,B+30,topArt);
 if(edge>0)art+=fade(edge,terminal);
 if(foot>0)art+=clipRect(a,'term-foot',0,0,W,B*foot+28,fade(foot,lowerArt));
 art+=fade(pin,shift(dx,dy,local(h,pin*(1+.19*ignition),group('data-role="corner-badge"',badge))));
 let final=local(h,z,art);
 if(g.close&&cross>0){
  const ds={...a,c:{...a.c,tip:c.edge,shadow:c.deep,text:'#fffefa',shell:c.deep},interactive:a.interactive&&t>=duration(m)-.002};
  final+=fade(cross,transform(g.close.x,g.close.y,cross,cross,h.dismiss(ds)));
 }
 let words='';
 if(!a.baseOnly){
  if(g.pairs.length){
   words=g.pairs.map((p,i)=>group('data-pair="'+i+'"',h.textBox(a,p.title,'heading',a.c.text)+h.textBox(a,p.subtitle,'reading',a.c.text,30*z))).join('');
  }else words=h.textBox(a,g.title,'heading',a.c.text,Math.min(35*z,g.title.w*.06))+h.textBox(a,g.subtitle,'reading',a.c.text,8*z);
 }
 if(words&&chars>0){
  if(chars<1){
   const charge=phase(t,rubyLead+.019,rubyLead+.109),clear=phase(t,rubyLead+.077,rubyLead+.195);
   const travel=1-chars,drift=travel*31*z;
   const blurred=smear(a,h,'rush',(29*travel+1)*z,shift(-drift,0,words));
   const start=g.title.x-19*z,span=g.title.w+38*z;
   const ghost=fade(.39*travel,shift(27*z,0,blurred));
   const trail=clipRect(a,'term-drag',start+span*clear,T*z,span*(1-clear),(B-T)*z,blurred+ghost);
   const clearWords=clipRect(a,'term-settle',start,T*z,span*clear,(B-T)*z,words);
   words=clipRect(a,'term-heading',start,T*z,span*(g.pairs.length?.80+.20*charge:.47+.53*charge),(B-T)*z,trail+clearWords);
  }
  final+=fade(Math.min(1,chars*4.6),words);
 }
 const reading=g.pairs.length?'segmented':g.subtitle?'phrase':g.attach?'attached':'none';
 return group('data-role="corner-plate" data-reading="'+reading+'"',final+attachment(a,h,c));
}
// A profession mark is independent of its mount. The same symbol can be
// rendered on a card or inside the menu. In motion the mount lags the mark.
function crestInk(a,h,key){
 const colors={
  green:['#f5fff9','#c5fff4','#83ffba','#60f577'],
  blue:['#f2f6ff','#c5d3ff','#93e9ff','#6dffcc'],
  violet:['#fff7ef','#fac8cc','#f59bc5','#e752ac'],
  stone:['#f1f9ff','#d8f6ff','#adcedd','#74bed2'],
  amber:['#fffdf3','#ffdfbe','#ffbe75','#f28252'],
  gold:['#f4ffff','#fffee8','#fbffad','#ffdf74']
 }[a.m.theme]||['#fffefa',a.c.accent,a.c.tip];
 const id='em-crest-'+key;
 if(a.defs.includes('id="'+a.id+'-'+id+'"'))return 'url(#'+a.id+'-'+id+')';
 return h.gradient(a,id,colors,true);
}
// All commands in these short motifs are absolute pairs. Mirroring the
// coordinates lets separate leaves and petals share one vertical wash.
function mapPairs(d,fn){return d.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>fn(+x,+y).join(' '));}
function crest(a,h,key,r,withFrame=false){
 if(!crests.includes(key))key='moon';
 const {path,line,poly,group,shift,n}=h,ink=crestInk(a,h,key);
 const shell=a.m.shellColor||h.mix(a.c.shell,'#010709',.29),alpha=h.n(a.m.kind==='STATUS'?Math.sqrt(a.m.shellOpacity):a.m.shellOpacity),attr='fill-opacity="'+alpha+'"';
 let frame='',mark='',mode=key==='moon'?'hex':['tree','heart'].includes(key)?'round':['swords','notes','wind'].includes(key)?'square':'diamond';
 if(withFrame){
  const point=mode==='hex'?[[-302,0],[-151,-264],[151,-264],[302,0],[151,264],[-151,264]]:
    mode==='square'?[[-223,-223],[223,-223],[223,223],[-223,223]]:
    [[-306,0],[0,-306],[306,0],[0,306]];
  if(mode==='round'){
   frame='<circle r="274" fill="'+shell+'" '+attr+' stroke="'+a.c.rim+'" stroke-opacity=".40" stroke-width="3"/>'+
    '<circle r="240" fill="none" stroke="'+ink+'" stroke-width="28"/>';
  }else {
   const shape=poly(point),d=mode==='square'?17:18,w=mode==='square'?25:29;
   frame=path(shape,shell,attr+' stroke="'+a.c.rim+'" stroke-width="3" stroke-opacity=".40"')+
     path(poly(h.inset(point,d))+poly(h.inset(point,d+w)),ink,'fill-rule="evenodd"');
  }
 }
 if(!a.baseOnly){
  if(key==='moon'){
   mark=path('M-46 -118C-96 -81 -77 19 -1 21C69 22 101 -66 54 -115Q84 -104 100 -90C121 -28 72 47 0 48C-67 48 -122 -18 -94 -87Q-73 -108 -46 -118Z M-132 -63C-130 21 -58 74 0 68C65 70 121 17 128 -61Q160 -24 173 13C97 148 -95 155 -175 16Q-163 -25 -132 -63Z',ink);
  }else if(key==='shield'){
   mark=path('M0 -147L120 -105V26Q120 97 0 170Q-120 97 -120 26V-105Z M0 -126L-100 -91V27Q-100 80 0 147Q100 80 100 27V-91Z',ink,'fill-rule="evenodd"')+
     path('M0 -108L84 -79V-11H0V125Q-84 73 -84 20V-11H0Z',ink);
  }else if(key==='tree'){
   const leaves='M34 -65Q26 -91 42 -106Q58 -122 89 -111Q98 -81 79 -68Q64 -56 34 -65Z M57 15Q46 -28 71 -47Q93 -68 141 -50Q150 -1 119 14Q95 33 57 15Z M78 113Q65 56 106 33Q144 7 194 40Q201 109 155 123Q116 138 78 113Z';
   const stems='M8 -51L37 -66M24 40L61 13M39 140L81 115';
   const flip=d=>mapPairs(d,(x,y)=>[-x,y]);
   const crown='M0 -113Q-49 -155 0 -178Q49 -155 0 -113Z M-56 199L-3 -122L3 -122L56 199Z';
   mark=line(stems+flip(stems),ink,10)+path(crown+leaves+flip(leaves),ink);
  }else if(key==='swords'){
   // The square, its pale mark and four command diamonds are three layers.
   const half=path('M-111 -168L-61 -90Q-65 12 69 63L62 88Q-126 31 -111 -168Z M84 46L99 50 94 68 137 80 125 115Q116 148 79 139Q52 131 62 102Z M85 86L79 105Q75 120 90 122Q107 125 111 109L115 95Z',ink,'fill-rule="evenodd"')+
    '<circle cx="149" cy="116" r="14" fill="'+ink+'"/>';
   mark=shift(0,9,half+group('transform="scale(-1 1)"',half));
  }else if(key==='heart'){
   // D28.75 · keep a cutout at the crossing of the two hearts.
   mark=path('M-4 129L-25 110C-4 67 -41 20 -91 45C-115 13 -155 -25 -155 -68C-155 -151 -53 -163 -4 -91C34 -161 146 -155 146 -69C146 -7 70 64 -4 129Z M-95 146C-121 128 -154 99 -154 78C-154 54 -124 43 -94 60C-72 43 -42 54 -42 78Q-42 104 -95 146Z',ink);
  }else if(key==='notes'){
   // D30.75 · a double beam, not a flat pair of noteheads.
   mark=path('M-60 -161L142 -94V114C142 161 36 185 19 141C6 102 70 66 114 80V-8L-31 -57V48C-31 102 -145 116 -155 73C-165 36 -106 0 -60 14Z M-31 -119V-88L114 -39V-70Z',ink,'fill-rule="evenodd"');
  }else if(key==='wind'){
   // B3.95 · four hooked petals, four gaps and an open eye.
   let pinwheel='';
   for(let i=0;i<4;i++){
    const leaf='M-22 -44C11 -66 -18 -73 17 -96C67 -130 128 -123 168 -64C84 -111 82 -30 48 -22C32 -20 26 -5 38 7L-10 17Z';
    // Rotate the geometry, not the paint, to share one vertical ramp.
    pinwheel+=mapPairs(leaf,(x,y)=>[[x,y],[-y,x],[-x,-y],[y,-x]][i]);
   }
   const mask=a.id+'-em-wind-eye';
   if(!a.defs.includes('id="'+mask+'"'))a.defs+='<clipPath id="'+mask+'"><path d="M-180 -180H180V180H-180Z M-14 0A14 14 0 1 0 14 0A14 14 0 1 0 -14 0Z" clip-rule="evenodd"/></clipPath>';
   mark=group('clip-path="url(#'+mask+')"',path(pinwheel+'M41 0A41 41 0 1 1 -41 0A41 41 0 1 1 41 0Z',ink));
  }else{
   mark=local(h,1.88,path('M-58 -46V-68Q-58 -82 -44 -82Q-31 -82 -29 -70Q-27 -82 -14 -82Q0 -82 1 -70Q3 -82 16 -82Q30 -82 31 -70Q34 -82 46 -82Q61 -82 61 -67V-26Q61 -14 48 -11Q37 -11 32 -22Q27 -10 16 -11Q2 -12 2 -26V-46Z M-65 -34Q-65 -42 -56 -42H-3V-27Q-13 -12 -24 -9H-44V-4H-26Q-1 -3 -1 23V62H5V21Q5 2 -12 -6Q-2 -8 2 -14Q15 2 32 -13Q47 0 61 -13V32Q61 42 52 42H40V83H-40V42H-56Q-65 42 -65 33Z',ink));
  }
 }
 const extent=withFrame?310:crestExtent[key];
 return group('data-role="crest" data-crest="'+key+'" data-mount="'+(withFrame?mode:'mark')+'" transform="scale('+n(r/extent)+')"',
   (frame?group('data-role="crest-frame"',frame):'')+(mark?group('data-role="crest-mark"',mark):''));
}
function commandIcon(a,h,key,k){
 if(a.baseOnly||key==='none')return '';
 const {path:p,line,group,gradient}=h;
 const hue=(name,v)=>gradient(a,'em-cmd-'+k+'-'+name,v,true);
 let out='';
 if(key==='equip'){
  out=group('stroke="#4e6f77" stroke-width="1.38" stroke-linejoin="round"',
   p('M-10 -25 -16 -21 -18 1 -16 9 -21 18 -10 29 0 38 11 28 21 17 16 8 18 1 16 -21 9 -25Z',hue('mail',['#e3ffff','#cfe0eb','#a4b5dd']))+
   p('M-11 -29 -7 -35 -4 -35 -4 -28 4 -28 4 -35 7 -35 11 -29 9 -21 -9 -21Z','#e1f5f1')+
   p('M-11 -26Q-22 -25 -26 -10Q-21 -6 -15 -12L-9 -20Z M11 -26Q22 -25 26 -10Q21 -6 15 -12L9 -20Z','#d2ebe7')+
   p('M-17 2Q0 5 17 2L17 6Q0 9 -17 6Z','#96aebf')+p('M-3 2L0 0 3 2 3 7 0 9 -3 7Z','#617887')+p('M-6 12L-9 28 M6 12L9 28','none'));
 }else if(key==='item'){
  out=group('stroke="#175065" stroke-width="1.6" stroke-linejoin="round"',
   p('M-26 -4 L-2 15 24 -6 21 16 -2 37 -25 16Z',hue('chest',['#5ecfd8','#4a96f2','#2444ba']))+
   p('M-26 -5Q-26 -18 -10 -28Q9 -40 21 -24Q25 -17 24 -6L-1 17Z',hue('lid',['#62fff3','#46d9ed','#4ca1ed']))+
   p('M-26 -5Q-25 -18 -15 -16Q-5 -12 -1 17Z','#65eded')+p('M-1 17L-2 36 M-25 -5L-1 16 24 -6','none')+p('M7 9L13 4 12 11 7 15Z','#8ebfde'));
 }else if(key==='quest'){
  out=group('transform="rotate(40)" stroke="#74592d" stroke-width="1.5" stroke-linejoin="round"',
   p('M-23 -25H18Q24 -24 22 -18Q21 -14 16 -13L16 27H-20V-13Q-17 -19 -23 -25Z','#ecca78')+
   p('M-21 -25H20L19 -20H-17Z','#f6d17e')+
   p('M-12 -17C-4 -8 -17 -3 -9 12 M-5 -17C3 -8 -10 -3 -2 12 M2 -17C10 -8 -3 -3 5 12 M9 -17C17 -8 4 -3 12 12','none','stroke-width="3.2"')+
   p('M-21 11H18Q26 11 26 19Q26 28 18 28H-21Q-29 28 -29 19Q-29 11 -21 11Z',hue('scroll',['#f2d881','#ffbd5d','#df8a30']))+
   '<ellipse cx="19" cy="19.5" rx="5.6" ry="7.5" fill="#edc376"/><ellipse cx="19.6" cy="19.5" rx="2.65" ry="3.55" fill="#71552c"/>');
 }else{
  out=p('M0 -36L7 -10 32 0 7 10 0 35 -7 10 -31 0 -7 -10Z M-21 -14 -11 -25 -11 -15Z M12 -24 22 -14 12 -15Z M-21 14 -11 15 -11 24Z M12 15 22 14 12 24Z',hue('star',['#b7ffa7','#73ff70','#38e761']));
 }
 return group('data-role="command-icon" data-emblem="'+key+'" '+addFX(a,'mark-light',2.7,.29),out);
}
// C4 / A10.65 · the bookmark has two different diamonds. The large one
// receives the return rail; the small one belongs to the right terminal.
// Both the painted rim and the hit geometry use this same local path.
function commandFrame(m,h){
 const cx=92.5,cy=91.5,outer=61,inner=47,stop=330,y=114,tipR=18.8;
 const cap=84,base=144,rim=7,top=m.rails?.top||{},tip=top.tip||'guard';
 const thick=11*h.clamp(+top.thickness||1,.7,1.3);
 const end=terminalExtent(tip,tipR,thick,11.2);
 const P=[stop+10,68],Q=[stop+23,81],S=Q[0],V=S-stop;
 const body=[[9.5,cap],[cx,1],[159.5,68],P,Q,
  ...(end?[[S,y-end+V],[stop+end,y],[S,y+end-V]]:[]),[S,160],[85.5,160]];
 const close=m.close?h.midClose(P,Q,13,rim):null;
 const topPath=[[25,cap],[cx,16.5],[160,cap],[stop,cap],[stop,end?y-tipR:y+1]];
 const bottomPath=[[stop,end?y+tipR:y-1],[stop,base],[cx,base]];
 return {cx,cy,outer,inner,stop,y,tipR,cap,base,rim,body,topPath,bottomPath,close};
}
function menuLayout(m,h){
 const z=m.width/1510,X=736,Y=410;
 const face=commandFrame(m,h);
 const topInk=face.cap+5.5*(m.rails?.top?.thickness||1),bottomInk=face.base-5.5*(m.rails?.bottom?.thickness||1);
 const clearance=bottomInk-topInk;
 const slots=[[192,198,1.57],[1028,366,1.47],[940,646,1.46],[244,659,1.54]];
 const compact=['tree','heart','swords','notes','wind'].includes(m.crest);
 if(compact){slots[1][0]-=13;slots[2][0]-=3;slots[0][0]+=40;slots[3][0]+=16;}
 const rows=slots.map(([x,y,s],i)=>{
   const input=m.rows[i]||{},label=input.label??'',value=commands.includes(input.value)||input.value==='none'?input.value:commands[i];
   // Use the clear space *between painted rails*, not the centerlines.
   // Romanized labels can carry both high accents and low descenders.
   const latin=label.normalize('NFD').replace(/[\u3099\u309a]/g,'');
   const accent=/\p{M}/u.test(latin),descender=/[gjpqy\u0327\u0328]/.test(latin);
   const roomFactor=accent&&descender?1.36:accent?1.22:descender?1.12:1;
   const font=Math.min(Array.from(label).length<3?45.5:40.2,(clearance-4.7)/roomFactor);
   let title=h.box(label,147,0,156,font,18.25,'center',h.serif,1.08);
   // Fitting the actual glyphs keeps a 16-character wide Latin label whole.
   for(let min=17.75;title.lines.length>2&&min>=12;min-=.5)title=h.box(label,147,0,156,min,min,'center',h.serif,1.11);
   if(title.lines.length>2){
     // A command remains a compact label. The original is preserved as the
     // accessible name and in the saved model if an external file exceeds it.
     const cut=title.lines[1];title.lines=[title.lines[0],Array.from(cut).slice(0,-1).join('')+'…'];title.h=2*title.lineHeight;
   }
   const shift=title.lines.length>1?0:(accent&&!descender ? .062 : descender&&!accent ? -.081 : 0)*title.font;
   h.center(title,topInk+shift,clearance);
   const sx=u=>h.round(z*(x+s*(u-face.cx))),sy=v=>h.round(z*(y+s*(v-face.cy)));
   const c=face.close,close=c?{x:sx(c.x),y:sy(c.y),r:h.round(c.r*s*z)}:null;
   return {value,label,x,y,s,title,anchor:{x:h.round(z*x),y:h.round(z*y)},close};
 });
 return {kind:m.kind,width:m.width,height:Math.ceil(810*z),scale:1,anchor:{x:h.round(X*z),y:h.round(Y*z)},X,Y,z,face,rows,portrait:null,icon:{x:h.round(X*z),y:h.round(Y*z),r:h.round(170*z)},close:null};
}
function menuSkin(a,h){
 const c=palette(a);
 const [hi,lo,ring,tip]=({
 green:['#099337','#105d2a','#70e991','#fffbc3'],blue:['#16517d','#103a5a','#6fcee5','#c8f7bc'],
 violet:['#a5235b','#74193e','#fc8bc8','#f8c0ec'],gold:['#beb42d','#927e15','#fff284','#fffada']
 })[a.m.theme]||[c.top,c.bottom,c.edge,c.guard];
 return {hi,lo,ring,tip};
}
function hit(a,h,att,caption,body){
 const word=att.includes('data-word-choice');
 return a.interactive?h.group(att+' role="button" tabindex="0" style="cursor:pointer'+(word?';--lh-hover:'+h.choicePaint(a).hover:'')+'" aria-label="'+h.esc(caption)+'"',body):body;
}
function commandTrack(a,h,key){
 const style=menuSkin(a,h);
 return paintRail(a,h,key,key==='bottom'?style.lo:style.hi,11);
}
function commandCard(a,h,j,progress,movement){
 const {m,g}=a,{n,path,ring,dm,fade,phase,mix,poly,group,shift,clipRect,transform}=h;
 const slot=g.rows[j],selected=m.selected===j,style=menuSkin(a,h);
 const {cx,cy,outer,inner:hole,stop,y,tipR,rim,body,topPath,bottomPath,close}=g.face;
 const T=paintRail(a,h,'top',style.hi,11),B=paintRail(a,h,'bottom',style.lo,11);
 let plate=foundation(a,h,body,g.z*slot.s,h.mix(a.c.shell,'#07100a',.52),rim,'command');
 const markInk=h.gradient(a,'em-entry-'+j,[style.ring,mix(style.ring,style.hi,.42),style.lo],true);
 const glyph=slot.value;
 // Let the strands run *under* the foreground band, not just touch its
 // mathematically exact edge. This prevents an antialiasing gap at 1×.
 const receive=v=>cx+Math.max(0,cy+(outer+hole)/2-v);
 const edge=ribbon(h,topPath,T,'command-cap')+
    ribbon(h,bottomPath,B,'command-base',receive)+socket(h,T,stop,y,tipR,style.tip);
 const icon=shift(cx,cy,ring(0,0,outer,hole,markInk,'data-role="command-diamond"')+commandIcon(a,h,glyph,j));
 let words=h.wordInk(a,slot.title,'command-label',a.c.text,Array.from(slot.label).length===2?20:1,
   {on:selected,max:8,axis:y,stop:T.tip==='none'?stop-T.thick/2:stop-tipR-terminalGeometry(tipR,T.thick).k});
 if(progress<1){
  if(progress<.08)words='';
  else words=fade(progress,group(addFX(a,'menu-smear','4 .15',.38),transform(145,114,1+.18*(1-progress),1,words)));
 }
 const open=progress>=.99999&&movement>=.99999;
 let inner=plate+edge+icon+words;
 if(!open){
  inner=clipRect(a,'card-show-'+j,0,-8,151+248*progress,186,fade(Math.min(1,progress*4),inner));
  const shock=1-phase(progress,0,.48);
  if(shock>0)inner+=fade(shock,shift(cx,cy,path(dm(0,0,75),a.c.shell,'fill-opacity=".85"')+ring(0,0,66,50,markInk)+
   group(addFX(a,'travel',4,.55),local(h,1.63,labyrinth(a,h,'#fffcbc')))));
 }
 if(open)inner=hit(a,h,'data-command="'+j+'" data-word-choice="" aria-pressed="'+selected+'"',slot.label||commands[j],inner);
 if(close&&progress>.55){
  const ctx={...a,interactive:a.interactive&&open,g:{...g,close},c:{...a.c,tip:style.ring,shadow:a.c.shell,text:'#fffdf4'}};
  inner+=fade(phase(progress,.56,.98),h.dismiss(ctx,{command:j,label:'收起 '+(slot.label||commands[j])}));
 }
 const posX=g.X+(slot.x-g.X)*movement,posY=g.Y+(slot.y-g.Y)*movement-24*Math.sin(movement*Math.PI),sc=slot.s*(.29+.71*movement);
 return group('data-role="command" data-index="'+j+'" data-slot="'+slot.value+'" data-open="'+n(progress)+'" data-travel="'+n(movement)+'" transform="translate('+n(posX)+' '+n(posY)+') scale('+n(sc)+') translate('+n(-cx)+' '+n(-cy)+')"',inner);
}
function menu(a,h){
 const {m,g,t}=a,{phase,fade,shift,transform,group,n}=h;
 const key=crests.includes(m.crest)?m.crest:'moon',moon=key==='moon',shield=key==='shield';
 const arc=moon&&m.icon==='fold'&&t<.23?phase(t,.002,.147):0;
 const start=moon?.106:0;
 const mark=phase(t,start,moon?.207:shield?.062:.098),mount=phase(t,moon?.17:shield?.107:.097,moon?.287:shield?.191:.224);
 let hub='';
 if(arc>0)hub+=fade(1-mark,h.line('M-167 -42C-90 132 92 140 171 -43','#9fffee',9,'stroke-linecap="round" pathLength="1" stroke-dasharray="'+n(arc)+' 2" '+addFX(a,'arc',6.5,.73)));
 if(mount>0){
  crestInk(a,h,key); // Define in the real context even for empty/custom marks.
  hub+=fade(mount,local(h,.73+.27*mount,group(addFX(a,'center-light',4,.31),crest({...a,baseOnly:true},h,key,310,true))));
 }
 if(mark>0&&!a.baseOnly&&m.icon!=='none'){
  let emblem='';
  if(m.icon==='fold')emblem=crest(a,h,key,crestExtent[key]);
  else if(m.icon&&m.icon.startsWith('data:'))emblem=h.customImage(a,m.icon,186,'center-custom');
  else emblem=h.symbol(a,m.icon,184);
  const s=moon?.84+.16*mark:mark;
  hub+=fade(mark,transform(0,0,s,moon?.44+.56*mark:s,group(addFX(a,'center-ink',4,.24),emblem)));
 }
 if(t>=duration(m)-.002)hub=hit(a,h,'data-command-hub="" aria-expanded="'+(!m.collapsed)+'"',m.collapsed?'展开四向菜单':'收起或还原指令',hub);
 let out=shift(g.X,g.Y,group('data-role="center" data-core="'+key+'" data-mark="'+n(mark)+'" data-mount="'+n(mount)+'"',hub));
 const timings=moon?[[.224,.358,.388,.56],[.447,.574,.602,.76],[.345,.502,.522,.679],[.284,.44,.46,.632]]:
  shield?[[.079,.157,.173,.335],[.193,.286,.31,.459],[.159,.281,.30,.405],[.125,.221,.261,.439]]:
         [[.118,.252,.275,.445],[.258,.372,.399,.587],[.226,.333,.352,.526],[.173,.292,.326,.492]];
 if(!m.collapsed){
  for(let j=0;j<4;j++){
   if(Array.isArray(m.hiddenCommands)&&m.hiddenCommands.includes(j))continue;
   const [x,y,z,w]=timings[j],travel=phase(t,x,y),reveal=phase(t,z,w);
   if(travel>0)out+=commandCard(a,h,j,reveal,travel);
  }
 }
 return local(h,g.z,out);
}
function layout(m,h){
 if(m.kind==='MENU')return menuLayout(m,h);
 if(m.plate==='braid')return compactBraidLayout(m,h);
 return m.plate==='race'?raceLayout(m,h):plateLayout(m,h);
}
function render(a,h){
 if(a.m.kind==='MENU')return menu(a,h);
 if(a.m.plate==='braid')return compactBraid(a,h);
 return a.m.plate==='race'?race(a,h):term(a,h);
}
// D 38.27: the command lights first, then a small diamond flashes inside
// its emblem. This is feedback to a deliberate action, not part of entry.
// Keep it on the live node so re-rendering and exporting are deterministic.
function pulse(el,index){
 if(!el||!Number.isInteger(index)||index<0||index>3||
    root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return false;
 const hit=el.querySelector('[data-command="'+index+'"][aria-pressed="true"]');
 const gem=hit?.querySelector('[data-role="command-diamond"]'),card=hit?.parentNode;
 if(!gem||typeof card?.animate!=='function')return false;
 const duration=214;
 const seed=gem.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path');
 seed.setAttribute('data-role','command-pulse');
 seed.setAttribute('d','M0 -38L38 0 0 38 -38 0Z');
 seed.setAttribute('fill','#f6fff2');seed.setAttribute('opacity','0');
 seed.setAttribute('pointer-events','none');seed.setAttribute('aria-hidden','true');
 seed.style.transformOrigin='0 0';seed.style.filter='blur(3px) drop-shadow(0 0 6px #cefff8)';
 gem.parentNode.append(seed);
 const light=(offset,gain,alpha)=>({offset,filter:'brightness('+gain+') drop-shadow(0 0 5px rgba(173,255,246,'+alpha+'))'});
 card.animate([light(0,1,0),light(.17,1.58,.52),light(.65,1.49,.44),light(.84,1.09,.08),light(1,1,0)],{duration});
 const shine=seed.animate([{offset:0,opacity:0,transform:'scale(.66)'},{offset:.61,opacity:0,transform:'scale(.66)'},
  {offset:.8,opacity:.98,transform:'scale(1.06)'},{offset:.9,opacity:.84,transform:'scale(.96)'},
  {offset:1,opacity:0,transform:'scale(.68)'}],{duration});
 shine.onfinish=shine.oncancel=()=>seed.remove();
 return true;
}
root.LHemblems=Object.freeze({sample,duration,layout,render,crest,pulse,commandTrack});
})(typeof window!=='undefined'?window:globalThis);
