const book={"entries":{"p0":{"pos":[22,252,215],"opts":{"width":410,"title":"手绘像素","footer":"马力欧 · 任天堂","theme":"green","close":false},"date":"1985 / 1990","name":"超级马力欧兄弟 / 世界","sec":"s1-1","source":"https://www.nintendo.com/en-gb/Games/NES/Super-Mario-Bros-803853.html","art":"nes","how":"相邻深色连成轮廓，帽沿、面部与鞋之间的留白区分朝向和姿势。","limit":"精灵可带着内部色簇整体移动。动作和观察角变化仍需相应图像。","extra":"https://www.nintendo.com/en-gb/Games/Super-Nintendo/Super-Mario-World-752133.html"},"p1":{"pos":[275,252,230],"opts":{"width":410,"title":"三维辅助生成","footer":"死亡细胞","theme":"green","close":false},"date":"2018","name":"死亡细胞 · Motion Twin","sec":"s1-4","source":"https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-","art":"normal","how":"三维骨骼动画逐帧导出低分辨率精灵，同时输出配套法线。图中颜色编码方向。","limit":"灯光可在运行时改变受光面。法线不能补出背面和新遮挡。"},"p2":{"pos":[544,252,230],"opts":{"width":468,"title":"二维人物＋三维场景","footer":"歧路旅人 II","theme":"green","close":false},"date":"2023","name":"歧路旅人 II · Acquire","sec":"s1-5","source":"https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style","art":"space","how":"二维人物嵌入三维环境，镜头、灯光和阴影统一组织景深。探索相机固定。","limit":"特定演出可接近 90° 或达到 180°。预设运镜不能直接推广到连续自由观察。"},"p3a":{"pos":[812,100,225],"opts":{"width":410,"title":"多朝向精灵","footer":"EthrA","theme":"green","close":false},"date":"2023.12","name":"EthrA · StoneLab","sec":"s1-6","source":"https://www.youtube.com/watch?v=HLKwWKilYKM","art":"angles","how":"开发者披露重制主角时从八方向增至二十多个方向。图示仅解释方位采样。","limit":"增加方向缩小转向时的切换跨度。资料没有确定后续版本的精灵与骨骼配置。"},"p3b":{"pos":[812,252,225],"opts":{"width":410,"title":"模型像素化","footer":"Tokyo Stories","theme":"green","close":false},"date":"官网未标年","name":"Tokyo Stories · Drecom","sec":"s1-7","source":"https://tokyo-stories.info/","art":"screen","how":"官网确认将像素艺术与三维表现结合。模型可提供随视角变化的深度与遮挡。","limit":"图示为通用低分辨率视口原理。官网未据此确认作品的具体采样方式。","extra":"https://docs.godotengine.org/en/3.4/tutorials/rendering/multiple_resolutions.html"},"p3c":{"pos":[812,404,225],"opts":{"width":410,"title":"体素","footer":"Teardown","theme":"green","close":false},"date":"创作模式手册","name":"Teardown · Tuxedo Labs","sec":"s1-8","source":"https://teardowngame.com/download/creativemode.pdf#page=1","art":"volume","how":"材质和占据状态属于空间单元，增删单元会改变物体结构。","limit":"缺口可从不同方向观察。直接显示立方单元时，曲面精度受单元大小影响。"},"p4a":{"pos":[1075,100,225],"opts":{"width":410,"title":"观察角度的取舍","footer":"方向与动作","theme":"green","close":false},"date":"2023.12","name":"EthrA · 方向采样分析","sec":"s1-6","source":"https://www.youtube.com/watch?v=HLKwWKilYKM","art":"angles","how":"均匀八方向的方位间隔为 45°。增加动作姿势的数量不会缩小这个角度。","limit":"沿用精灵内部的相对位置关系。为保留自由视角，HiBit 用当前网格计算新露出的表面。"},"p4b":{"pos":[1075,252,225],"opts":{"width":410,"title":"屏幕网格路线","footer":"R27 · 整格决选","theme":"green","close":false},"date":"R27","name":"嘴线覆盖反例","sec":"s4-1","source":"https://youtu.be/WQrXA4bj5iE","art":"case-r27.svg","how":"整格取胜出组。上移三分之一格后，脸色在平票时胜出，嘴线从四格变为零。","limit":"加密到每格 576 条射线仍相同。固定相位和离散决选是这一反例的前提。","extra":"https://github.com/ycz15262746/HiBit"},"p4c":{"pos":[1075,404,225],"opts":{"width":410,"title":"体素路线","footer":"空间归属与曲面","theme":"green","close":false},"date":"创作模式手册","name":"Teardown · 表示取舍","sec":"s3-4","source":"https://teardowngame.com/download/creativemode.pdf#page=1","art":"volume","how":"直接构块让单元随物体存在，也让几何表面出现沿深度起伏的台阶。","limit":"HiBit 保留物体归属，改为在源面上裁分面积，不将原有曲面替换成立方块。"},"p5":{"pos":[1353,252,294],"opts":{"width":410,"title":"HiBit","footer":"表面单元＋形状单元","theme":"green","close":false},"date":"D39 / D43","name":"模型内生像素渲染","sec":"s5","source":"https://github.com/ycz15262746/HiBit","art":"case-d43-toon-face.png","how":"重心地址恢复表面色块，源路径与可见区间组织阶梯线。左为三渲二，右为 HiBit。","limit":"保留模型形变和体积。公开线条核心限正交，单角色截图不能证明动态无闪烁。","extra":"https://youtu.be/6ABSeHTr534"},"a0":{"pos":[22,584,215],"opts":{"width":410,"title":"手绘动画","footer":"崩坏学园2","theme":"violet","close":false},"date":"2014","name":"崩坏学园2 · 米哈游","sec":"s2-1","source":"https://www.bilibili.com/video/BV1Fx411P7Xb/","art":"school","how":"横向动作中，平面人物以轮廓和姿态表达攻击方向。图为 1.8 宣传片。","limit":"整图位移与换姿可以分离。截图不说明实际部件是否使用二维骨骼。"},"a1":{"pos":[275,584,230],"opts":{"width":410,"title":"三维辅助制作","footer":"苍翼默示录","theme":"violet","close":false},"date":"2012.02","name":"苍翼默示录 · Arc System Works","sec":"s2-2","source":"https://www.siliconera.com/the-art-of-blazblue-part-2-animation-phase/","art":"pose","how":"手绘设计提供姿态，模型生成比例一致的参考线稿，画师逐帧修形与添加明暗。","limit":"接触瞬间可夸张拳面和腿长。只对指定投影成立的修形不能直接用于所有视角。"},"a2":{"pos":[544,584,230],"opts":{"width":468,"title":"二维角色＋三维场景","footer":"沉没意志","theme":"violet","close":false},"date":"2024","name":"沉没意志 · 熊骨工作室","sec":"s2-3","source":"https://store.steampowered.com/app/1610440/Minds_Beneath_Us/?l=schinese","art":"minds","how":"手绘人物与混合场景共同构图。横向镜头利用地面、墙面和前景的相对位置表现纵深。","limit":"场景提供空间层次，人物保留平面设计。该组合不等同于 HD-2D 商标。","extra":"https://www.bilibili.com/video/BV1294y1J7Qs/"},"a3":{"pos":[812,584,225],"opts":{"width":410,"title":"实时三维角色","footer":"崩坏3","theme":"violet","close":false},"date":"2016","name":"崩坏3 · 米哈游","sec":"s2-4","source":"https://apps.apple.com/cn/iphone/story/id1529395859","art":"battle","how":"三维网格与骨架承担姿态、转向和遮挡，攻击方向可脱离画面横轴。","limit":"演出获得空间自由，线条和阴影需要跨视角控制。图为芽衣宣传片。","extra":"https://www.bilibili.com/video/av6422080/"},"a4":{"pos":[1075,584,225],"opts":{"width":410,"title":"风格化渲染","footer":"Xrd · 纹理内线","theme":"violet","close":false},"date":"GDC 2015","name":"罪恶装备 Xrd · Arc System Works","sec":"s2-5","source":"https://media.gdcvault.com/gdc2015/presentations/Motomura_Junya_GuiltyGearXrd.pdf","art":"xrd","how":"外扩背面形成外缘，纹理内线沿轴排列，通过 UV 映射改变位置和宽度。","limit":"外轮廓随视角更新，内线留在表面。专用 UV 约束其他纹理细节的安排。"},"a5":{"pos":[1353,584,294],"opts":{"width":410,"title":"三渲二","footer":"Xrd · 崩坏3","theme":"violet","close":false},"date":"2015 / 2018","name":"Xrd 与崩坏3 · 动作表现","sec":"s2-6","source":"https://www.youtube.com/watch?v=yhGjCzxJV3E","art":"context-time.svg","how":"Xrd 有意保持关键姿势，崩坏3 的技术资料记录了拖尾和屏幕扭曲。","limit":"保留体积仍可独立控制姿态节奏与图形表现。HiBit 由此分开局部色块和轮廓。","extra":"https://www.cnblogs.com/alps/p/9399054.html"}},"edges":[["p0","p1"],["p1","p2"],["p2","p3a"],["p2","p3b"],["p2","p3c"],["p3a","p4a"],["p3b","p4b"],["p3c","p4c"],["p4a","p5"],["p4b","p5"],["p4c","p5"],["a0","a1"],["a1","a2"],["a3","a4"],["a4","a5"],["a2","a3"]],"material":{"width":440,"title":"研究任务","rows":[{"type":"item","label":"技术原理"},{"type":"item","label":"思路来源"}],"theme":"blue","close":false},"zoom":{"version":2,"kind":"PANEL","template":"zoom","mode":"sections","layout":"article","plate":"term","sound":{"open":{"cue":"default","gain":100},"expand":{"cue":"default","gain":100},"tap":{"cue":"default","gain":100},"scroll":{"cue":"default","gain":100},"ring":{"cue":"default","gain":100},"connect":{"cue":"default","gain":100},"notice":{"cue":"default","gain":100}},"hud":"adventurer","hpStyle":"auto","overlay":"none","tagStyle":"normal","rowStyle":"auto","theme":"blue","width":590,"title":"","footer":"","body":"","alignment":"center","panelHeight":423,"textSize":24,"split":"header","alert":false,"plateStyle":"shared","badgeSlot":false,"actionLeft":"","actionRight":"","portraitCaption":"","friendRows":4,"friendStart":0,"crest":"symbol","collapsed":false,"hiddenCommands":[],"selected":-1,"rails":{"top":{"enabled":true,"profile":"solid","tip":"guard","thickness":1.3,"tone":1,"color":"#5ce0eb","offset":0,"fold":"up","length":100},"middle":{"enabled":false,"profile":"channel","tip":"guard","thickness":1,"tone":1,"color":"","offset":0,"fold":"flat","length":100},"bottom":{"enabled":true,"profile":"solid","tip":"diamond","thickness":1.3,"tone":1,"color":"#1b8d81","offset":0,"fold":"up","length":100},"label":{"enabled":false,"profile":"solid","tip":"solid","thickness":1,"tone":1,"color":"","offset":0,"fold":"flat","length":55}},"icon":"none","portrait":"","close":false,"topArrow":true,"bottomArrow":false,"rows":[],"hp":10000,"hpMax":10000,"mp":4500,"mpMax":4500,"level":90,"subtitle":"","race":"","texture":true,"shellColor":"#070e12","bodyColor":"#122433","shellOpacity":0.84,"bodyOpacity":0.89,"kit":{"version":1,"frame":"cut","bed":"near","rim":"single","trim":"none","corners":{"nw":"none","ne":"none","sw":"none","se":"none"},"starts":{"top":"auto","middle":"auto","bottom":"auto","label":"auto"},"accent":"#1453c0","rimColor":"#708594","textColor":"","trimColor":"#e9eda9","edge":{"enabled":true,"start":86,"length":24,"inset":0,"width":1.4,"color":"#a2f5ea","opacity":0.98},"shade":{"region":"band","color":"#03080a","opacity":0.72,"axis":"y","from":0,"to":100},"media":{"mode":"zoom","fill":"clear","image":"","fit":"cover"}}},"worldmap":{"version":2,"kind":"PANEL","template":"worldmap","mode":"sections","layout":"article","plate":"term","sound":{"open":{"cue":"default","gain":100},"expand":{"cue":"default","gain":100},"tap":{"cue":"default","gain":100},"scroll":{"cue":"default","gain":100},"ring":{"cue":"default","gain":100},"connect":{"cue":"default","gain":100},"notice":{"cue":"default","gain":100}},"hud":"adventurer","hpStyle":"auto","overlay":"none","tagStyle":"normal","rowStyle":"auto","theme":"green","width":780,"title":"","footer":"","body":"","alignment":"center","panelHeight":456,"textSize":24,"split":"header","alert":false,"plateStyle":"shared","badgeSlot":false,"actionLeft":"","actionRight":"","portraitCaption":"","friendRows":4,"friendStart":0,"crest":"symbol","collapsed":false,"hiddenCommands":[],"selected":-1,"rails":{"top":{"enabled":false,"profile":"solid","tip":"guard","thickness":1.3,"tone":1,"color":"","offset":0,"fold":"up","length":100},"middle":{"enabled":false,"profile":"channel","tip":"guard","thickness":1,"tone":1,"color":"","offset":0,"fold":"flat","length":100},"bottom":{"enabled":false,"profile":"solid","tip":"diamond","thickness":1.3,"tone":1,"color":"","offset":0,"fold":"up","length":100},"label":{"enabled":false,"profile":"solid","tip":"solid","thickness":1,"tone":1,"color":"","offset":0,"fold":"flat","length":55}},"icon":"none","portrait":"","close":false,"topArrow":true,"bottomArrow":false,"rows":[],"hp":10000,"hpMax":10000,"mp":4500,"mpMax":4500,"level":90,"subtitle":"","race":"","texture":true,"shellColor":"#001b14","bodyColor":"#1b4238","shellOpacity":0.84,"bodyOpacity":0.97,"kit":{"version":1,"frame":"rect","bed":"near","rim":"single","trim":"none","corners":{"nw":"none","ne":"none","sw":"none","se":"none"},"starts":{"top":"auto","middle":"auto","bottom":"auto","label":"auto"},"accent":"#28d3a6","rimColor":"#a4d5b4","textColor":"","trimColor":"#f8feac","edge":{"enabled":true,"start":86,"length":24,"inset":0,"width":1.4,"color":"#ffdb93","opacity":0.98},"shade":{"region":"band","color":"#aff8cc","opacity":0.42,"axis":"x","from":0,"to":50},"media":{"mode":"worldmap","fill":"clear","image":"","fit":"cover"}}}};
'use strict';
const by=id=>document.getElementById(id), tree=by('graph'), win=by('case'), menu=by('menu');
const {entries,edges,material}=book;
function ui(key,opt,id){
 const obj=LHUI.normalize({...structuredClone(book[key]||LHUI.sample(key,false)),...opt});
 return {g:LHUI.measure(obj),svg:LHUI.render(obj,{id,t:1,phase:2,exit:0,exporting:true,interactive:false})}
}
const colors=['#92edcb','#e0b9f7','#91d9ec','#f9d597'];
function pos(k){
 const [x,y,w]=entries[k].pos;
 return [x,y-28,w];
}
let lines='';
function path(d,c,dash=false){
 lines+='<path d="'+d+'" stroke="'+colors[c]+'" stroke-width="2.7" fill="none" '+(dash?'stroke-dasharray="7 6"':'marker-end="url(#arrow'+c+')"')+'/>'
}
for(const [a,b] of edges){
 const [x,y,w]=pos(a),[X,Y]=pos(b),m=(x+w+X)/2;
 path('M'+(x+w-5)+' '+(y+41)+'H'+m+'V'+(Y+41)+'H'+(X+2),b==='p5'?3:a[0]==='a'?1:0)
}
for(let i=0;i<3;i++){
 const [x,y,w]=pos('p'+i),[X,Y]=pos('a'+i);
 path('M'+(x+w/2)+' '+(y+80)+'V'+Y,2,true)
}
path('M1500 554V320',3);
tree.innerHTML='<svg aria-hidden="true" viewBox="0 0 1680 674"><defs>'+colors.map((c,i)=>'<marker id="arrow'+i+'" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path fill="'+c+'" d="M0 0L6 3L0 6Z"/></marker>').join('')+'</defs>'+lines+'</svg>';
function label(x,y,v,c,cls=''){
 let a=document.createElement('span');a.className=cls;a.textContent=v;a.style.cssText='left:'+x/16.8+'%;top:'+y/6.74+'%;color:'+colors[c];tree.append(a)
}
label(20,18,'二维制作    →    三维空间',2,'direction');
label(20,151,'01   像素美术',0,'route');
label(20,492,'02   手绘动画',1,'route');
['精灵与换姿','模型参考','混合场景'].forEach((v,i)=>label([129,390,659][i],379,v,2,'shared'));
label(1500,400,'造型与深度分离',3,'shared');
label(1060,10,'方向采样',0,'branch');label(1060,166,'画面采样',0,'branch');label(1060,318,'体积采样',0,'branch');
for(const [k,o] of Object.entries(entries)){
 const [x,y,w]=pos(k),btn=document.createElement('button');
 btn.style.cssText='left:'+x/16.8+'%;top:'+y/6.74+'%;width:'+w/16.8+'%;height:12.17%';
 btn.id=k;btn.type='button';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-label',o.opts.title+' · '+o.name);
 btn.innerHTML=ui('gift',o.opts,k).svg;btn.querySelectorAll('text[font-size="17"]').forEach(t=>{t.setAttribute("textLength",Math.min(290,Number(t.getAttribute("textLength"))*1.43));t.setAttribute("y",107)});btn.onclick=()=>openNode(k);tree.append(btn)
}
function diagram(art){
 let body='',caption='';
 if(art==='angles'){
  for(const [x,n] of [[122,8],[376,20]]){
   body+='<circle cx="'+x+'" cy="113" r="78" stroke="#53687a" fill="none"/>';
   for(let i=0;i<n;i++)body+='<path transform="translate('+x+' 113) rotate('+360*i/n+')" d="M0 -16V-80m-5 6l5 -7l5 7" stroke="#92edcb" stroke-width="2" fill="none"/>'
  }caption='均匀采样示意　 8 方位　与　20 方位'
 }else if(art==='volume'){
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   if(j===0&&i>2||j===1&&i===4)continue;
   body+='<g transform="translate('+(135+i*52)+' '+(25+48*j)+')" stroke="#152c3c"><path fill="#a8f5d9" d="M0 21L24 0H76L52 21Z"/><path fill="#4b948f" d="M0 21H52V69H0Z"/><path fill="#327080" d="M52 21L76 0V48L52 69Z"/></g>'
  }caption='体积单元　·　外露面构成阶梯'
 }else if(art==='space'){
  body='<path fill="#295368" d="M160 40H340L480 195H20Z"/><path stroke="#87c8db" fill="none" d="M250 40L130 195M250 40L370 195M130 75H370M75 135H425"/><path fill="#f9d597" d="M220 78h38v30h12v35h-9v26h-16v-23h-9v23h-16v-26h-10v-35h10Z"/>';caption='平面精灵　＋　透视场景'
 }else if(art==='pose'){
  for(let i=0;i<3;i++)body+='<g transform="translate('+(75+i*155)+' 42)" stroke="#e0b9f7" stroke-width="'+[5,16,9][i]+'" stroke-linecap="round" fill="none"><circle cy="14" r="14"/><path d="M0 35L-7 93L-34 131M-7 93L23 100L37 134M-27 73L0 48L55 44"/><circle cx="62" cy="44" r="'+[4,8,15][i]+'"/></g>';caption='姿态设计　→　体积参考　→　拳面夸张'
 }else{
  for(let a=0;a<12;a++)for(let b=0;b<5;b++)body+='<rect x="'+(52+a*33)+'" y="'+(30+b*33)+'" width="32" height="32" fill="'+(a+b===6?'#92edcb':'#274252')+'"/>';
  body+='<path d="M125 194L289 30" stroke="#f9d597" stroke-width="5"/>';caption='连续斜边与固定采样格'
 }
 return '<svg viewBox="0 0 500 245" role="img" aria-label="'+caption+'">'+body+'<text x="250" y="229" text-anchor="middle" font-size="17" fill="#e5f4fc">'+caption+'</text></svg>'
}
function frame(key,id,content,h){
 const {g,svg}=ui(key,{width:720,panelHeight:h},id),a=g.screen;
 return '<div class="frame">'+svg+'<div class="inside" style="left:'+100*a.x/g.pixelWidth+'%;top:'+100*a.y/g.pixelHeight+'%;width:'+100*a.w/g.pixelWidth+'%;height:'+100*a.h/g.pixelHeight+'%">'+content+'</div></div>'
}
let origin;
const related={
 p0:[["nes","NES","s1-1"],["snes","SNES","s1-1"],["snow","像素插画","s1-3"]],
 p1:[["normal","法线","s1-4"],["rig","骨架","s1-4"],["rare","预渲染","s1-2"]],
 p5:[["case-d43-toon-face.png","脸部","s5"],["core-surface.svg","表面","s5-2"],["core-visibility.svg","形状","s6-1"],["case-d43-toon-motion.png","全身","s11-4"]]
};
function openNode(k,index=0){
 const o={...entries[k]},gallery=related[k];
 if(gallery){
  const [id,label,sec]=gallery[index];o.art=id;o.sec=sec;
  if(id==='snow')Object.assign(o,{date:'2024',name:'ななみ雪 · 高比特像素插画',how:'发束以大块暗色保持整体，浅色袖褶依靠较宽的转折描述体积。',limit:'丰富层次与阶梯边缘可以并存。静态画面未提供动画对应关系。',source:document.querySelector('img[src$="snow.png"]').closest('figure').querySelector('a').href,extra:null});
  if(id==='rare')Object.assign(o,{date:'1994',name:'大金刚国度 · Rare',how:'模型预先渲染为二维动作图像，明暗与视角一同烘焙。',limit:'制作阶段可复用模型调整姿态，运行时仍需从已生成的画面中取用。',source:document.querySelector('#s1-2+p a').href});
  if(id==='snes'){o.name='超级马力欧世界 · 任天堂';o.date='1990';o.how='前景方块使用窄暗边与小高光，背景山丘用长色带组织体积。';o.source=o.extra;o.extra=null}
  if(id==='rig')o.how='制作端复用三维模型调整姿态，配套法线为每一帧记录受光方向。';
  if(index&&k==='p5')o.how=['','三角形逐面裁分后，按真实共边归并。同一单元中各片沿用自己的源面地址。','沿完整源段定义阶梯，再扣除不可见区间。中间被遮挡不改变两端的相位。','全身尺度下，裙褶、裙边与腿部轮廓可能同时落入一个显色窗口。'][index];
 }
 origin=by(k);
 let file=o.art.includes('.')?'figures/'+o.art:'figures/cases/'+o.art+'.png';
 let img=document.querySelector('article img[src="'+file+'"]');
 let v=img?'<img src="'+file+'" alt="'+img.alt+'">':diagram(o.art);
 const theme=o.opts.theme,tag=ui('material',{...material,width:465,theme,footer:"HiBit",title:o.opts.title,rows:[{type:'item',label:o.date},{type:'item',label:'论文 § '+o.sec.slice(1).replace('-','.')}]},'mat').svg;
 const links='<a href="'+o.source+'" target="_blank" rel="noopener">资料出处 ↗</a>'+(o.extra?'　<a href="'+o.extra+'" target="_blank" rel="noopener">补充资料 ↗</a>':'');
 by('content').innerHTML='<div class="media">'+frame('zoom','art',v,492)+'<small>'+(img?img.closest("figure").querySelector("figcaption").innerHTML:'原创机制示意，非作品截图')+'</small></div><div class="copy"><div class="mat">'+tag+'</div><div class="mini">'+o.date+'</div><h2 id="caseTitle">'+o.name+'</h2><p>'+o.how+'</p><p>'+o.limit+'</p><div>'+links+'</div><a class="read" href="#'+o.sec+'">正文 § '+o.sec.slice(1).replace('-','.')+'　→</a></div>';
 if(gallery){
  const row=document.createElement('div');row.className='gallery';
  gallery.forEach(([id,label],j)=>{let b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',j===index);b.onclick=()=>{openNode(k,j);win.querySelectorAll('.gallery button')[j].focus({preventScroll:true})};row.append(b)});
  win.querySelector('.media').append(row)
 }
 win.dataset.node=k;if(!win.open){win.returnValue='';win.showModal()};win.scrollTop=0;
}
win.addEventListener('click',e=>{if(e.target===win||e.target.closest('.read,#close'))win.close(e.target.closest('.read')?'read':'back')});
win.addEventListener('close',()=>{if(win.returnValue!=='read')origin.focus({preventScroll:true});win.returnValue=''});
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&e.target!==by("tocbutton"))menu.open=false});
by('tocbutton').onclick=()=>{menu.open=!menu.open;if(menu.open)menu.querySelector('a').focus({preventScroll:true})};
by('forward').onclick=()=>by('scroll').scrollBy({left:by('scroll').clientWidth*.78});
by('back').onclick=()=>by('scroll').scrollBy({left:-by('scroll').clientWidth*.78});
