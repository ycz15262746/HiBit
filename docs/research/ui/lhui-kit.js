/* LHUI 15 · assembly adapter. No DOM or project state. Uses the same core
 * layout, paths, timing, images and export model as the rest of the studio. */
;(function(root){
'use strict';
const UI=root.LHUI;if(!UI)throw new Error('请先加载 lhui-core.js。');
const keys=['notice','article','zoneinfo','setting','progress','tips','contact','confirm','access','synthesis',...UI.presets.filter(k=>k==='zoom'||k==='worldmap')];
const lanes=['top','label','middle','bottom'], corners=['nw','ne','sw','se'];
const roles={top:'顶轨',label:'短分隔',middle:'腰轨',bottom:'底轨',nw:'左上角标',ne:'右上角标',sw:'左下角标',se:'右下角标'};
const endNames={guard:'菱与端饰',diamond:'空心菱',solid:'实心菱',none:'方端',crown:'折峰',badge:'徽章座'};
const round=n=>Math.round(n*100)/100;
function blank(){
 return UI.normalize({version:2,kind:'PANEL',layout:'article',width:510,panelHeight:224,title:'',body:'',footer:'',
  theme:'green',textSize:23,icon:'none',close:false,kit:{version:1,frame:'rect'},
  rails:{top:{enabled:false,fold:'up'},bottom:{enabled:false,fold:'down',tip:'diamond'},
   middle:{enabled:false,fold:'flat',thickness:.82},label:{enabled:false,fold:'flat'}}});
}
function from(src='blank',stock=true){
 if(src==='blank')return blank();
 if(typeof src==='string'){
  if(!keys.includes(src))throw new Error('此结构不属于说明窗。请选择说明、通知或联系人。');
  src=UI.sample(src,stock);
 }
 if(!src||typeof src!=='object'||src.kind!=='PANEL'||(src.version!==undefined&&src.version!==2))throw new Error('请使用本工坊的 v2 说明窗配置。');
 if(src.kit!=null&&src.kit?.version!==1)throw new Error('装配配置版本不兼容。请保留原文件。');
 if(src.rails!=null&&(!src.rails||Array.isArray(src.rails)||typeof src.rails!=='object'))throw new Error('导轨数据格式有误。');
 if(['frameCount','timeline','framePattern','events'].some(k=>Object.hasOwn(src,k)))throw new Error('请选择 model.json，不是时间轴。');
 const m=UI.normalize({...src,kit:src.kit||{version:1,frame:'cut',bed:src.plateStyle==='dark'?'broad':'near'}});
 for(const k of ['icon','portrait'])if(src[k]&&m[k]!==src[k])throw new Error('图标或头像没有通过检查，请用有效的 PNG 或 JPEG。');
 if(src.kit?.media?.image&&src.kit.media.image!==m.kit?.media?.image)throw new Error('插图没有通过校验，请使用有效的静态 PNG、JPEG 或 WebP。');
 if(m.template&&!keys.includes(m.template))m.template='';
 return m;
}
function retheme(input,theme,opts={}){
 const m=from(input);
 if(!UI.themes.includes(theme))throw new Error('请从现有主题中选择。');
 m.theme=theme;
 if(opts.clear!==false){
  for(const k of lanes)m.rails[k].color='';
  for(const k of ['accent','rimColor','textColor','trimColor'])m.kit[k]='';
  m.shellColor=m.bodyColor='';
 }
 return m;
}
// Only the requested part is copied. Anchors, clearances, layer clips,
// operative colours and the native height are resolved in the target window.
function transplant(target,source,slot){
 const m=from(target),donor=from(source);
 if(lanes.includes(slot)){
  m.rails[slot]={...donor.rails[slot]};
  m.kit.starts[slot]=donor.kit.starts[slot];
  if(slot==='middle')m.alert=donor.alert;
 }else if(corners.includes(slot))m.kit.corners[slot]=donor.kit.corners[slot];
 else if(['bed','rim','trim','frame','edge','shade'].includes(slot))m.kit[slot]=donor.kit[slot];
 else if(slot==='badge')m.icon=donor.icon;
 else if(slot==='close')m.close=donor.close;
 else throw new Error('只能接入同名插槽。');
 return from(m);
}
function demo(key='harbor'){
 if(['zoom','worldmap'].includes(key))return from(key);
 let m=blank();
 Object.assign(m,{theme:'amber',title:'夜航凭证',width:402,panelHeight:0,alignment:'center',close:false});
 m=transplant(m,'article','top');
 Object.assign(m.rails.top,{profile:'channel',color:'',tip:'guard',thickness:.89});
 m.kit.starts.top='diamond';
 m.kit.corners.sw='chevron';m.kit.corners.se='chevron';
 if(key==='shelf')return from(m);
 if(key!=='harbor')throw new Error('未知装配示例。');
 m=transplant(m,'notice','middle');m=transplant(m,'article','bottom');
 Object.assign(m,{width:514,body:'持此凭证可在夜间登船。\n请在第二声钟响前抵达东栈桥。',icon:'globe',close:true,alert:false,textSize:22});
 Object.assign(m.rails.middle,{tone:.91,tip:'diamond',profile:'hollow',thickness:.72,color:''});
 Object.assign(m.rails.bottom,{color:'',thickness:.89});
 m.kit.starts.top='auto';m.kit.starts.middle='solid';m.kit.rim='double';m.kit.trim='brackets';
 m=retheme(m,'blue');
 return from(m);
}
function compile(input){
 const model=from(input),m=model,g=UI.measure(m),{L,R,topY:T,bottomY:B}=g;
 const k=m.kit,parts=[],anchors={},rules=[],warnings=[];
 const put=(slot,label,role,affects,x,y,more={})=>{
   const anchor={x:round(x),y:round(y)};anchors[slot]=anchor;
   parts.push({slot,label,role,affects,anchor,...more});
 };
 const cx=(L+R)/2,cy=(T+B)/2;
 put('base','矩形基底','base','内容尺寸',cx,cy);
 const ports=g.ports||{};
 for(const key of lanes){
   const q=m.rails[key];if(!q.enabled)continue;
   const d=ports[key]||{},x=d.x??L,ex=d.end??R,y=g.positions[key];
   const start=d.start||(k.starts[key]==='auto'?(key==='middle'||key==='label'?q.tip:'none'):k.starts[key]);
   const a=key==='top'&&g.badge?'badge':g.twin&&['top','bottom'].includes(key)?'crown':start;
   const b=a==='crown'?'crown':q.tip;
   const shell=key!=='label';
   put(key,roles[key],'rail',shell?'轮廓、衬底与留白':'内容间距',(x+ex)/2,y,{start:a,end:b,structural:shell,profile:q.profile});
   anchors[key+'.start']={x:round(x),y:round(y)};anchors[key+'.end']={x:round(ex),y:round(y)};
   rules.push(roles[key]+'：'+endNames[a]+' → '+endNames[b]+(shell?'，端部定形，中段随宽度伸缩。':'，只分隔内容。'));
 }
 if(g.badge||m.icon==='fold'&&!m.rails.top.enabled)put('badge','折角徽','badge','上沿与标题净空',g.anchorX,g.positions.top-(g.badge?23:14));
 if(m.title)put('title','标题','content','标题占位',g.title.x,g.title.y);
 if(m.body||m.subtitle||g.contact)put('body','正文','content','内容高度',g.bodyItems[0]?.b?.x??L,g.bodyTop);
 if(g.buttons.length)put('actions','操作字','content','底部留白',cx,g.buttons[0].y);
 if(g.close)put('close','关闭键','command','斜边与端饰净空',g.close.x,g.close.y);
 const map=k.media?.mode==='worldmap',hasRails=map||lanes.some(slot=>m.rails[slot].enabled);
 if(k.media&&g.aperture)put('media',map?'地图内孔':'缩放内孔','content','折线裁切内容',cx,cy);
 if(map)rules.push('地图的四边框轨、转角和内孔一起伸缩，独立于通用导轨。');
 if(k.shade.region==='rail'&&k.bed!=='none'&&hasRails)put('bed','局部衬底','finish','只跟随已装导轨',cx,cy);
 if(!['rail','off'].includes(k.shade.region))put('shade','区域衬底','finish','固定内孔与覆盖比例',cx,cy);
 if(k.edge.enabled){
  const tr=UI.edgeTrack(m);
  if(tr){
   put('edge','贴边线','finish',g.aperture?'沿媒体开口':'跟随内移轮廓',tr.start.x,tr.start.y);
   rules.push('贴边线按轮廓总长的百分比定位，拖动起点、终点可跨过零点。');
   if(Math.abs(tr.inset-k.edge.inset)>.05)warnings.push('折角较窄，线宽或内移量受限。实际内移 '+round(tr.inset)+' px。');
  }
 }
 if(k.rim!=='none')put('rim','浅色外沿','finish','沿轮廓描边',cx,T);
 if(k.trim!=='none'&&g.mounts?.spans?.length)put('trim','内侧边饰','finish','不改变轮廓',g.mounts.left,cy);
 for(const c of corners){
  const anchor=g.mounts?.[c];
  if(k.corners[c]==='none')continue;
  if(anchor)put(c,roles[c],'finish','不改变轮廓',anchor.x,anchor.y);
  else warnings.push(roles[c]+'：没有足够的平边，暂时隐藏。');
 }
 if(g.badge&&m.rails.top.enabled&&!['auto','none'].includes(k.starts.top))warnings.push('徽章座优先占用左上端。移除徽章后，已选起点自动恢复。');
 if(m.panelHeight&&m.panelHeight<g.minHeight)warnings.push('内容最少需要 '+g.minHeight+' px 高。已自动增高，不压缩文字。');
 if(k.trim!=='none'&&!g.mounts?.spans?.length)warnings.push('边饰避让了端点，当前没有足够的直边。');
 if(g.close)rules.push('关闭键跟随右上斜边的中点，主轨为按钮让位。');
 if(k.shade.region==='rail'&&k.bed!=='none'&&!hasRails)rules.push('当前没有导轨，衬底暂不绘制。');
 if(k.trim!=='none'||corners.some(c=>k.corners[c]!=='none'))rules.push('角标和边饰只贴空闲边段，不改变基底形状。');
 if(!rules.length)rules.push('只有基底与内容。装上导轨，端点会让对应边缘凸出。');
 return {model,geometry:g,parts,warnings,rules,anchors};
}
const render=(input,opt={})=>UI.render(from(input),opt);
const api=Object.freeze({version:1,presets:Object.freeze(keys.slice()),blank,from,compile,render,retheme,transplant,demo});
root.LHKit=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
