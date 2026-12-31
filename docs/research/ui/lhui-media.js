/* LHUI 15 · apertures and replaceable inserts. Load before lhui-core.
 * Both examples are ordinary PANEL assemblies. Their glass has a real hole.
 * The edge tool follows the opening, never the bounding box of a bitmap.
 * The map is a frame, NOT a replacement for the unavailable Mini Map badge.
 * The reference stills show only parts of the rim; occluded returns, exact
 * hues, the motion and the illustrated calibration grids are interpretations.
 */
;(function(root){'use strict';
const modes=['zoom','worldmap'],checked=new Set();
function bitmap(s){
 if(typeof s!=='string'||s.length>1800000||s.length<48)return '';
 if(checked.has(s))return s;
 const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(s);
 if(!m||m[2].length%4)return '';
 try {
  const b=typeof root.atob==='function'?root.atob(m[2]):Buffer.from(m[2],'base64').toString('latin1');
  const byte=i=>b.charCodeAt(i),be=i=>byte(i)*256+byte(i+1),
    le=i=>byte(i)+256*byte(i+1),tri=i=>le(i)+65536*byte(i+2),u32=i=>tri(i)+16777216*byte(i+3);
  let w=0,h=0;
  if(m[1]==='png'){
   if(!b.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR')||b.includes('acTL')||!b.endsWith('IEND\xae\x42\x60\x82'))return '';
   w=be(16)*65536+be(18);h=be(20)*65536+be(22);
  }else if(m[1]==='jpeg'){
   if(be(0)!==0xffd8||be(b.length-2)!==0xffd9)return '';
   for(let i=2;i+8<b.length;){
    if(byte(i)!==255)break;
    while(i<b.length&&byte(i)===255)i++;
    const marker=byte(i++),size=be(i);
    if(size<2||i+size>b.length||marker===218)break;
    if([192,193,194].includes(marker)&&size>=8){h=be(i+3);w=be(i+5);break;}
    i+=size;
   }
  }else{
   if(b.slice(0,4)!=='RIFF'||u32(4)+8!==b.length||b.slice(8,12)!=='WEBP')return '';
   let frame=0,ew=0,eh=0;
   for(let i=12;i+8<=b.length;){
    const type=b.slice(i,i+4),len=u32(i+4),p=i+8;
    if(p+len>b.length||type==='ANIM'||type==='ANMF')return '';
    if(type==='VP8X'){
     if(len<10||(byte(p)&2))return '';ew=tri(p+4)+1;eh=tri(p+7)+1;
    }else if(type==='VP8 '){
     if(len<10||b.slice(p+3,p+6)!=='\x9d\x01\x2a')return '';
     frame++;w=le(p+6)&16383;h=le(p+8)&16383;
    }else if(type==='VP8L'){
     if(len<5||byte(p)!==47)return '';
     frame++;w=(le(p+1)&16383)+1;h=((u32(p+1)>>>14)&16383)+1;
    }
    i=p+len+(len&1);
   }
   if(frame!==1||ew&&(w!==ew||h!==eh))return '';
  }
  if(!(w>0&&h>0&&w<=4096&&h<=4096))return '';
  if(checked.size>=3)checked.delete(checked.values().next().value);
  checked.add(s);return s;
 }catch(_){return '';}
}
function normalize(p){
 if(!p||Array.isArray(p)||!modes.includes(p.mode))return null;
 const image=bitmap(p.image),fill=p.fill==='clear'?'clear':p.fill==='image'?image?'image':'clear':'grid';
 return {mode:p.mode,fill,image,fit:p.fit==='contain'?'contain':'cover'};
}
function sample(key){
 if(!modes.includes(key))return null;
 const map=key==='worldmap';
 const rail=(color,tip='guard')=>({enabled:!map,thickness:1.30,profile:'solid',tone:1,fold:'up',tip,color:map?'':color});
 return {version:2,kind:'PANEL',template:key,layout:'article',title:'',footer:'',body:'',alignment:'center',
  width:map?780:590,panelHeight:map?456:423,icon:'none',close:false,theme:map?'green':'blue',
  bodyColor:map?'#1b4238':'#122433',bodyOpacity:map?.97:.89,shellColor:map?'#001b14':'#070e12',shellOpacity:.84,
  rails:{top:rail('#5ce0eb'),middle:{enabled:false},label:{enabled:false},bottom:rail('#1b8d81','diamond')},
  kit:{version:1,frame:map?'rect':'cut',rim:'single',bed:'near',trim:'none',
   accent:map?'#28d3a6':'#1453c0',trimColor:map?'#f8feac':'#e9eda9',rimColor:map?'#a4d5b4':'#708594',
   edge:{enabled:true,start:0,length:100,inset:0,width:map?1.35:1.9,color:map?'#ece1cc':'#dce58c',opacity:map?.83:.92},
   shade:{region:'band',color:map?'#001910':'#03080a',opacity:map?.58:.72,from:0,to:100,axis:'y'},
   media:normalize({mode:key})}};
}
// Work in the panel's solved coordinates. Only the two horizontal folds of
// an otherwise ordinary rail are moved, so the live sockets still own the
// returns and the independent × stays exactly on its diagonal.
function zoom(m,g){
 const {top,bottom}=m.rails,{positions:p,weight:w,L,R}=g;
 const near=g.anchorX,far=g.bottomX;
 const free=!g.badge&&!g.twin&&!g.contact&&!g.heading&&!g.origin.top?.reach&&!g.origin.bottom?.reach;
 const bias=free?Math.max(0,Math.min(L+6.05*w*top.thickness,(L+R)*.5)-near):0;
 const upper=top.enabled&&top.fold!=='flat',lower=bottom.enabled&&bottom.fold!=='flat';
 if(free&&(upper||lower)){
  const shift=(x,base,topSide)=>{
   const i=g.outline.findIndex(([px,py])=>Math.abs(px-x)<.01&&(topSide?py<base:py>base));
   if(i<1||!g.outline[i+1])return;
   const group=g.outline.slice(i-1,i+2);
   if(group.some(([px],j)=>j!==1&&Math.abs(px-x)>60))return;
   group.forEach(a=>a[0]+=bias);
   // On the media window the underside follows the bare, upward fold.
   if(!topSide&&bottom.fold==='up')group[1][1]=base-Math.min(w*bottom.thickness*2.15,22);
  };
  if(upper)shift(near,g.topY,true);
  if(lower)shift(far,g.bottomY,false);
  if(upper||lower){
   if(upper){g.anchorX+=bias;g.ports.top.foldX+=bias;g.anchor.x+=bias;}
   if(lower){g.bottomX+=bias;g.ports.bottom.foldX+=bias;}
  }
 }
 const l=L+Math.max(7.5,w*1.45),r=R-Math.max(7.5,w*1.2);
 let t=top.enabled?p.top+Math.max(13,w*top.thickness*2.04):g.topY+13;
 let b=bottom.enabled?p.bottom-Math.max(11,w*bottom.thickness*1.55):g.bottomY-13;
 if(!top.enabled&&(m.close||m.kit.frame==='cut'))t+=Math.min(38,(b-t)*.21);
 if(!bottom.enabled&&m.kit.frame==='cut')b-=Math.min(22,(b-t)*.18);
 if(g.badge)t=Math.max(t,p.top+40);
 if(b<t+16){const mid=(b+t)*.5;t=mid-8;b=mid+8;}
 // If the top track was removed, a large waist terminal can inherit the
 // upper bevel. A fixed cut would let the aperture pass through it. Pick
 // the actual 45° return and leave room for the entire close-key circle.
 const cut=Math.min(6.1,(b-t)/6),points=[[l+cut,t]];
 let northeast=cut;
 if(!top.enabled){
  const heights=[];
  for(let i=0;i<g.outline.length;i++){
   const [x,y]=g.outline[i],[u,v]=g.outline[(i+1)%g.outline.length];
   if((x<=r)!==(u<=r))heights.push(y+(r-x)*(v-y)/(u-x));
  }
  if(heights.length)northeast=Math.max(cut,Math.min(...heights)+Math.SQRT2*(g.gap+3)-t);
  if(g.close)northeast=Math.max(northeast,r-t-(g.close.x-g.close.y)+Math.SQRT2*(g.close.r+3));
  northeast=Math.min(northeast,r-l-cut-1,b-t-cut-1);
 }
 const fold=(x,y,sgn,d)=>{
  d=Math.min(d,x-l-cut-2,r-x-cut-2,(b-t)*.35);
  if(d>2)points.push([x-sgn*d,y],[x,y+sgn*d],[x+sgn*d,y]);
 };
 if(upper)fold(g.ports.top.foldX,t,1,w*top.thickness*(top.fold==='down'?2.87:2.36));
 points.push([r-northeast,t],[r,t+northeast],[r,b-cut],[r-cut,b]);
 if(lower&&bottom.fold!=='down')fold(g.ports.bottom.foldX,b,-1,w*bottom.thickness*2.93);
 points.push([l+cut,b],[l,b-cut],[l,t+cut]);
 g.aperture=points;
}
// All four corner seats share one construction unit. Stretch only the clear
// runs between ornaments: at narrow widths no diamond becomes a rhombus.
function mapLayout(m,g){
 const top=m.rails.top.enabled,bottom=m.rails.bottom.enabled;
 const L=(g.sides?.left??g.L)+1,R=(g.sides?.right??g.R)-1;
 let T=g.topY+1,B=g.bottomY-1;
 const range=B-T;
 // The stock map has no title bar. When × is added to an otherwise bare
 // rectangle, retreat only the NE corner fittings, not the entire header.
 const localClose=!!g.close&&!top&&!bottom&&!g.heading&&!m.rails.middle.enabled&&m.kit.frame==='rect';
 if(top||g.heading||m.close&&!localClose||m.kit.frame==='cut')T+=Math.min(range*.29,top||g.heading?g.positions.top-g.topY+33:43);
 if(bottom||m.kit.frame==='cut')B-=Math.min(range*.29,bottom?g.bottomY-g.positions.bottom+31:31);
 // A sloping waist transplanted from a notice can reach far beyond its
 // nominal roof cut. Use the two actual side intersections as hard stops.
 for(const x of [L,R]){
  if(localClose&&x===R)continue;
  const ys=[];
  g.outline.forEach(([a,b],i)=>{
   const [c,d]=g.outline[(i+1)%g.outline.length];
   if((a<=x)!==(c<=x))ys.push(b+(x-a)*(d-b)/(c-a));
  });
  if(ys.length>1){T=Math.max(T,Math.min(...ys)+1);B=Math.min(B,Math.max(...ys)-1);}
 }
 const C=(L+R)/2,Y=(T+B)/2,u=Math.max(.02,Math.min((R-L)/2020,(B-T)/1168));
 const setback=localClose?Math.max(0,R-g.close.x+g.close.y-T+Math.SQRT2*(g.close.r+4)):0;
 const inset=localClose?Math.min(Y-T-174*u,Math.max((setback-56*u)*.5,setback-204*u)):0;
 const d=Math.max(0,inset)/u,retreat=localClose?Math.max(0,(g.close.q[1]-T+2)/u-50):0;
 g.mapFrame={L,R,T,B,C,Y,u,d,retreat};
 const tl=(x,y)=>[L+x*u,T+y*u],tr=(x,y)=>[R-x*u,T+y*u],
       bl=(x,y)=>[L+x*u,B-y*u],br=(x,y)=>[R-x*u,B-y*u],
       ct=(x,y)=>[C+x*u,T+y*u],cb=(x,y)=>[C+x*u,B-y*u];
 g.aperture=[tl(134,70),ct(-98,70),ct(-48,120),ct(0,72),ct(48,120),ct(98,70),tr(134+d,70),
  tr(134+d,146+d),tr(58,146+d),[R-58*u,Y-24*u],[R-82*u,Y],[R-58*u,Y+24*u],br(58,146),br(134,146),
  br(134,70),cb(83,70),cb(55,98),cb(38,81),cb(0,119),cb(-38,81),cb(-55,98),cb(-83,70),bl(134,70),
  bl(134,146),bl(58,146),[L+58*u,Y+24*u],[L+82*u,Y],[L+58*u,Y-24*u],tl(58,146),tl(134,146)];
 if(!top&&!bottom&&!m.rails.middle.enabled&&!m.close&&!g.heading)g.anchor={x:C,y:T+48*u};
}
function layout(m,g,h){
 if(!m.kit?.media)return g;
 if(m.kit.media.mode==='worldmap')mapLayout(m,g);else zoom(m,g);
 const xx=g.aperture.map(a=>a[0]),yy=g.aperture.map(a=>a[1]),x=Math.min(...xx),y=Math.min(...yy);
 g.screen={x,y,w:Math.max(...xx)-x,h:Math.max(...yy)-y};
 return g;
}
// The survey marks below are calibration art, not a screenshot, credited
// geography, subtitles or a player overlay. Every mark clips with the image.
function grid(a,h,map){
 const {path,line,group,poly,pts,shift,n,dm}=h,{x,y,w,h:H}=a.g.screen;
 const key=a.id+'-insert-grid',cx=x+w/2,cy=y+H/2,r=Math.min(w,H),step=Math.max(12,r/9);
 const ink=map?'#704e37':'#66aebb',soft=map?'#987051':'#407289';
 const stop=map?['#eee0c1','#d1b99a','#a38164']:['#225165','#142d43','#091624'];
 a.defs+='<radialGradient id="'+key+'" cx="48%" cy="42%" r="79%"><stop stop-color="'+stop[0]+'"/><stop offset=".65" stop-color="'+stop[1]+'"/><stop offset="1" stop-color="'+stop[2]+'"/></radialGradient>';
 let out='<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(H)+'" fill="url(#'+key+')"/>';
 let net='',major='';
 for(let i=-Math.ceil(w/step);i<=Math.ceil(w/step);i++){
  const z=cx+i*step*.5,dx=map?(z-cx)*.125:0;
  const d=pts([[z+dx,y],[z-dx,y+H]]);
  if(i%2===0)major+=d;else net+=d;
 }
 for(let i=-Math.ceil(H/step);i<=Math.ceil(H/step);i++){
  const z=cy+i*step*.5;
  const d='M'+n(x)+' '+n(z)+'h'+n(w);
  if(i%2===0)major+=d;else net+=d;
 }
 out+=line(net,soft,.6,'opacity=".16"')+line(major,ink,.85,'opacity=".27"');
 if(map){
  // A sparse set of bearings lets the frame read on warm, high-key artwork.
  for(const [rx,ry,k] of [[.19,.61,.56],[.78,.32,.44],[.48,.48,1]]){
   const px=x+w*rx,py=y+H*ry,rr=r*k*.1;
   let rays='',wind='';
   for(let j=0;j<16;j++){
    const t=j*Math.PI/8,s=Math.sin(t),c=Math.cos(t),d=j%4===0?rr*1.2:j%2===0?rr*.81:rr*.43;
    rays+=pts([[px,py],[px+w*2*c,py+w*2*s]]);
    const v=[[c*d,s*d],[-s*d*.17,c*d*.17],[s*d*.17,-c*d*.17]];
    wind+=path(poly([v[0],[0,0],v[1]]),ink)+path(poly([v[0],[0,0],v[2]]),'#f7e8c9','stroke="'+ink+'" stroke-width=".68"');
   }
   const circle=z=>'<circle r="'+n(z)+'" fill="none" stroke="'+ink+'" stroke-width=".8"/>';
   const signal=circle(rr*.86)+circle(rr*.72)+circle(rr*.42)+wind+path(dm(0,0,rr*.11),'#feeabd','stroke="'+ink+'" stroke-width="1"');
   out+=line(rays,ink,.68,'opacity=".21"')+group('opacity=".68"',shift(px,py,signal));
  }
 }else{
  // A dark-field target, deliberately independent from the live edge rule.
  const q=r*.182;
  let target='',ticks='',pieces='';
  for(const z of [1,.87,.42])target+='<circle r="'+n(q*z)+'" fill="none" stroke="'+ink+'" stroke-width=".82"/>';
  for(let j=0;j<48;j++){
   const t=j*Math.PI/24,s=Math.sin(t),c=Math.cos(t),d=j%12?j%3?1.06:1.12:1.24;
   ticks+=pts([[q*c,q*s],[d*q*c,d*q*s]]);
  }
  for(const a of [-1,1])for(const b of [-1,1])pieces+=pts([[a*q*1.32,b*q*1.57],[a*q*1.57,b*q*1.57],[a*q*1.57,b*q*1.32]]);
  target+=line(ticks,ink,.93)+line(pieces,'#9bd7cf',1.9)+line(dm(0,0,Math.max(2,q*.135)),'#b5e8d9',1.46);
  out+=group('opacity=".78"',shift(cx,cy,target));
 }
 return out;
}
// The map rail paths supply BOTH the bright strokes and their optional beds.
// The header braid and lower double chevron use different constructions.
function mapRails(a,h){
 const {L,R,T,B,C,Y,u,d,retreat}=a.g.mapFrame,{pts,poly,dm,path,line,n,mix,group}=h,{c,m}=a;
 const jade=c.accent,light=mix(jade,'#b5ffe2',.43),core=mix(jade,'#073e2d',.59);
 const lamp=m.kit.trimColor||'#f8feac',gilt=mix(lamp,'#fffcef',.16);
 // A fine engraved keyline stays with the colored parts, not with the bed.
 // It separates light pins from bright replacement plates even at alpha=0.
 const keyInk=mix(jade,'#030c12',.83),etch=Math.max(.65,u*2.6);
 const engraved=(d,width)=>line(d,keyInk,width+etch,'stroke-opacity=".76" stroke-linecap="square"');
 let out='';
 const draw=(nodes,weight,color,name,gloss=true)=>{
  const d=pts(nodes),w=Math.max(.58,weight*u);
  a.beds.push({key:'map-'+name,d,w,apron:Math.max(.7,7.7*u),nodes:[],branches:[]});
  const stroke=(co,b,attrs='')=>line(d,co,Math.max(.5,w+b*u),attrs+' stroke-linecap="square"');
  return engraved(d,w+(gloss?2.4*u:0))+(gloss?stroke(mix(color,'#d2fff1',.38),2.4,'opacity=".72"')+stroke(color,0)+stroke(mix(color,'#082b2b',.13),-5,'opacity=".63"'):stroke(color,0));
 };
 const lit=(x,y,r,tint=lamp)=>path(dm(x,y,r*u),tint,'stroke="'+keyInk+'" stroke-width="'+n(etch*.77)+'" stroke-opacity=".82"');
 for(const dx of [-1,1]){
  const ax=dx<0?L:R,X=s=>ax-dx*s*u;
  let side='';
  for(const dy of [-1,1]){
   const ay=dy<0?T:B,M=s=>ay-dy*s*u;
   const P=(s,t)=>[X(s),M(t)],V=(s,t)=>[C+dx*s*u,M(t)];
   const bend=dy<0?[[88,37],[58,67],[16,25]]:[[82,37],[31,37],[0,68]];
   const ne=dx>0&&dy<0,step=ne?retreat:0,shift=ne?d:0;
   const rod=[P(65+step,6),P(96+step,37),...bend.map(p=>V(...p))];
   const thread=[P(89+step,6),P(103+step,20),V(dy<0?135:50,20),V(dy<0?121:36,6)];
   side+=draw(rod,14,dy<0?mix(jade,core,.5):core,dy<0?'top':'bottom')+draw(thread,4.6,dy<0?light:jade,'thread',false);
   side+=draw([P(5,61+step),P(30,86+step),[X(30),Y+dy*23*u],[X(7),Y]],11.5,core,'flank');
   side+=draw([P(5,97+step),P(14,106+step),[X(14),Y+dy*38*u],[X(6),Y+dy*30*u]],4.8,light,'flank-light',false);
   const sq=(z,col,w=0)=>{
    const x=78+shift,y=88+shift,q=poly([P(x-z,y-z),P(x+z,y-z),P(x+z,y+z),P(x-z,y+z)]);
    return w?line(q,col,Math.max(.5,w*u)):path(q,col);
   };
   const color=dy<0?light:jade;
   const mountD=dm(X(39+shift),M(46+shift),18.2*u),mountW=Math.max(.65,12.7*u);
   const mount=engraved(mountD,mountW)+line(mountD,color,mountW);
   const seat=sq(29.5,keyInk,15.7)+sq(29.5,color,12)+sq(35.5,mix(color,'#ebffe9',.47),1.8)+sq(16,lamp)+sq(16,keyInk,2.35);
   side+=group('data-role="map-square" data-corner="'+(dy<0?'n':'s')+(dx<0?'w':'e')+'"',mount+seat);
  }
  out+=group('data-role="map-flank"',side)+group('data-role="map-diamond"',lit(X(33),Y,10.8));
 }
 const Q=(s,t)=>[C+u*s,T+u*t],V=(s,t)=>[C+u*s,B-u*t];
 let braid='';
 for(const d of [-1,1]){
  braid+=draw([Q(55*d,7),Q(-47*d,109)],13.6,mix(jade,core,.39),'braid');
  braid+=draw([Q(32*d,6),Q(-43*d,81)],12.7,light,'braid-shine');
  braid+=lit(C+59*d*u,T+36*u,10.2);
 }
 braid+=lit(C,T+48*u,3.9,jade);
 out+=group('data-role="map-cross"',braid);
 const lower=[V(-33,75),V(0,108),V(33,75)];
 const arrow=draw(lower,14,gilt,'vanguard')+draw([V(-29,50),V(0,79),V(29,50)],8,jade,'vanguard')+
   engraved(dm(C,B-31*u,20.8*u),Math.max(.65,14*u))+line(dm(C,B-31*u,20.8*u),lamp,Math.max(.65,14*u))+lit(C,B-57*u,8.7,gilt);
 out+=group('data-role="map-arrow"',arrow);
 return group('data-role="media-frame" data-media="worldmap"',out);
}
function render(a,h){
 const {m,g,id}=a,p=m.kit?.media;
 if(!p||!g.aperture)return '';
 const {group,poly,path,n}=h,mask=id+'-aperture',skin=id+'-open-media';
 const opening=poly(g.aperture);
 a.defs+='<clipPath clipPathUnits="userSpaceOnUse" id="'+skin+'">'+path(poly(g.outline)+opening,'white','clip-rule="evenodd" fill-rule="evenodd"')+'</clipPath>';
 if(g.mapFrame)a.mapPaint=mapRails(a,h);
 if(a.baseOnly||p.fill==='clear')return '';
 const {x,y,w,h:H}=g.screen;
 a.defs+='<clipPath clipPathUnits="userSpaceOnUse" id="'+mask+'">'+path(opening,'white')+'</clipPath>';
 const insert=p.fill==='image'&&p.image?'<image data-role="media-image" x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(H)+'" preserveAspectRatio="xMidYMid '+(p.fit==='contain'?'meet':'slice')+'" href="'+p.image+'" xlink:href="'+p.image+'"/>':grid(a,h,!!g.mapFrame);
 return group('data-role="media-insert" data-media="'+p.mode+'" data-fill="'+p.fill+'" clip-path="url(#'+mask+')"',insert);
}
function overlay(a){return a.mapPaint||'';}
const api=Object.freeze({sample,normalize,layout,render,overlay});
root.LHMedia=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
