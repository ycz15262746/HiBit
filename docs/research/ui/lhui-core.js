/* LHUI Studio 15 · orthographic layout + SVG runtime.
   Load lhui-emblems.js, lhui-list.js, lhui-energy.js, lhui-marks.js and lhui-media.js first. Version 2 reads V8/version 1.
   Time arguments: t is the window clock; phase is the live material clock.
   Do not use untrusted SVG in any field. Icons and portraits are PNG/JPEG only. */
;(function(root){ 'use strict';

const palette={
 gold:['#1b1613','#e4e6e8','#ffffb4','#c9b316','#fff8cf','#fffbf1','#746010'],
 green:['#081c1c','#e2f3f4','#20d9c1','#078949','#f8eea8','#fbfff0','#14483c'],
 amber:['#27110c','#fbece0','#ffe463','#af350d','#fff2cf','#fff3db','#6d2314'],
 violet:['#21182c','#f3e2f5','#e4a6d1','#a44497','#fedba9','#feebf3','#603458'],
 blue:['#0b1621','#cfe8ec','#237ccc','#048d95','#97f5da','#f6feff','#0c484e'],
 stone:['#181c23','#e0edf4','#a4cbd5','#688ca5','#e4ebd9','#f7fbff','#3a5666']
};
function colors(theme,model=null){
 const [base,glass,accent,rail,tip,text,shadow]=palette[themes.includes(theme)?theme:'green'];
 // Track beds are close to charcoal; tint comes from the glass and rail, not
 // a theme-coloured rectangle. Keep the original resource and crest palettes.
 const laminated=model&&(['PANEL','ITEM','ZONE'].includes(model.kind)||model.kind==='PLATE'&&!['braid','race'].includes(model.plate));
 const shell=laminated?mix(base,'#14171a',.57):base;
 const body=laminated?mix(base,glass,model.kind==='PLATE'?.081:model.kind==='PANEL'?.111:.098):mix(base,glass,.072);
 const k=model?.kit;
 return {shell,body,accent:k?.accent||accent,rail:k?.accent||rail,tip,text:k?.textColor||text,shadow,rim:k?.rimColor||'#e3fbf9'};
}
const round=n=>Math.round(100*n)/100, clamp=(n,l=0,r=1)=>Math.min(r,Math.max(l,n)), number=(n,d)=>typeof n==='number'&&Number.isFinite(n)?n:typeof n==='string'&&n.trim()&&Number.isFinite(+n)?+n:d;
const whole=(n,d,min,max)=>Math.round(clamp(number(n,d),min,max)),bool=(b,d=true)=>typeof b==='boolean'?b:d;
const clean=(x,max=96,def='')=>Array.from((typeof x==='string'||typeof x==='number'?String(x):def).slice(0,max*2).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff\ufffe\uffff]/gu,' ')).slice(0,max).join('');
const hex=s=>typeof s==='string'&&/^#[a-f\d]{6}$/i.test(s)?s:'';
const knownBitmaps=new Set();
function bitmap(s){
  if(typeof s!=='string'||s.length>710100)return ''; if(knownBitmaps.has(s))return s;
  const m=/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(s);
  if(!m||m[2].length%4)return '';
  try{
    const b=root.atob?root.atob(m[2]):Buffer.from(m[2],'base64').toString('latin1');
    if(b.length>520*1024||b.length<24)return '';
    const read=i=>b.charCodeAt(i)*256+b.charCodeAt(i+1);let w=0,h=0;
    if(m[1]==='png'){
      if(!b.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR')||b.includes('acTL')||!b.endsWith('IEND\xae\x42\x60\x82'))return '';
      w=read(16)*65536+read(18);h=read(20)*65536+read(22);
    }else{
      if(read(0)!==0xffd8||read(b.length-2)!==0xffd9)return '';
      for(let i=2;i+8<b.length;){
        if(b.charCodeAt(i)!==255)break;
        while(i<b.length&&b.charCodeAt(i)===255)i++;const type=b.charCodeAt(i++),len=read(i);if(len<2||i+len>b.length)break;
        if([192,193,194].includes(type)){h=read(i+3);w=read(i+5);break;} if(type===218)break; i+=len;
      }
    }
    if(!(w>0&&h>0&&w<=512&&h<=512))return '';
    if(knownBitmaps.size===4)knownBitmaps.delete(knownBitmaps.values().next().value);
    knownBitmaps.add(s);return s;
  }catch(_){return '';}
}
const kinds=Object.freeze(['ITEM','ZONE','STATUS','PANEL','HUD','PLATE','MENU']);
const tagKeys=['gift','material','food','zone','guild','status'];
const presets=Object.freeze([...tagKeys,'notice','article','contact','confirm','access','zoneinfo','setting','calling','location','battle','progress','race','term','theory','raku','resurrect','emptyquest','menu','adventurer','enemy','npc','subclass','searchpair','census','recipe','equipment','friends','skills','synthesis','logoff','minimap','tips','gender','questitem','admit',...(root.LHMedia?['zoom','worldmap']:[])]);
const themes=Object.freeze(['green','amber','violet','blue','stone','gold']);
const pick=(x,list,d)=>list.includes(x)?x:d;
const usable=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function plainParagraph(v,max=1200){
 return Array.from((typeof v==='string'?v:'').slice(0,max*2).replace(/\r\n?/g,'\n')
   .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff\ufffe\uffff]/gu,' ')).slice(0,max).join('');
}
function settings(p,kind){
 const notice=p.layout==='notice',contact=p.layout==='contact',basic=kind==='PANEL'&&p.layout==='article',frame=kind==='PANEL',
       flat=frame&&(notice||p.layout==='confirm'),tag=kind==='ITEM'||kind==='ZONE',caption=p.tagStyle==='signal',
       tone=kind==='ITEM'&&p.theme==='amber'?.57:1,defaults={};
 const rails=usable(p.rails);
 for(const key of ['top','middle','bottom','label']){
   const r=usable(rails[key]),bottom=key==='bottom',main=key==='top',mid=key==='middle',fine=key==='label';
   let on=frame?(mid?!contact:fine?contact:!flat):main||bottom;
   const fold=mid||fine?'flat':bottom&&kind==='ITEM'?'down':tag&&main&&!caption?'both':'up';
   const arrow=tag||kind==='STATUS'?(bottom?p.bottomArrow:p.topArrow):true;
   defaults[key]={
    enabled:frame?bool(r.enabled,on):on,
    profile:pick(r.profile,['solid','channel','hollow'],fine?'solid':notice?'solid':'channel'),
    tip:pick(r.tip,['guard','diamond','solid','none'],fine?'solid':arrow===false?'diamond':'guard'),
    thickness:Math.round(clamp(number(r.thickness,1),.7,1.3)*100)/100,
    tone:Math.round(clamp(number(r.tone,bottom?(contact?.58:basic?.76:tone):1),.3,1.3)*100)/100,
    color:hex(r.color),offset:whole(r.offset,0,0,42),
    fold:pick(r.fold,['up','down','both','flat'],fold),length:whole(r.length,fine?55:100,25,100)};
 }
 return defaults;
}
// The plugin is optional. Keep model decoding and the drawing machinery in
// the renderer, so a saved assembled window remains usable without the editor.
// V15. Finishes belong to a surface, not to a disposable overlay in the
// editor. PANEL stores them in kit; the other surface families use finish.
function finishOptions(input){
 const raw=usable(input),e=usable(raw.edge),s=usable(raw.shade);
 const scalar=(value,def,min,max)=>round(clamp(number(value,def),min,max));
 const lo=scalar(s.from,0,0,100),hi=scalar(s.to,100,0,100);
 return {edge:{enabled:bool(e.enabled,false),start:scalar(e.start,0,0,99.99),length:scalar(e.length,30,1,100),
   inset:scalar(e.inset,3.5,0,7),width:scalar(e.width,2,.5,4),color:e.color===''?'':hex(e.color)||'#ffe17d',opacity:scalar(e.opacity,1,0,1)},
  shade:{region:pick(s.region,['rail','band','inner','full','off'],'rail'),color:hex(s.color),opacity:scalar(s.opacity,1,0,1),
   axis:pick(s.axis,['x','y'],'y'),from:Math.min(lo,hi),to:Math.max(lo,hi)}};
}
const plainFinish=finishOptions({});
function kitOptions(input){
 const k=usable(input),corners=usable(k.corners),starts=usable(k.starts),media=root.LHMedia?.normalize(k.media);
 return {version:1,frame:pick(k.frame,['cut','rect'],'rect'),
    bed:pick(k.bed,['near','broad','none'],'near'),rim:pick(k.rim,['single','double','none'],'single'),
    trim:pick(k.trim,['brackets','sides','none'],'none'),
    corners:Object.fromEntries(['nw','ne','sw','se'].map(t=>[t,pick(corners[t],['none','chip','diamond','chevron'],'none')])),
    starts:Object.fromEntries(['top','middle','bottom','label'].map(t=>[t,pick(starts[t],['auto','none','solid','diamond','guard'],'auto')])),
    accent:hex(k.accent),rimColor:hex(k.rimColor),textColor:hex(k.textColor),trimColor:hex(k.trimColor),...finishOptions(k),...(media?{media}:{})};
}
// Per-window routing stays in the model. Never serialize master mute,
 // playback position, a browser audio object or an arbitrary file path.
function soundOptions(raw){
 const source=usable(raw),allowed=['default','mute','S1','S2','S3','S4','S5','S6','S7'];
 return Object.fromEntries(['open','expand','tap','scroll','ring','connect','notice'].map(slot=>{
  const cfg=usable(source[slot]);
  return [slot,{cue:pick(cfg.cue,allowed,'default'),gain:whole(cfg.gain,100,0,150)}];
 }));
}
function normalize(input={}){
 const p=usable(input),kind=pick(p.kind,kinds,'ITEM');
 const hpMax=whole(p.hpMax,10000,1,999999),mpMax=whole(p.mpMax,4500,1,999999);
 const rows=Array.isArray(p.rows)?Array.from(p.rows.slice(0,kind==='MENU'?4:24),val=>{
  const r=val&&typeof val==='object'?val:{label:val};
  return {label:clean(r.label,kind==='MENU'?16:128),value:kind==='MENU'?pick(r.value,['skill','item','quest','equip','none'],''):clean(r.value,48),type:['section','item','line'].includes(r.type)?r.type:kind==='ITEM'?'item':'line'};
 }):[];
 if(kind==='MENU')while(rows.length<4)rows.push({type:'line',label:'',value:''});
 const layout=pick(p.layout,['notice','article','contact','confirm'],'article');
 const plate=pick(p.plate,['race','term','theory','ruby','braid','paired'],'term');
 const icon=pick(p.icon,['none','fold','globe','star','pot','friends','gear','skill','key','lock','exit','question','unavailable'],'')||bitmap(p.icon)||
            (kind==='ZONE'?'globe':kind==='STATUS'?'star':kind==='PANEL'||kind==='HUD'?'none':'fold');
 const mode=['ITEM','ZONE'].includes(kind)?pick(p.mode,['short','list','sections'],kind==='ZONE'?'sections':rows.length?'list':'short'):'sections';
 const rails=settings({...p,layout},kind);
 const classKey=pick(p.crest,['moon','shield','tree','fist','swords','heart','notes','wind','symbol'],kind==='MENU'?'moon':'symbol');
 const template=pick(p.template,presets,'');
 const kit=kind==='PANEL'&&p.kit?.version===1?kitOptions({...usable(p.finish),...p.kit}):null;
 const finish=!kit&&['PANEL','ITEM','ZONE','PLATE'].includes(kind)&&p.finish&&typeof p.finish==='object'&&!Array.isArray(p.finish)?finishOptions(p.finish):null;
 return {version:2,kind,template,mode,layout,plate,sound:soundOptions(p.sound),hud:pick(p.hud,['adventurer','enemy','npc'],'adventurer'),
  hpStyle:pick(p.hpStyle,['auto','cool','warm'],'auto'),
  overlay:kind==='ITEM'&&mode==='short'?pick(p.overlay,['none','ring','connect','deny'],'none'):'none',
  tagStyle:pick(p.tagStyle,['normal','signal','system','map'],'normal'),
  rowStyle:pick(p.rowStyle,['compact','choice','auto','recipe','equipment','friends','skills','census'],'auto'),
  theme:pick(p.theme,themes,'green'),width:whole(p.width,420,320,kind==='PANEL'?800:640),
  title:clean(p.title,96,kind),footer:clean(p.footer,24,kind),body:plainParagraph(p.body),alignment:pick(p.alignment,['left','center','right'],'left'),
  panelHeight:whole(p.panelHeight,0,0,1100),textSize:whole(p.textSize,24,14,38),
  split:pick(p.split,['header','lead','foot'],'header'),alert:kind==='PANEL'&&rails.middle.enabled&&bool(p.alert,false),plateStyle:kit?kit.bed==='broad'?'dark':'shared':pick(p.plateStyle,['dark','shared'],kind==='PANEL'?'shared':'dark'),
  badgeSlot:bool(p.badgeSlot,layout==='contact'),actionLeft:clean(p.actionLeft,24),actionRight:clean(p.actionRight,24),portraitCaption:clean(p.portraitCaption,24),
  friendRows:whole(p.friendRows,4,1,24),friendStart:whole(p.friendStart,0,0,Math.max(0,rows.length-whole(p.friendRows,4,1,24))),crest:classKey,collapsed:bool(p.collapsed,false),hiddenCommands:Array.isArray(p.hiddenCommands)?[0,1,2,3].filter(i=>p.hiddenCommands.includes(i)):[],
  selected:whole(p.selected,-1,-1,kind==='PANEL'?1:Math.max(-1,rows.length-1)),rails,
  icon,portrait:bitmap(p.portrait),close:kind==='HUD'||(kind==='PLATE'&&plate==='race')?false:bool(p.close),
  topArrow:rails.top.tip==='guard',bottomArrow:rails.bottom.tip==='guard',rows,
  hp:whole(p.hp,hpMax,0,hpMax),hpMax,mp:whole(p.mp,mpMax,0,mpMax),mpMax,level:whole(p.level,90,0,999),subtitle:clean(p.subtitle,80),race:clean(p.race,48),
  ...(p.marks&&typeof p.marks==='object'&&!Array.isArray(p.marks)&&root.LHMarks?.scope({kind}).title?{marks:root.LHMarks.normalize(p.marks)}:{}),
  texture:bool(p.texture),shellColor:hex(p.shellColor),bodyColor:hex(p.bodyColor),shellOpacity:clamp(number(p.shellOpacity,.82)),bodyOpacity:clamp(number(p.bodyOpacity,.69)),...(kit?{kit}:finish?{finish}:{})};
}
function layoutKey(m){
 if(m.kind==='STATUS')return 'status';
 if(m.kind==='PANEL')return m.layout;
 if(m.kind==='HUD')return m.hud;
 if(m.kind==='MENU')return 'menu';
 if(m.kind==='PLATE')return ({ruby:'raku',braid:'emptyquest',paired:'subclass'})[m.plate]||m.plate;
 if(m.kind==='ZONE')return m.theme==='violet'?'guild':'zone';
 if(m.overlay==='ring'||m.overlay==='connect')return 'calling';
 return m.mode==='short'?'gift':m.rows.some(r=>r.value)?'food':'material';
}
function sample(key,stock=true){
 key=String(key||'gift').toLowerCase();
 const choose=(a,b)=>stock?a:b;
 const done=p=>normalize({...p,template:key});
 const rows=a=>a.map(([label,value=''])=>({label,value,type:'line'}));
 if(root.LHMedia&&['zoom','worldmap'].includes(key))return done(root.LHMedia.sample(key,stock));
 if(tagKeys.includes(key)){
  const m=legacySample(key);
  if(key==='zone'&&stock){m.theme='violet';m.rails.top.color='#861553';m.rails.bottom.color='#74154a';m.rails.top.tone=.95;m.rails.bottom.tone=.82;}
  if(key==='guild'&&stock){m.theme='green';m.rails.top.color='#10854d';m.rails.bottom.color='#098250';}
  return done(m);
 }
 if(['race','term','theory','raku','resurrect','menu','emptyquest','subclass','searchpair'].includes(key))return done(root.LHemblems.sample(key,stock));
 if(['adventurer','enemy','npc'].includes(key))return done(root.LHenergy.sample(key,stock));
 const panel=(p)=>done({kind:'PANEL',width:540,icon:'none',footer:'',theme:'green',...p});
 const tag=(p)=>done({kind:'ITEM',mode:'short',tagStyle:'signal',icon:'none',footer:'',theme:'green',...p});
 const listing=(p)=>done({kind:'ITEM',mode:'list',icon:'fold',width:480,topArrow:false,bottomArrow:true,footer:'ITEM',...p});
 const detail=({title,body,...p})=>panel({layout:'notice',title,body,width:490,textSize:21,alert:false,theme:'green',rails:{middle:{thickness:.78,tip:'guard',profile:'channel'}},...p});
 switch(key){
 case 'notice':return panel({layout:'notice',title:choose('ステータス情報','状态变更'),body:choose('代償として\n　経験値 1,811,933 を\n　ロストしました','作为复活的代价，\n　损失了 18,420 点经验值。'),theme:'gold',width:580,textSize:33,alert:true,shellOpacity:.82,bodyOpacity:.63,shellColor:'#1c1914',bodyColor:'#3d4144',rails:{middle:{color:'#cbac1f'}}});
 case 'article':return panel({layout:'article',title:choose('ゾーン情報','盐雾港 · 航行限制'),body:choose('戦闘行為禁止区域\n全特技禁止区域','沿岸风浪正在增大，渡船暂缓出港。\n请于潮水退去后，在灯塔前重新登船。'),width:548,theme:'stone',icon:choose('none','globe'),textSize:23,plateStyle:'shared',rails:{middle:{profile:'hollow',offset:4,thickness:.82},top:{profile:'channel',color:'#91dfc6'},bottom:{fold:'down',tip:'diamond',color:'#52bac3'}}});
 case 'contact':return panel({layout:'contact',title:choose('セララ','星原'),subtitle:choose('所属ギルド','所属公会'),level:choose(19,60),body:choose('三日月同盟','海风邮局'),width:514,theme:choose('violet','green'),close:false,badgeSlot:true,textSize:24,actionLeft:choose('つなぐ','接听'),actionRight:choose('つながない','挂断'),rails:{top:{tip:'guard',tone:1,profile:'channel'},bottom:{tip:'guard',tone:.78},label:{length:52}},bodyOpacity:.63});
 case 'confirm':return detail({layout:'confirm',title:choose('アキバの街','临海小屋'),body:choose('〈所有者〉　なし\nこのゾーンは現在特定の所有者を持っていません。\n購入には金貨7億枚、維持費として金貨120万枚が必要です。','〈所有者〉　无\n确认花费 650 枚金币租用这间小屋？\n租期：三十天。'),actionLeft:choose('Yes','确定'),actionRight:choose('No','取消'),textSize:20});
 case 'access':return detail({title:choose('ＩＤ認証','身份认证'),body:choose('〈申請者〉\n　シロエ　　　所属 ／ なし\n〈アクセス〉','〈申请人〉\n　岚　　　　 所属 ／ 潮汐馆\n〈通行许可〉'),actionLeft:choose('許可','允许'),actionRight:choose('不可','拒绝'),selected:0});
 case 'zoneinfo':return detail({title:choose('ゾーン情報','区域规则'),body:choose('戦闘行為禁止区域\n全特技禁止区域','本区域内禁止战斗\n暂停使用全部技能'),textSize:26});
 case 'setting':return detail({title:choose('ゾーン設定','区域设置'),body:choose('入場制限有り','仅允许公会成员进入'),width:420,textSize:27,alignment:'center'});
 case 'tips':return detail({title:'TIPS',body:choose('未ログインの場合\n他のゾーンにいる場合','对方可能已离线，\n或位于其他区域。'),theme:'blue',textSize:18,width:390,rails:{middle:{profile:'solid',tip:'solid',thickness:.7}}});
 case 'progress':return detail({title:choose('Lv UP','等级提升'),body:choose('家政婦LV44になりました。','航海士升到了 18 级。'),theme:'violet',textSize:25,width:500,alignment:'center',rails:{middle:{tip:'guard',profile:'channel',tone:.75}}});
 case 'synthesis':return panel({layout:'confirm',title:'',body:'',theme:'amber',width:335,close:false,actionLeft:choose('合成開始','开始合成'),actionRight:choose('キャンセル','取消'),rails:{middle:{enabled:false},top:{enabled:true,fold:'up',tip:'diamond',color:'#e2c990',profile:'solid'},bottom:{enabled:true,fold:'up',tip:'diamond',color:'#a0553a',profile:'channel'}},textSize:27});
 case 'calling':return tag({title:choose('着信中','来电中'),footer:'CALLING',width:446,overlay:'ring',close:false,rails:{top:{tip:'guard',profile:'solid',color:'#1db689'}}});
 case 'location':return tag({title:choose('現在地','当前地点'),subtitle:choose('アキバの街','港口市场'),footer:'LOCATION',width:448,rails:{top:{profile:'solid',color:'#159364'}}});
 case 'battle':return tag({title:choose('状況','当前状态'),subtitle:choose('戦闘中','战斗中'),width:406,rails:{top:{profile:'solid',color:'#149c78'}}});
 case 'gender':return tag({title:choose('性別','性别'),subtitle:choose('女','女'),theme:'gold',width:355});
 case 'minimap':return tag({title:choose('現在地 ／ 無境界の森','所在地 ／ 月谷'),subtitle:choose('現在使用出来ません','暂不可用'),footer:'MINI MAP',tagStyle:'map',theme:'blue',width:468,rails:{top:{tip:'none',fold:'up',profile:'solid',color:'#2694c3'}}});
 case 'logoff':return tag({title:choose('ログアウト','退出登录'),icon:'fold',tagStyle:'system',overlay:'deny',width:376});
 case 'admit':return tag({title:choose('オプション','系统设置'),icon:'fold',tagStyle:'system',width:376});
 case 'census':return listing({title:choose('D.D.D','远光灯塔'),footer:'',theme:'stone',rowStyle:'census',topArrow:false,width:426,rows:rows([[choose('構成人数','成员人数'),choose('1,543人','328人')]]),rails:{top:{tip:'diamond',thickness:1.06,color:'#318594'},bottom:{fold:'both',color:'#419094'}}});
 case 'recipe':return listing({title:'',icon:'pot',rowStyle:'recipe',theme:'amber',width:414,rows:rows((stock?['シーフードジャンバラヤ','特製シーフードカレー','激辛 カレーライス','トマト 野菜カレー']:['潮汐海鲜饭','香料鱼汤','海盐面包','番茄蔬菜烩饭']).map(x=>[x])),rails:{top:{tip:'guard'},bottom:{fold:'up'}}});
 case 'equipment':return listing({title:'',icon:'gear',rowStyle:'equipment',theme:'blue',width:537,footer:'EQUIPMENT',rows:rows(stock?[['ケイオス・シューリカー','右手'],['騎士城の甲冑','胴体'],['メテオロス・ウォールド','左手']]:[['长夜星灯','右手'],['巡港外衣','躯干'],['黄铜护盾','左手']]),rails:{bottom:{fold:'up'}}});
 case 'friends':return listing({title:choose('フレンドリスト','好友名单'),icon:'friends',rowStyle:'friends',theme:'green',width:493,footer:'',topArrow:true,rows:rows(stock?[['シゲル','ホネスティ / LOG-IN'],['クラフティ','D.D.D / LOG-IN'],['櫛八玉','無所属 / LOG-IN'],['高山三佐','D.D.D / LOG-IN'],['ヘンリエッタ','三日月同盟 / LOG-IN'],['ＫＲ',' / LOG-OFF'],['小竜','三日月同盟 / LOG-IN'],['飛燕','三日月同盟 / LOG-IN']]:[['云岚','银舟 / LOG-IN'],['小橙','朝雨 / LOG-IN'],['岩石','灯塔 / LOG-OFF'],['浮叶','信风 / LOG-IN'],['未央','旅风团 / LOG-IN'],['晨曦','鲸歌 / LOG-OFF'],['萤火','银舟 / LOG-IN'],['临淮','潮汐馆 / LOG-IN']]),selected:-1,rails:{bottom:{fold:'up'}}});
 case 'skills':return listing({title:'',icon:'skill',rowStyle:'skills',width:464,footer:'SKILL',rows:rows(stock?[['シールドスマッシュ','12 / 15'],['ナイトメアスフィア','6 / 11'],['キャッスルウォール','10 / 18'],['セイバーアーツ','8 / 10']]:[['唤潮','12 / 15'],['霜风','6 / 11'],['静水壁','10 / 18'],['断流','8 / 10']]),rails:{bottom:{fold:'up'}}});
 case 'questitem':return listing({title:choose('クエストアイテム','委托物品'),rowStyle:'compact',selected:3,width:528,rows:(stock?['千年氷雪の欠片','奈落の魔女草','賢者の石','グリフォンの召喚笛','碧光の宝玉','原始炎の燭台','女神の水着像','不死鳥の尾羽','黄金聖杯','ノーム王の吸魔鉱石']:['书信','旧钥匙','灯塔遗物','船长的铜哨','发条','航海日志']).map(label=>({type:'item',label})),topArrow:true});
 default:return done(legacySample('gift'));
 }
}
function duration(m){
 if(m.kind==='STATUS')return .8;
 if(m.kind==='PLATE'||m.kind==='MENU')return root.LHemblems.duration(m);
 if(m.kind==='HUD')return .34;
 if(m.kind==='PANEL')return m.alert?1.46:.56;
 if(m.overlay==='ring')return .78;
 if(m.overlay==='connect'||m.overlay==='deny')return .55;
 return m.mode==='short'?.35:.78;
}

function legacySample(key){
 key=String(key||'gift').toLowerCase();
 const rows=a=>a.map(([type,label,value=''])=>({type,label,value}));
 const zone=rows([['section','サーバー'],['line','日本サーバー'],['section','ゾーン'],['line','エッゾ帝国','ススキノ'],['section','区分'],['line','市街地','モンスター出現なし'],['section','その他'],['line','戦闘行為禁止区域'],['line','進入許可','無制限'],['line','退出許可','無制限']]);
 if(key==='guild')zone[3].label='アキバの街',zone[3].value='';
 switch(key){
  case 'status':return normalize({kind:'STATUS',title:'澪',race:'人族',subtitle:'巡星者',level:90,hp:8813,hpMax:14892,mp:2884,mpMax:4532,rows:rows([['line','附加效果','无'],['line','所属公会','渡星旅团']])});
  case 'zone':case 'guild':return normalize({kind:'ZONE',title:key==='guild'?'ギルド会館':'ススキノ',theme:key==='guild'?'violet':'stone',rows:zone,close:true,topArrow:true,bottomArrow:true});
  case 'material':return normalize({title:'合成素材',theme:'blue',mode:'list',rowStyle:'choice',close:false,topArrow:false,rows:'食材 木材 草花 石材 金属 宝石 骨皮 触媒'.split(' ').map(label=>({type:'item',label}))});
  case 'food':return normalize({title:'食材',theme:'amber',mode:'list',rowStyle:'compact',topArrow:false,rows:'キノコ 若い鹿の肉 雷鳥の肉 チーズ 卵 ジャガイモ ハルハル魚 トマト'.split(' ').map((label,i)=>({type:'item',label,value:'×'+[48,21,17,38,71,84,22,69][i]}))});
  default:return normalize({title:'プレゼント',mode:'short',topArrow:false,bottomArrow:false});
 }
}

// Shared typesetting for the editable SVG, PNG decoder and frame sequence.
// A window's language is inferred from its copy, never from the editor's locale.
// An unambiguous line can override it (e.g. a Chinese gloss in a Japanese menu).
const serif='"Noto Serif CJK SC","Source Han Serif SC","思源宋体","Noto Serif SC","Songti SC","STSong","SimSun","宋体","Yu Mincho","Microsoft YaHei",serif',
      serifJa='"Noto Serif CJK JP","Source Han Serif JP","Noto Serif JP","Yu Mincho","游明朝","Hiragino Mincho ProN","Noto Serif CJK SC","Source Han Serif SC","Songti SC","SimSun","Microsoft YaHei",serif',
      sans='"Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei","PingFang SC","Noto Sans SC","Yu Gothic",sans-serif',
      sansJa='"Noto Sans CJK JP","Source Han Sans JP","Noto Sans JP","Yu Gothic","Meiryo","Hiragino Sans","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const japanese=/[々〆況場闘値職備認報権種別蘇術説級鑑論験設戦経構書錬険証憶契無獲]/u,
      chinese=/[这为开关组线许没须仅经损击现议报从该时对进签间护备设险场类图标确显灯值际战职传选态种论误变测获证门复级]/u,
      isSans=f=>f===sans||f===sansJa;
function textLanguage(str,otherwise='zh-Hans'){
 if(/[ぁ-ヿｦ-ﾟ]/u.test(str))return 'ja';
 if(chinese.test(str))return 'zh-Hans';
 return japanese.test(str)?'ja':otherwise;
}
function typeface(family,lang){
 return isSans(family)?(lang==='ja'?sansJa:sans):(lang==='ja'?serifJa:serif);
}
let ctx;const sizes=new Map();
function unit(ch,family,weight=700){
 const key=weight+'|'+family+'|'+ch;
 if(sizes.has(key))return sizes.get(key);
 if(ctx===undefined){try{ctx=root.document?root.document.createElement('canvas').getContext('2d'):null;}catch{ctx=null;}}
 let value;
 if(ctx){
   const face=weight+' 100px '+family;
   if(ctx.font!==face)ctx.font=face;
   value=Math.max(ctx.measureText(ch).width/100,.1);
 }else value=/[^\x00-\x7f]/u.test(ch)||/[WM@#%]/.test(ch)?1:.67;
 if(sizes.size>4096)sizes.clear();sizes.set(key,value);return value;
}
const len=(s,font,fam=serif,weight=700)=>Array.from(s).reduce((a,ch)=>a+unit(ch,fam,weight),0)*font;
// Break on words and phrases where possible. A line is never made wider to
// clear punctuation; the containing panel grows instead. Keep the numeric
// token intact when it fits. Long unbroken input always makes forward progress.
const wrapCache=new Map(), segmenters={};
function lineBreaks(str,avail,fs,family){
 const key=family+'|'+avail+'|'+fs+'|'+str;
 if(wrapCache.has(key))return wrapCache.get(key).slice();
 const tokens=str.match(/[0-9]+(?:[,.:][0-9]+)*(?:[%％])?|[A-Za-z]+(?:[-_.'][A-Za-z0-9]+)*|\P{M}\p{M}*|\p{M}/gu)||[];
 const units=tokens.flatMap(token=>len(token,fs,family)>avail+.05?Array.from(token):[token]);
 const size=units.map(c=>len(c,fs,family)),count=units.length;
 const natural=new Set();
 if(typeof Intl!=='undefined'&&Intl.Segmenter){
  const lang=family===serifJa||family===sansJa?'ja':'zh';
  const words=segmenters[lang]||(segmenters[lang]=new Intl.Segmenter(lang,{granularity:'word'}));
  for(const word of words.segment(str))natural.add(word.index);
 }
 const cuts=[],cost=new Array(count+1).fill(0);
 let end=str.length;
 for(let i=count-1;i>=0;i--){
  let span=0,offset=(end-=units[i].length);
  cost[i]=Infinity;
  for(let j=i;j<count;j++){
   const glyph=units[j],next=units[j+1]||'';
   span+=size[j];offset+=glyph.length;
   if(j>i&&span>avail+.05)break;
   const loose=Math.max(0,1-span/Math.max(1,avail));
   let score=cost[j+1]+1+loose*loose;
   if(next){
    if(/^[、。，．！？：；…ーぁぃぅぇぉっゃゅょァィゥェォッャュョヮヶヵ,.!?:;）］｝】〉》」』〕％%\])}]/u.test(next)||/[（［｛【〈《「『〔\[({]$/u.test(glyph))score+=20;
    if(/^\s/u.test(next))score+=.47;
    if(natural.size&&!natural.has(offset))score+=.19;
    if(/[、。，．！？：；]/u.test(glyph))score-=.11;
   }
   if(score<=cost[i]){cost[i]=score;cuts[i]=j+1;}
  }
 }
 const lines=[];
 for(let i=0;i<count;){const end=cuts[i]||i+1;lines.push(units.slice(i,end).join(''));i=end;}
 if(wrapCache.size>=128)wrapCache.delete(wrapCache.keys().next().value);
 wrapCache.set(key,lines.slice());return lines;
}
function box(s,x,y,w,font,min=font,align='left',family=serif,leading=1.25){
 family=typeface(family,textLanguage(s));
 const str=String(s),avail=w-3,units=len(str,1,family);
 const fs=Math.floor(clamp(avail/Math.max(1,units),min,font)*100+1e-6)/100;
 const lines=!str||units*fs<=avail+.05?[str]:lineBreaks(str,avail,fs,family);
 return {x:round(x),y:round(y),w:round(w),h:round(leading*fs*lines.length),font:fs,lines,align,family,lineHeight:round(leading*fs)};
}
function markBox(m,key,...args){
 return m.marks&&root.LHMarks?root.LHMarks.box(m,key,box,len,args):box(...args);
}
const center=(t,y,h)=>Object.assign(t,{y:round(y+(h-t.h)/2)});
function statusLayout(m){
 const scale=m.width/420;
 const title=markBox(m,'title',m.title,170,27,m.close?172:196,41,20,'left');
 const extra=Math.max(0,Math.ceil(title.h-54)); center(title,27,57+extra);
 const race=box(m.race,212,92+extra,144,17,13);
 const dy=extra+Math.max(0,Math.ceil(race.h-26)); center(race,91+extra,31+dy-extra);
 const subtitle=markBox(m,'subtitle',m.subtitle,178,133+dy,114,26,14,'left');
 const add=Math.max(0,Math.ceil(subtitle.h-41));
 const level=box('Lv. '+m.level,297,133+dy,66,23,14,'right',sans);
 center(subtitle,133+dy,44+add);center(level,133+dy,44+add);
 const y=dy+add;
 function gauge(k,cy,h){
  const ty=cy-(h/2)-22;
  return {x:103,y:cy-h/2,w:244,h,cy,ratio:m[k]/m[k+'Max'],label:box(k.toUpperCase(),122,ty+4,29,12.5,11,'left',sans),digits:box(''+m[k],153,ty-1,96,18,14,'right',sans),slash:box('/',252,ty,13,16,13,'center',sans),max:box(''+m[k+'Max'],268,ty-1,74,18,14,'right',sans)};
 }
 const hp=gauge('hp',222+y,23),mp=gauge('mp',271+y,13),rows=[];
 let cursor=293+y+(m.rows.length?0:34);
 for(const row of m.rows){
  const label=markBox(m,rows.length,row.label,104,cursor+3.5,249,12,11,'left',sans);
  const value=box(row.value,104,label.y+label.h+4,249,20,15);
  let h=Math.max(46,Math.ceil(10+label.h+value.h));rows.push({y:cursor,h,label,value});cursor+=h;
 }
 // The last value needs its own descent before the folded rail, and the
 // caption starts beyond the widest return even at maximum rail weight.
 if(rows.length)cursor+=3;
 const footer=box(m.footer,106,cursor+7,198,14,10,'left',sans);
 const span=Math.max(...footer.lines.map(s=>Math.min(footer.w-2,len(s,footer.font,sans,600)+Math.max(0,Array.from(s).length-1)*.052*footer.font)));
 const footDepth=Math.max(31,Math.ceil(footer.h+13+(footer.lines.length>1?2:0))),notch=Math.max(171,Math.ceil(footer.x+span+11));
 return {kind:'STATUS',width:420,height:cursor+footDepth+11,footDepth,notch,scale,anchor:{x:87,y:91},portrait:{x:87,y:91,r:82},icon:{x:128,y:140,r:40},close:m.close?{x:362,y:43,r:13}:null,title,race,subtitle,level,hp,mp,rows,footer,extra,dy,add,end:cursor};
}
function cardLayout(m){
 const width=m.width,zone=m.kind==='ZONE',badge=badgeKey(m.icon);
 const short=m.mode==='short',choices=m.mode==='list'&&(m.rowStyle==='choice'||m.rowStyle==='auto'&&m.rows.length>0&&m.rows.every(r=>r.type==='item'&&!r.value));
 const x=badge?72:46;
 const maxRadius=Math.max(...(short?['top']:['top','bottom']).map(k=>tipSize(m.rails[k],8.4*m.rails[k].thickness,'card').reach));
 const e=width-(zone?43:35)-Math.ceil(Math.max(0,maxRadius-20));
 const start=x+65,end=e-(m.close?45:40),tw=end-start;
 let title=markBox(m,'title',m.title,start,0,tw,zone?36:42,18,'center');
 if(title.lines.length>1)title=markBox(m,'title',m.title,x+69,0,e-53-(x+69),zone?36:42,18,'center');
 const minimum=badge?86:73,topHeight=title.h+19>minimum?Math.ceil(title.h)+37:minimum;
 const y=Math.max(topHeight+7,badge?122:81)+m.rails.top.offset,top=y-topHeight-m.rails.top.offset;
 center(title,top+4,topHeight-14);
 const icon={x,y:badge?y-48:y-20,r:badge?65:24};
 const close=m.close?{x:e-17,y:y-52,r:13}:null;
 const left=x+9,right=e-9,bodyY=y+(choices?17:22);
 let cursor=bodyY+5;const rows=[];
 const maxValue=Math.max(...m.rows.map(r=>len(r.value,18,sans)),0);
 const sections=m.mode==='sections',room=right-left;
 const col=maxValue?Math.min(Math.max(52,maxValue+8),sections?Math.min(.6*room,Math.max(.4*room,room-128)):.4*room):0;
 if(!short)for(const row of m.rows){
   const section=row.type==='section',bullet=!choices&&row.type==='item';
   const begin=left+(choices?43:section?24:bullet?32:sections?20:25);
   const end=right-(choices?28:sections&&row.value?13:18)-(row.value?col+(sections?24:15):0)-(section?8:0);
   const label=markBox(m,rows.length,row.label,begin,cursor,end-begin,choices?37:section?15.5:bullet?18:20,choices?20:sections?13.5:15,'left',section?sans:serif);
   // The section's previous bookend already had a dedicated gutter. Spend
   // that first, so a newly marked heading shares the other headings' axis.
   if(section&&!choices&&label.mark?.left)label.x=round(label.x-Math.min(begin-left-8,label.mark.left));
   const value=box(row.value,row.value?right-13-col:right-13,cursor,row.value?col:1,18,14,sections?'left':'right',sections?serif:sans);
   const h=Math.max(choices?68:section?28:bullet?33:30,Math.ceil(Math.max(label.h,row.value?value.h:0))+(choices?14:6));
   center(label,cursor,h);center(value,cursor,h);
   rows.push({y:cursor,h,label,value,bullet,section});cursor+=h;
 }
 const bodyEnd=Math.max(cursor+5,bodyY+50),bottom=short?y:bodyEnd+(choices?17:22)+m.rails.bottom.offset;
 const footer=box(m.footer,x+21,bottom+7,Math.min(168,e-x-69),17,11,'left',sans);
 const footDepth=Math.max(32,Math.ceil(footer.h)+10);
 return {kind:m.kind,width,height:Math.ceil(bottom+Math.max((!m.footer&&!short)||m.rails.bottom.fold==='both'?51:40,footDepth+8)+7),scale:1,anchor:{x,y},close,icon,portrait:null,
 title,rows,footer,top,e,bottom,short,zone,badge,choices,footDepth,body:{left,right,y:bodyY,end:bodyEnd},gap:7};
}
function layout(m){
 if(m.kind==='PANEL'){
  const g=panelLayout(m);
  if(!m.kit?.media||!root.LHMedia)return g;
  const solved=root.LHMedia.layout(m,g,helpers)||g;
  // A media fold may move laterally. Re-seat any optional finishing marks
  // only after the actual outline is known, just as for a regular panel.
  solved.mounts=decorationMounts(solved);
  return solved;
 }
 if(m.kind==='STATUS'){
  const out=statusLayout(m);
  if(m.close){const p=statusBoundary(out);out.close=midClose(p[1],p[2],13,7.4);}
  return out;
 }
 if(m.kind==='HUD')return root.LHenergy.layout(m,helpers);
 if(m.kind==='MENU'||m.kind==='PLATE')return root.LHemblems.layout(m,helpers);
 if(m.kind==='ITEM'&&m.mode==='short'&&(m.tagStyle!=='normal'||m.overlay!=='none'))return signalLayout(m);
 const g=cardLayout(m.mode==='list'&&m.rowStyle==='friends'?{...m,title:''}:m);
 const enhanced=!g.short&&m.mode==='list'&&['recipe','equipment','friends','skills','census'].includes(m.rowStyle)?extendedRows(g,m):g;
 const out=root.LHlist&&root.LHlist.handles(m)?root.LHlist.enhance(enhanced,m,helpers):enhanced;
 out.close=cardOutline(m,out,out.bottom).close;
 return out;
}
function measure(input){
 const g=layout(normalize(input));if(g.scale===1)return {...g,pixelWidth:g.width,pixelHeight:g.height};
 const scale=g.scale;
 function convert(item){
   if(Array.isArray(item))return item.map(z=>typeof z==='number'?round(z*scale):convert(z));
   if(item&&typeof item==='object'){const out={};for(const [k,v] of Object.entries(item))out[k]=typeof v==='number'&&k!=='ratio'&&k!=='scale'?round(v*scale):convert(v);return out;}
   return item;
 }
 const q=convert(g);q.height=Math.ceil(q.height);return {...q,pixelWidth:q.width,pixelHeight:q.height};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const n=v=>+v.toFixed(3);
const mix=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('');
const path=(d,fill,attr='')=>'<path d="'+d+'" fill="'+fill+'" '+attr+'/>';
const group=(attr,body)=>body?'<g '+attr+'>'+body+'</g>':'';
const shift=(x,y,body)=>group('transform="translate('+n(x)+' '+n(y)+')"',body);
const transform=(x,y,sx,sy,body)=>group('transform="translate('+n(x)+' '+n(y)+') scale('+n(sx)+' '+n(sy)+') translate('+n(-x)+' '+n(-y)+')"',body);
const fade=(p,body)=>p<=.0001?'':p>=.9999?body:group('opacity="'+n(p)+'"',body);
const line=(d,color,width=1,extra='')=>path(d,'none','stroke="'+color+'" stroke-width="'+n(width)+'" stroke-linejoin="miter" '+extra);
const pts=a=>'M'+a.map(p=>p.map(n).join(' ')).join('L');
const poly=a=>pts(a)+'Z';
const dm=(x,y,r)=>poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);
const ring=(x,y,outer,inner,color,attr='')=>path(dm(x,y,outer)+dm(x,y,inner),color,'fill-rule="evenodd" '+attr);
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const phase=(t,a,b)=>smooth((t-a)/(b-a));
const raw=(t,a,b)=>clamp((t-a)/(b-a));
function faceNormals(points){
 const area=points.reduce((a,[x,y],i)=>{const [X,Y]=points[(i+1)%points.length];return a+x*Y-y*X;},0);
 return points.map(([x,y],i)=>{const [X,Y]=points[(i+1)%points.length];const len=Math.hypot(X-x,Y-y)||1;return [(y-Y)/len*Math.sign(area),(X-x)/len*Math.sign(area)];});
}
// Intersect neighboring parallel offsets. Translation along a diagonal is
// d*sqrt(2) in x±y form, never a scale about the viewBox centre.
function inset(points,d){
 const v=faceNormals(points);
 return points.map(([x,y],i)=>{const [a,b]=v[(i+v.length-1)%v.length],[c,f]=v[i],s=d/Math.max(.05,1+a*c+b*f);return [x+s*(a+c),y+s*(b+f)];});
}
// Cut the dark face into two plates, with a completely open middle.  Both
// returns coincide with the bracket shoulders; the panel has no side walls.
// In particular the narrow glass strip continues directly into the reading
// area.  Explicit colour/alpha inputs remain independent even at alpha=0.
function wallPoints(g,top,bottom){
 const {left:L,right:R}=g.body,cut=g.zone?11:8;
 return {cut,left:[[L+cut,top],[L,top+cut],[L,bottom-cut],[L+cut,bottom]],right:[[R-cut,top],[R,top+cut],[R,bottom-cut],[R-cut,bottom]]};
}
function halfPlate(points,y,upper,shoulders=[]){
 const inside=p=>upper?p[1]<=y:p[1]>=y;
 const q=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],b=points[(i+1)%points.length];
  if(inside(p))q.push(p);
  if(inside(p)!==inside(b)){
   const x=p[0]+(y-p[1])*(b[0]-p[0])/(b[1]-p[1]);
   q.push([x,y]);if(inside(p))q.push(...shoulders);
  }
 }
 return q.length>2?poly(q):'';
}
// V15. The same ordered, offset polygon drives the SVG paint, the editor
// handles and their inverse projection. Use arc-length, never x/y percentage
// or offsets on a hidden rectangle. All public points are in viewBox units.
function cleanContour(source){
 const q=[];
 for(const p of source){
  const prior=q[q.length-1];
  if(!prior||Math.hypot(p[0]-prior[0],p[1]-prior[1])>.001)q.push(p.slice());
 }
 if(q.length>1&&Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<.001)q.pop();
 if(q.length<3)return [];
 const area=q.reduce((sum,[x,y],i)=>{const [u,v]=q[(i+1)%q.length];return sum+x*v-u*y},0);
 if(area<0)q.reverse();
 // At the upper-left roof, after the cut and before any mounted pendant.
 // Ignore horizontal runs on the bottom flank of an opening.
 const ys=q.map(p=>p[1]),top=Math.min(...ys),limit=top+.4*(Math.max(...ys)-top);
 let seam=-1;
 for(const [i,[x,y]] of q.entries()){
  const [u,v]=q[(i+1)%q.length];
  if(y<=limit&&Math.abs(v-y)<.001&&u>x+.001&&(seam===-1||x<q[seam][0]))seam=i;
 }
 if(seam<0)seam=q.findIndex(p=>p[1]===top);
 return q.slice(seam).concat(q.slice(0,seam));
}
// A tiny socket or a very narrow frame may have no room for the requested
// inward offset. Never allow a bevel to reverse or cross an adjacent fold.
// Search the largest safe offset and expose the value to the handles.
function validOffset(before,after){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 const count=after.length;
 for(let i=0;i<count;i++){
  const j=(i+1)%count,[x,y]=before[i],[u,v]=before[j],p=after[i],q=after[j];
  if((u-x)*(q[0]-p[0])+(v-y)*(q[1]-p[1])<=.005)return false;
  for(let k=i+2;k<count;k++){
   if(k===count-1&&!i)continue;
   const r=after[k],s=after[(k+1)%count];
   if(cross(p,q,r)*cross(p,q,s)<0&&cross(r,s,p)*cross(r,s,q)<0)return false;
  }
 }
 return true;
}
function trackOn(source,edge,scale=1,media=false){
 const raw=cleanContour(source.map(([x,y])=>[x*scale,y*scale]));
 if(raw.length<3)return null;
 const distance=media?edge.inset:Math.max(edge.inset,edge.width/2+.25);
 let offset=distance,points=inset(raw,offset);
 if(!validOffset(raw,points)){
  let lo=0,hi=offset;for(let i=0;i<14;i++){
   const mid=(lo+hi)/2;if(validOffset(raw,inset(raw,mid)))lo=mid;else hi=mid;
  }
  offset=Math.max(0,lo-.01);points=inset(raw,offset);
 }
 let total=0;
 const arcs=points.map(([x,y],i)=>{
  const [u,v]=points[(i+1)%points.length],dx=u-x,dy=v-y,size=Math.hypot(dx,dy);
  const at=total;total+=size;return {x,y,dx,dy,size,at};
 });
 const wrap=v=>(v%100+100)%100;
 function pointAt(percent){
  const d=wrap(number(percent,0))*total/100,arc=arcs.find(s=>s.at+s.size>=d)||arcs.at(-1);
  const t=clamp((d-arc.at)/(arc.size||1));
  return {x:arc.x+t*arc.dx,y:arc.y+t*arc.dy};
 }
 function nearest(x,y){
  let best=Infinity,d=0;
  for(const arc of arcs){
   const u=x-arc.x,v=y-arc.y;
   const t=clamp((u*arc.dx+v*arc.dy)/(arc.size*arc.size||1));
   const diff=(u-t*arc.dx)**2+(v-t*arc.dy)**2;
   if(diff<best){best=diff;d=arc.at+t*arc.size;}
  }
  return wrap(100*d/total);
 }
 const start=pointAt(edge.start),end=pointAt(edge.start+edge.length);
 const A=total*edge.start/100,B=A+total*edge.length/100;
 const run=[[start.x,start.y]];
 for(const turn of [0,total])for(const a of arcs)if(a.at+turn>A+.00001&&a.at+turn<B-.00001)run.push([a.x,a.y]);
 if(edge.length<100)run.push([end.x,end.y]);
 return {points,total,inset:offset,width:edge.width,start,end,nearest,pointAt,run,closed:edge.length===100};
}
function edgeTrack(input){
 const m=normalize(input);
 if(!['PANEL','ITEM','ZONE','PLATE'].includes(m.kind))return null;
 // Large imported media must not be duplicated into a throw-away SVG on
 // every pointer move. PANEL exposes its exact final contour at layout time.
 if(m.kind==='PANEL'){
  const g=layout(m),media=g.aperture?.length>=3;
  return trackOn(media?g.aperture:g.outline,(m.kit||m.finish||plainFinish).edge,1,!!media);
 }
 // Using the real surface means even LIST, COMPACT and local-scale plates
 // cannot clip or point at an approximate bounding rectangle.
 let out=null;
 render(m,{id:'measure',exporting:true,_track:t=>{out=t;}});
 return out;
}
function finishStroke(a,points,scale=1,media=false,active=true){
 if(!active)return '';
 const {m,c}=a,e=(m.kit||m.finish||plainFinish).edge;
 if(!e.enabled&&!a.captureTrack)return '';
 const tr=trackOn(points,e,scale,media);
 if(!tr)return '';
 if(a.captureTrack)a.captureTrack(tr);
 if(!e.enabled||e.opacity===0)return '';
 const local=tr.run.map(([x,y])=>[x/scale,y/scale]),d=tr.closed?poly(local):pts(local);
 const hue=e.color||choicePaint(a).rail||c.rail;
 return line(d,hue,e.width/scale,'data-role="edge-trim" data-layer="edge" data-start="'+e.start+'" data-length="'+e.length+
  '" data-source="'+(media?'aperture':'inset')+'" data-inset="'+n(tr.inset)+'" stroke-opacity="'+e.opacity+
  '" stroke-miterlimit="2.8" stroke-linecap="butt" pointer-events="none"');
}
function shadeCut(a,key,points,s,body){
 if(!body||s.from>=s.to)return '';
 if(s.from===0&&s.to===100)return body;
 const xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const length=(s.to-s.from)/100;
 // Clip the paint once, not each stroke or diamond separately.
 return s.axis==='x'?clipRect(a,key+'-shade-cut',x+w*s.from/100,y-1,w*length,h+2,body):
  clipRect(a,key+'-shade-cut',x-1,y+h*s.from/100,w+2,h*length,body);
}
function shadeFace(a,key,points,s,outer,inside,base){
 if(s.region==='off'||s.opacity===0||s.to===s.from)return '';
 const fill=s.color||base,shape=s.region==='band'?outer+inside:s.region==='full'?outer:inside;
 const face=group('data-layer="substrate" data-role="inner-shell" data-area="'+s.region+'" opacity="'+n(s.opacity)+'" pointer-events="none"',
  path(shape,fill,'fill-rule="evenodd"'));
 return shadeCut(a,key,points,s,face);
}
// Belt and race windows pre-date the laminated surfaces. Their default
// substrate is the original solid inner plate. Keep it until explicitly
// replaced; never recolour or redraw the profession-menu commands.
function plateFinish(a,points,key,z,ink,outer,inside){
 const s=(a.m.finish||plainFinish).shade;
 const face=s.region==='rail'?shadeCut(a,key,points,s,
  path(inside,s.color||ink,'data-role="inner-shell" fill-opacity="'+n(a.m.shellOpacity*s.opacity)+'"')):
  shadeFace(a,key,points,s,outer,inside,ink);
 return face+finishStroke(a,points,z);
}
// V11 · a shell is a floor plan plus its live set of rail impressions.
// Every bed receives the exact spine, end radii and branches that are painted
// by its rail, already in local coordinates. No tint/opacity is guessed from
// the graphic once rendered, and no frame image is used as a texture.
function surface(a,{points,gap,key,kind='tag',beds=[],scale=1}){
 const {m,c,id}=a,outer=poly(points),inner=poly(inset(points,gap)),panel=kind==='panel';
 const uid=id+'-'+key,mat=uid+'-glass',clipId=uid+'-channel-limit';
 const fx=m.kit||m.finish||plainFinish,s=fx.shade;
 const media=panel&&m.kit?.media&&root.LHMedia&&a.g.aperture?.length>=3;
 const insert=media?root.LHMedia.render(a,helpers):'';
 const tint=c.body,back=s.color||c.shell,rim=c.rim,local=1/Math.max(.08,scale);
 // Two selectable shapes, one appearance. The fully opaque subpaths touch at
 // the geometric inset. A tiny same-colour bleed of the inset edge prevents
 // hairline cracks at non-integer scales. Apply alpha ONCE to this group,
 // never once to each face and never to a full rectangle under the band.
 const tintRef='data-material="'+mat+'"';
 const field=group('data-layer="constraint" data-role="floor" '+tintRef+' opacity="'+n(m.bodyOpacity)+'"',
  path(outer+inner,tint,'data-role="outer-shell" data-region="band" '+tintRef+' data-shared="true" fill-rule="evenodd"')+
  path(inner,tint,'data-role="body-floor" data-region="prose" '+tintRef+' stroke="'+tint+'" stroke-linejoin="bevel" stroke-width="'+n(2.1*local)+'"'));
 const expanded=panel&&m.plateStyle==='dark';
 let relief='';
 for(const bed of m.kit?.bed==='none'||s.region!=='rail'?[]:beds){
  const {d,w,nodes=[],branches=[],key:role}=bed;
  const fine=role==='label';
  const apron=bed.apron??(fine?1.95:clamp(w*.59+2.75*local,5*local,10.5*local));
  const pad=(expanded?(fine?1.3:1.55):1)*apron;
  const bedW=w+2*pad;
  const edge='stroke-linecap="square" stroke-miterlimit="2"';
  const spine=d?line(d,back,bedW,edge+' data-role="seat"'):'';
  const folded=branches.map(([e,k])=>line(e,back,k+2*pad,edge+' data-role="seat-branch"')).join('');
  const terminals=nodes.map(([x,y,r])=>r>0?path(dm(x,y,r+pad*(fine?.85:1.11)),back,'data-role="seat-end"'):'').join('');
  let part=spine+folded+terminals;
  if(bed.limit)part=group('clip-path="url(#'+id+'-'+bed.limit+')"',part);
  relief+=group('data-rail-bed="'+role+'" data-track-width="'+n(w)+'" data-seat-width="'+n(bedW)+'"',part);
 }
 // Cap the relief at the inside bevel, keeping the full glass band visible.
 // All branches/terminals are also composited as one opacity to avoid dark
 // overprint at their intersections. Turning a rail off removes its bed.
 let under='';
 if(s.region!=='rail')under=shadeFace(a,key,points,s,outer,media?poly(a.g.aperture):inner,c.shell);
 else if(relief&&s.opacity>0&&s.from!==s.to){
  a.defs+='<clipPath clipPathUnits="userSpaceOnUse" id="'+clipId+'">'+path(inner,'#fff')+'</clipPath>';
  under=group('data-layer="substrate" data-role="inner-shell" opacity="'+n(m.shellOpacity*s.opacity)+'" clip-path="url(#'+clipId+')"',relief);
  under=shadeCut(a,key,points,s,under);
 }
 const noRim=m.kit?.rim==='none',double=m.kit?.rim==='double';
 const trim=noRim?line(outer,rim,1,'data-role="rim" stroke-opacity="0" pointer-events="none"'):
     (panel?(double?line(inner,rim,1.1,'stroke-opacity=".65" data-role="second-rim"'):line(inner,mix(rim,c.shell,.45),.75,'stroke-opacity=".15"'))+softInk(a,'edge-haze',1.65,line(outer,rim,2.75,'stroke-opacity=".18"')):'')+
  line(outer,rim,(panel?1.34:kind==='plate'?1.02:1.18)*local,'data-role="rim" stroke-opacity="'+(panel?'.70':kind==='plate'?'.57':'.65')+'"');
 const plate=media?group('clip-path="url(#'+id+'-open-media)"',field)+insert:field;
 const overlay=media?root.LHMedia.overlay(a,helpers):'';
 const edge=finishStroke(a,media?a.g.aperture:points,scale,!!media,key!=='attached'&&(key!=='friend-head'||m.collapsed));
 return group('id="'+uid+'" data-role="shell" data-inset="'+n(gap)+'" data-seat="'+(m.kit?.bed||(expanded?'broad':'near'))+'"'+(kind==='plate'?' data-plate="'+key+'"':''),plate+under+overlay+trim+edge);
}

function shell(a,shape,gap=7,bottom=null){
 const {m,c,id,g}=a;
 const points=shape.filter(([x,y],i)=>i===0||Math.hypot(shape[i-1][0]-x,shape[i-1][1]-y)>.01);
 if(Math.hypot(points[points.length-1][0]-points[0][0],points[points.length-1][1]-points[0][1])<.01)points.pop();
 if(['ITEM','ZONE'].includes(m.kind))return surface(a,{points,gap,key:'base',kind:'tag',beds:a.beds||[]});
 const inner=inset(points,gap),outerPath=poly(points);
 let plates=poly(inner),shared=false;
 if(g.kind==='STATUS'&&g.rows.length){
  plates=halfPlate(inner,290+g.dy+g.add,true)+halfPlate(inner,g.end,false);shared=true;
 }else if(bottom!==null&&!g.short&&bottom-g.anchor.y>73){
  const B=bottom-(g.bottom-g.body.end),T=g.body.y,{left:l,right:r,cut}=wallPoints(g,T,B);
  plates=halfPlate(inner,T+cut,true,[r[1],r[0],l[0],l[1]])+halfPlate(inner,B-cut,false,[l[2],l[3],r[3],r[2]]);shared=true;
 }
 return group('id="'+id+'-base" data-role="shell" data-inset="'+n(gap)+'"',
  path(outerPath+plates,c.body,'data-role="outer-shell" data-shared="'+shared+'" fill-rule="evenodd" fill-opacity="'+n(m.bodyOpacity)+'"')+
  path(plates,c.shell,'data-role="inner-shell" fill-opacity="'+n(m.shellOpacity)+'"')+
  line(outerPath,c.rim,1.18,'data-role="rim" stroke-opacity=".65"'));
}
// The display face has a restrained ivory highlight and a tinted foot. A single
// fractional keyline separates it from the translucent glass. No blur filter,
// duplicate text, or dependence on the editor's CSS in a standalone export.
function typeInk(a,role,color,size,outline){
 if(outline)return 'fill="none" stroke="'+color+'" stroke-width="'+n(clamp(size*.029,.72,1.18))+'" stroke-opacity=".93"';
 if(!hex(color)||/^(?:hp|mp)-/.test(role))return 'fill="'+color+'"';
 const headline=role==='heading'||role==='friend-title'||role==='command-label'||role==='attached-caption',
       display=headline||size>=26&&role==='label';
 if(display){
  const key='ink-'+color.slice(1);
  if(!a.defs.includes('id="'+a.id+'-'+key+'"')){
   gradient(a,key,[mix(color,'#ffffff',.54),color,mix(color,a.c.body,.035),mix(color,a.c.shadow,.195)],true);
  }
  return 'fill="url(#'+a.id+'-'+key+')" stroke="'+mix(a.c.shell,'#060910',.58)+'" stroke-width="'+n(clamp(size*.057,.7,2.4))+'" stroke-opacity=".55"';
 }
 if(role==='paragraph'&&size>=18)return 'fill="'+color+'" stroke="'+color+'" stroke-width="'+n(size*.02)+'" stroke-opacity=".52"';
 return 'fill="'+color+'" stroke="'+mix(a.c.shell,'#060910',.54)+'" stroke-width="'+n(clamp(size*.038,.38,.95))+'" stroke-opacity=".36"';
}
function textBox(a,b,role,color=a.c.text,spacing=0,options={}){
 if(a.baseOnly||!b||!b.lines.length)return '';
 const runs=b.mark?[]:null;
 if(runs)b={...b,x:b.x+b.mark.left,w:b.mark.inner};
 if(!a.copyLang){
  const m=a.m;
  a.copyLang=textLanguage([m.title,m.subtitle,m.body,m.actionLeft,m.actionRight,...m.rows.map(r=>r.label+' '+r.value)].join(' '));
 }
 const lang=textLanguage(b.lines.join(''),a.copyLang),
       fine=b.font<15&&role!=='heading'&&role!=='friend-title'&&role!=='reading'&&role!=='command-label',
       family=typeface(fine?sans:b.family,lang),
       normal=options.outline||(role==='paragraph'&&b.font>=18),
       semibold=role==='footer'||(isSans(family)&&!/^(?:hp|mp)-/.test(role)),
       weight=normal?400:semibold?600:700,
       ink=options.inheritInk?'fill="'+color+'"':typeInk(a,role,color,b.font,options.outline);
 let out='';
 for(let i=0;i<b.lines.length;i++){
  const str=b.lines[i];if(!str)continue;
  const count=Array.from(str).length;
  const natural=len(str,b.font,family,weight);
  // Tracking is an available-space budget, not an addition after wrapping.
  const track=role==='footer'?.052:role==='paragraph'?.021:role==='label'?.025:0;
  const extra=count>1?clamp(spacing||track*b.font*(count-1),0,Math.max(0,b.w-natural-3)):0;
  const width=Math.max(1,Math.min(b.w-2,natural+extra));
  const x=b.x+(b.align==='right'?b.w-width:b.align==='center'?(b.w-width)/2:0);
  if(runs&&str.trim()){
   const inset=s=>s?Math.min(width,len(s,b.font,family,weight)*Math.min(1,width/natural)+Array.from(s).length*extra/Math.max(1,count-1)):0;
   const lead=inset(str.match(/^\s+/u)?.[0]),tail=inset(str.match(/\s+$/u)?.[0]);
   runs.push({x:x+lead,w:Math.max(0,width-lead-tail),y:b.y+(i+.5)*b.lineHeight});
  }
  if(options.bounds){const d=options.bounds;d.l=Math.min(d.l??Infinity,x);d.r=Math.max(d.r??-Infinity,x+width);}
  // Romanized readings have descenders below the CJK optical baseline.
  const latinReading=role==='reading'&&/^[\p{Script=Latin}\p{M}\p{P}\d\s]+$/u.test(str)&&/[gjpqy]/.test(str);
  const baseline=latinReading?.255:isSans(family)?.362:.356;
  const y=b.y+i*b.lineHeight+b.lineHeight/2+b.font*baseline;
  out+='<text x="'+n(x)+'" y="'+n(y)+'" font-family="'+esc(family)+'" font-size="'+n(b.font)+'" font-weight="'+weight+'" '+ink+' textLength="'+n(width)+'" lengthAdjust="'+(extra>0?'spacing':'spacingAndGlyphs')+'" xml:space="preserve">'+esc(str)+'</text>';
 }
 let marks=runs?root.LHMarks.draw(a,b,runs,options.bounds):'';
 // Text-only effects (LOGOFF crossfade and quest-row glow) can collect
 // the glyph here and paint it once outside their filter / opacity groups.
 if(marks&&options.markHost){options.markHost.ink=marks;marks='';}
 return marks+group('data-role="'+role+'" lang="'+lang+'" xml:lang="'+lang+'" text-rendering="geometricPrecision" font-kerning="none" paint-order="stroke fill" stroke-linecap="round" stroke-linejoin="round"',out);
}
// P→Q follows the clockwise exterior edge. The attachment sits at the midpoint
// of the *visible* band, half a normal away from the contour, not at a fixed UI offset.
function midClose(P,Q,r=13,gap=0){
 const dx=Q[0]-P[0],dy=Q[1]-P[1],k=gap/(2*(Math.hypot(dx,dy)||1));
 return {x:(P[0]+Q[0])/2-dy*k,y:(P[1]+Q[1])/2+dx*k,r,p:P,q:Q,gap};
}
function dismiss(a,option={}){
 const {m,c,g,interactive}=a,p=g.close;if(!p)return '';
 const command=Number.isInteger(option.command);
 const hit=interactive?'<circle r="21.5" fill="transparent" pointer-events="all"/>':'';
 const data=command?'data-command-'+(interactive?'close':'index')+'="'+option.command+'"':'data-role="dismiss"';
 const marker=p.p&&p.q?' data-edge="'+[...p.p,...p.q].map(n).join(' ')+'" data-gap="'+n(p.gap||0)+'"':'';
 const attr=interactive?' role="button" aria-label="'+esc(option.label||'关闭 '+m.title)+'" tabindex="0" style="cursor:pointer"':'';
 const draw='<circle r="15.35" fill="'+mix(c.shadow,c.body,.11)+'" fill-opacity=".99" stroke="'+c.body+'" stroke-width=".8" stroke-opacity=".95"/>'+
  '<circle r="13.7" fill="'+c.shell+'" fill-opacity=".74" stroke="'+c.text+'" stroke-opacity=".98" stroke-width="1.95"/>'+
  '<circle r="11.45" fill="none" stroke="'+c.tip+'" stroke-opacity=".62" stroke-width=".84"/>'+
  path('M-8.9 -5.3L-5.3 -8.9 0 -3.6 5.3 -8.9 8.9 -5.3 3.6 0 8.9 5.3 5.3 8.9 0 3.6 -5.3 8.9 -8.9 5.3 -3.6 0Z',c.text,'stroke="'+c.text+'" stroke-linejoin="round" stroke-width=".45"')+hit;
 return group(data+marker+' transform="translate('+n(p.x)+' '+n(p.y)+') scale('+n(p.r/13)+')"'+attr,draw);
}
function customImage(a,s,r,key){
 if(a.baseOnly||!s||!s.startsWith('data:'))return '';
 const k=a.id+'-'+key+'-frame',size=2*r;
 a.defs+='<clipPath id="'+k+'">'+path(dm(0,0,r),'white')+'</clipPath>';
 return '<image data-role="'+key+'" clip-path="url(#'+k+')" x="'+(-r)+'" y="'+(-r)+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid slice" href="'+s+'" xlink:href="'+s+'"/>';
}
function symbol(a,key,r){
 if(!key||key==='none'||a.baseOnly)return '';
 const {c}=a;
 if(key.startsWith('data:'))return customImage(a,key,r*.9,'custom-icon');
 let mark='';
 if(key==='globe')mark=group('stroke="'+c.text+'" fill="none" stroke-width="4.65"','<circle r="25.7"/><ellipse rx="12.4" ry="25.7"/><path d="M-22 -12.8H22M-25.6 0H25.6M-22 12.8H22"/>');
 else if(key==='unavailable')mark='<circle r="24" fill="#8b1421" fill-opacity=".78" stroke="#ff6261" stroke-width="5.4"/>'+line('M-12-12 12 12M-12 12 12-12','#ffefe6',5.6);
 else if(Object.prototype.hasOwnProperty.call(builtMarks,key))mark=path(builtMarks[key],markInk(a,key),'fill-rule="evenodd"');
 else if(key==='fold')mark=path('M-28 0L0 -28 28 0 20 8 0 -12 -20 8Z',c.accent)+ring(0,10,16,7,c.tip);
 else mark=group('stroke="'+c.text+'" fill="none" stroke-width="2.2"','<circle r="25"/><ellipse rx="31" ry="12" transform="rotate(-30)"/>')+path('M0-28L5-5 23 0 5 5 0 28 -5 5 -23 0 -5-5Z'+dm(20,-18,4)+dm(-16,22,2.7),c.text);
 return group('data-role="symbol" transform="scale('+n(r/44)+')"',mark);
}
function clipRect(a,key,x,y,width,height,body){
 const id=a.id+'-'+key;if(width<=0||height<=0)return '';
 a.defs+='<clipPath id="'+id+'"><rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(width)+'" height="'+n(height)+'"/></clipPath>';
 return group('clip-path="url(#'+id+')"',body);
}
// A single 45° turned hem. Five parallel families use it: folded tabs,
// expanded lists, one-line signals, the locator and communications. The last
// short edge must survive the normal inset on the oblique face (+ gap·(√2-1)).
function returnFold(x,y,r,depth,extra=0){
 const rise=Math.max(r+extra,depth>r-8?Math.max(r+8,depth+8):r);
 return [[x+rise-depth,y+depth],[x,y+rise],...(rise>r?[[x-r,y+rise-r]]:[]),[x-r,y]];
}
function turnTop(tip,y,top,max=78){
 const d=y-top-max<8?y-top:max;
 return [[tip-d,top],[tip,top+d],...(y-top>d+.01?[[tip,y]]:[])];
}
function hem({x,r,y,tip,tail=23,depth=33,base=16,tab=0,corner='left',extra=0}){
 const toe=Math.max(tail,base+7);
 const right=[[tip-toe,y+toe],[tip-2*toe+base,y+base]];
 if(!tab)return [...right,...returnFold(x,y,r,base,extra)];
 const cut=depth-base<31?depth-base:23;
 const step=depth>base+cut+.5;
 if(corner==='right'){
  const join=tip-tab;
  // The tab on the map belongs to its lower right, not to the name row.
  return [[tip-depth,y+depth],[join,y+depth],...(step?[[join,y+base+cut]]:[]),[join-cut,y+base],...returnFold(x,y,r,base)];
 }
 const join=x+tab;
 return [...right,[join+cut,y+base],...(step?[[join,y+base+cut]]:[]),[join,y+depth],...returnFold(x,y,r,depth)];
}
function cardOutline(m,g,bottom){
 const {anchor:{x,y},zone,badge,top,e,footDepth}=g;
 const R=40,height=bottom-y;
 const capFor=q=>Math.max(18,Math.ceil(tipSize(q,8.4*q.thickness,'card').reach)+(zone?14:8));
 const cap=capFor(m.rails.top),tip=e+cap,lowerTip=height>0?e+capFor(m.rails.bottom):tip;
 const tall=y-top>(badge?86:73);
 const upper=g.friendEntry&&badge?[[x-R,y],[x-R+11,y-11],[x-65,y-48],[x,y-113],[x+58,y-55]]:badge?
  [[x-R,y],[x-R+11,y-11],[x-65,y-48],[x,y-113],...(tall?[[x+27,y-86],[x+42,y-86],[x+42,top+14],[x+56,top]]:[[x+27,top]])]:
  [[x-R,y],[x-R+10,y-10],[x-R,y-20],[x,y-60],[x+25,y-35],...(tall?[[x+54,y-64],[x+54,top+9],[x+63,top]]:[[x+63,top]])];
 const upperEnd=turnTop(tip,y,g.friendEntry&&badge?y-55:top,cap+51);
 const rCut=Math.min(cap,height/2),lrCut=Math.min(lowerTip-e,height/2),lCut=Math.min(R,height/2);
 const span=Math.max(0,...g.footer.lines.map(s=>len(s,g.footer.font,sans)));
 const tab=m.footer?Math.min(e-x-51,Math.max(101,span+34)):0;
 const tail=Math.min(zone?31:26,Math.max(22,lowerTip-e));
 const lower=hem({x,r:R,extra:!m.footer&&!g.short&&m.rails.bottom.fold==='both'?8:0,y:bottom,tip:lowerTip,tail,depth:footDepth,base:zone?14:16,tab});
 const outline=[...upper,...upperEnd,
  ...(height>0?[[tip-rCut,y+rCut],[lowerTip-lrCut,bottom-lrCut],[lowerTip,bottom]]:[]),
  ...lower,
  ...(height>0?[[x-R+lCut,bottom-lCut],[x-R+lCut,y+lCut]]:[])];
 return {outline,close:m.close?midClose(upperEnd[0],upperEnd[1],13,g.gap):null};
}
function cardShape(a,bottom){return cardOutline(a.m,a.g,bottom).outline;}
// Stroke and fill are sampled from the very same wall points. The slots for
// upper/lower diamonds are outside this interval, including at narrow widths.
function panel(a){
 if(a.m.rowStyle==='friends'&&a.m.mode==='list')return '';
 const {m,g,c}=a,{left:L,right:R,y:T,end:B}=g.body,cut=g.zone?11:8;
 const {left,right}=wallPoints(g,T,B);
 const pathData=pts(left)+pts(right);
 const wall=m.theme==='blue'?mix(c.rail,c.tip,.52):mix(c.accent,c.text,.18);
 const edge=m.theme==='blue'?c.rail:mix(c.rail,c.accent,.75);
 let art=line(pathData,edge,2,'data-role="brackets" stroke-opacity=".91"')+
  line(pathData,wall,.7,'stroke-opacity=".81"');
 if(g.choices)for(let i=1;i<g.rows.length;i++){
  const y=g.rows[i].y;
  art+=line('M'+L+' '+y+'H'+R,wall,1.8)+path(dm(L,y,5)+dm(R,y,5),wall);
 }
 return group('data-role="field"',art);
}
function cardRow(a,r,i){
 if(root.LHlist&&root.LHlist.handles(a.m))return root.LHlist.row(a,r,i,helpers);
 const {m,g,c}=a,b=g.body,cy=r.y+r.h/2,on=m.selected===i;
 let art='';
 if(r.special)return chooseRow(a,r,i,listDecor(a,r,i));
 if(g.choices){
  art+='<circle cx="'+(b.left+8)+'" cy="'+cy+'" r="2.05" fill="'+c.rail+'" opacity=".78"/><circle cx="'+(b.right-8)+'" cy="'+cy+'" r="2.05" fill="'+c.rail+'" opacity=".78"/>';
 }else if(r.bullet){
  art+=path('M'+n(r.label.x-22)+' '+n(cy-3.6)+'h7.2v7.2h-7.2Z',c.text,'data-role="bullet"');
 }
 if(!a.baseOnly){
  const gap=g.choices&&r.label.lines.length===1?Math.min(51,.28*r.label.w):0;
  art+=wordInk(a,r.label,'label',r.section?mix(c.text,c.accent,.22):c.text,gap,{on,permanent:r.section?c.accent:null,max:r.bullet?6.9:9.6});
  if(m.rows[i].value){
   if(m.mode==='sections')art+=line('M'+(r.value.x-5)+' '+(cy-7)+'l-5 14',c.text,1.7,'opacity=".8"');
   art+=textBox(a,r.value,'value',on?choicePaint(a).ink:c.text);
  }
 }
 return chooseRow(a,r,i,art);
}
const tone=(col,k)=>k>=1?mix(col,'#fffef4',clamp((k-1)*1.33)):mix('#090c10',col,k);
const railRole=(m,role)=>m.rails[role];
const badgeKey=key=>!['none','fold'].includes(key);
function tipSize(q,w,style='normal'){
 const compact=style==='card';
 const r=q.tip==='none'?0:q.tip==='solid'?1.13*w:q.tip==='guard'||q.tip==='diamond'?(compact?1.39:2.06)*w:0;
 const reach=r+(q.tip==='guard'?(compact?.96:1.51)*w:0);
 return {r,reach};
}
function softInk(a,key,blur,s){
 if(!s||blur<=0)return s;
 const id=a.id+'-soft-'+key;
 if(!a.defs.includes('id="'+id+'"'))a.defs+='<filter id="'+id+'" filterUnits="userSpaceOnUse" x="-130" y="-190" width="'+(a.m.width+260)+'" height="'+(a.g.height+390)+'" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+n(blur)+'"/></filter>';
 return group('filter="url(#'+id+')"',s);
}
function foldedPoints(p,q,w){
 const hw=clamp(w*2.15,9,22),f=q.fold==='down'||q.fold==='both'&&q.bottom?1:-1;
 return [[p.x-hw,p.y],[p.x,p.y+f*hw],[p.x+hw,p.y]];
}
function railDepth(ink,profile){
 // An open channel has no concealed strip; its dark face is the rail itself.
 return profile==='hollow'?ink:mix(ink,'#070f1b',profile==='solid'?.05:.35);
}
function ribbon(a,d,q,ink,w,key,thin=false){
 const edge=mix(ink,'#fffdde',q.profile==='solid'?.117:.17),deep=railDepth(ink,q.profile);
 let art=line(d,mix(ink,'#192137',.45),w+1.33,'opacity=".69"')+line(d,edge,w,'data-role="rail-surface"');
 art+=line(d,ink,Math.max(.7,w-(thin?.52:1.58)));
 if(q.profile==='channel')art+=line(d,deep,w*.38,'data-role="groove" stroke-opacity=".87"');
 if(q.profile==='solid')art+=line(d,deep,w*.48,'opacity=".67"');
 if(q.profile==='hollow'){
  const mask=a.id+'-open-'+key;
  a.defs+='<mask maskUnits="userSpaceOnUse" x="-30" y="-120" width="'+(a.m.width+60)+'" height="'+(a.g.height+260)+'" id="'+mask+'"><rect x="-30" y="-120" width="'+(a.m.width+60)+'" height="'+(a.g.height+260)+'" fill="white"/>'+line(d,'black',w*.38)+'</mask>';
  art=group('mask="url(#'+mask+')" data-role="cutout"',art);
 }
 return art;
}
function endNode(a,q,p,w,ink,dir,style,glow=false){
 const {r}=tipSize(q,w,style);if(!r)return '';
 const {c}=a,hollow=q.tip!=='solid',inner=r*(style==='card'?.41:.525);
 let art=hollow?ring(0,0,r,inner,ink,'data-role="end-diamond"')+line(dm(0,0,r),mix(ink,'#fffde9',.36),.85,'stroke-opacity=".7"'):path(dm(0,0,r),ink,'data-role="end-solid"');
 if(q.tip==='guard'){
  const u=style==='card'?.59:1.02;
  const step=style==='card'?.16:.27;
  const gap=style==='card'?.22:.35;
  const inside=r+w*gap,outer=inside+w*u,k=style==='card'?w*1.19:w*1.98;
  const arrow=poly([[outer-k,-k],[outer,0],[outer-k,k],[inside-k+w*step,k-w*step],[inside,0],[inside-k+w*step,-k+w*step]]);
  art+=path(arrow,glow?'#fffcdf':c.tip,'data-role="guard"');
 }
 return shift(p.x,p.y,group('transform="scale('+dir+' 1)"',art));
}
// spec coordinates in the final image's orthographic frame.
function rail(a,s){
 const {m,c}=a,key=s.key||'top',q=s.q||railRole(m,key),w=(s.w||7)*q.thickness;
 const x=s.x,y=s.y,ex=s.end,style=s.style||'normal',left=s.left||'terminal',tw=s.tipWidth||w;
 const startQ=s.startTip?{...q,tip:s.startTip}:q;
 const {r:sr,reach:srReach}=tipSize(startQ,tw,style);
 const {r,reach}=tipSize(q,tw,style),startCap=s.startTip?s.startTip!=='none':left==='terminal',isFold=left==='fold';
 const origin={x:x+(s.foldInset||0),y},fold=q.fold,folded=isFold&&fold!=='flat',cmp=s.style==='card';
 const corners=folded?foldedPoints(origin,q,w):[];
 const twin=!!s.twin&&folded,reflected=twin?foldedPoints({x:ex,y},q,w):[];
 const first=[x+(startCap?sr*.66:0),y];
 const start=folded?[first,...corners].filter((v,i)=>!i||v[0]>first[0]-.01):[first];
 const stop=ex-(r?r*(q.tip==='solid'?.29:.73):0);
 let d=pts([...start,[Math.max(start[start.length-1][0],stop),y]]);
 if(s.openLeft&&folded)d=pts([corners[1],corners[2],[stop,y]]);
 if(twin)d=pts([...corners,...reflected]);
 const color=s.ink||q.color||c.rail,ink=tone(color,q.tone);
 const base=mix(ink,'#64ffeb',clamp(s.bright||0)),fixed=s.fixed||false;
 const term=typeof s.terminal==='number'?s.terminal:1,mini=w<3.6;
 let endpoints=fade(term,endNode(a,q,{x:ex,y},tw,base,1,style));
 if(startCap)endpoints+=endNode(a,startQ,{x,y},tw,base,-1,style);
 // Zoom has an enlarged suspended upper jewel; share its actual centre
 // and radius with the optional rail substrate, never the whole frame.
 const pendant=m.kit?.media?.mode==='zoom'&&key==='top'&&fold==='up'&&!cmp&&!twin;
 const kn=pendant?w*2.01:cmp?w*1.7:w*1.55,dropRatio=pendant?1.35:1.14;
 let foldArt='';
 if(folded){
   const f=fold==='down'||fold==='both'&&q.bottom?-1:1;
   if(!s.bareFold)foldArt+=ring(origin.x,origin.y+f*w*dropRatio,kn,kn*.49,s.foldColor||c.accent,'data-role="origin"');
   if(fold==='both')foldArt+=line(pts(corners.map(([u,v])=>[u,v-f*w*1.76])),s.foldColor||c.accent,w*.95,'data-role="fold"');
 }
 if(twin){
   endpoints=ring(ex,y+w*1.14,w*1.55,w*1.55*.49,s.foldColor||c.accent,'data-role="end-diamond"');
 }
 if(a.beds){
  const nodes=[],branches=[];
  // The guard has a separate wedge. Expanding a single diamond to its
  // reach makes false inward-facing black spikes on the long centre rail.
  const seatEnd=(center,dir,tip=q.tip,rad=r)=>{
    nodes.push([center,y,rad]);
    if(tip==='guard'){
      const arc=tw*(cmp?1.19:1.98),cap=center+dir*(rad+tw*(cmp?.515:.86));
      branches.push([pts([[cap-dir*arc,y-arc],[cap,y],[cap-dir*arc,y+arc]]),tw*(cmp?.56:.86)]);
    }
  };
  if(startCap&&srReach)seatEnd(x,-1,startQ.tip,sr);
  if(!twin&&reach&&term>0)seatEnd(ex,1);
  if(folded){
    const dir=fold==='down'||fold==='both'&&q.bottom?-1:1;
    if(!s.bareFold)nodes.push([origin.x,y+dir*w*dropRatio,kn]);
    if(fold==='both')branches.push([pts(corners.map(([u,v])=>[u,v-dir*w*1.76])),w*.95]);
    if(twin)nodes.push([ex,y+w*1.14,w*1.55]);
  }
  a.beds.push({key,d,w,nodes,branches,limit:s.limit});
 }
 let art='';
 if(!mini&&s.soft!==0&&q.profile!=='hollow')art+=fade(s.soft||.22,softInk(a,'rail-'+key,1.45,line(d,base,w+2.2)));
 art+=ribbon(a,d,q,base,w,key,mini)+endpoints+foldArt;
 if(s.pulse){
   const strength=s.pulse,flare=mix('#ffeba2','#ffff71',.79);
   const bolt=line(d,flare,w*1.12,'stroke-opacity=".96"')+endNode(a,q,{x:ex,y},w,flare,1,style,true)+(startCap?endNode(a,startQ,{x,y},w,flare,-1,style,true):'');
   const border=line(d,'#ff6035',w*1.84,'opacity=".77"')+endNode(a,q,{x:ex,y},w*1.13,'#ff6953',1,style,true)+(startCap?endNode(a,startQ,{x,y},w*1.13,'#ff6953',-1,style,true):'');
   const mask=q.profile==='hollow'?' mask="url(#'+a.id+'-open-'+key+')"':'';
   art+=group('data-role="pulse" opacity="'+n(strength)+'"'+mask,softInk(a,'edge-'+key,2.9,border)+softInk(a,'fire-'+key,1.15,bolt)+fade(.67,bolt));
 }
 return group('data-rail="'+key+'"'+(s.startTip?' data-start="'+s.startTip+'"':'')+' data-profile="'+q.profile+'" data-tip="'+q.tip+'" data-axis="'+n(y)+'" data-origin="'+n(x)+'" data-stop="'+n(ex)+'" data-reach="'+n(reach)+'" data-weight="'+n(w)+'"',art);
}
function activePulse(a){
 if(!a.m.alert||a.stable||a.exit>0)return 0;
 const dt=a.t-.36;if(dt<0||dt>=1.084)return 0;
 const elapsed=dt% .542;
 return 1-Math.pow(clamp((elapsed-.155)/.369),2.15);
}
const builtMarks={
 pot:'M-22 -8H22L18 7Q16 17 4 17H-4Q-16 17 -18 7ZM-23 -14H23V-11H-23ZM-28 -8H-20V-4H-28ZM20 -8H28V-4H20ZM-5 -20H5V-15H-5Z',
 friends:'M-27-6L-9-24 -4.8-20Q-8-17-15-11C-24-3-13 1-6.5-4.7Q-4-6.8 0-6.2C9-5 16-1 19.4 6.6Q21 11.3 16.3 14Q17 10 13.1 6.1L12 7Q15.6 11.5 14.2 15.8Q13.5 17.6 11.2 18.3Q12.7 14 9.7 9.9L8.4 10.8Q11.3 15.5 9 19.7L6.5 21.2Q8.4 17.3 6.1 12.8L4.8 13.6Q7.2 20 3 22.3Q5 17.5.1 16.4Q.2 12.7-3.7 12.3Q-3.5 8.3-7.2 7.3Q-7.1.2-19 5Q-23.5 2-24-3ZM-15-9.5L-2-19Q0-20.5 5-20.5L9-24 27-6 25-3Q25 3 20.7 6C17-1.5 10-6.6.7-7.7Q-4-8.7-7.5-6C-13-1.6-20-3.9-15-9.5ZM-19 7Q-9 1.4-8.9 6Q-9 8.3-15 11.4C-19 13.5-22 9.3-19 7ZM-13.3 12.1L-9.4 9.4C-5.8 7.6-3 11.8-6.2 14.1L-10.1 16.6C-13.8 18-16.2 14.1-13.3 12.1ZM-8.2 17.1L-5.5 15.1C-2.1 12.6.1 16.7-2 18.6L-4.9 20.8C-8 22.8-10.6 19.1-8.2 17.1ZM-2.7 21L-.5 19.3C2 17 4.7 20.2 1.6 22.7L.1 23.9C-2.7 26-5.6 23.5-2.7 21Z',
 gear:'M-20 -13L-9-22Q-6-14 0-14Q6-14 9-22L20-13 27-2 19 4 13-3 13 19H-13V-3L-19 4 -27-2Z',
 skill:'M0-27L7-7 26 0 7 7 0 27 -7 7 -26 0 -7-7Z M0 -13 4-3 13 0 4 3 0 13 -4 3 -13 0 -4-3Z',
 exit:'M-1-24H19V24H-1V18H13V-18H-1ZM-6 -15V-7H9V7H-6V15L-23 0Z',
 key:'M-26-6L-18-15H-5L-1-6H23V0H20V7H14V0H7V7H2V0H-2L-5 8H-18ZM-20-4L-15 2H-9L-6-5 -10-9H-16Z',
 lock:'M-17-5H-12V-10A12 12 0 0 1 12-10V-5H17V21H-17ZM-6-5H6V-10A6 6 0 0 0-6-10ZM-2 8V15H2V8A4 4 0 1 0-2 8Z',
 question:'M-15-11C-15-27 15-27 15-11C15 0 4-2 4 7H-4C-4-6 7-4 7-11C7-18-7-18-7-11ZM-4 12H4V20H-4Z'
};
function markInk(a,key){return key==='friends'?'#f8a4d9':key==='pot'?'#ffe963':key==='skill'?'#93e75e':key==='gear'?'#bbdef6':a.c.tip;}
/* Windows: one layout pass reserves rails and text. The dark shell and rim
   then use the very same rail anchors. No image-tracing & no last-frame DOM. */
// Each panel's anchors are also used to derive its outline. End pieces do not
// rescale with the body, so moving a divider relays the return into the rim.
// A full upper/lower rail starts with a flat cut. Give the start a square
// socket; it is not the fold inset further along the shaft. At the opposite
// end the diamond AND the outside chevron contribute to a common envelope.
// "rise" is measured from the axis, not from the horizontal glass edge.
// Keeping the outer lobe separate from body clearance preserves all four
// visible flanks when a rail is thickened, an end changed, or × toggled.
function railSocket(q,pen,style,gap,close=false){
 if(!q.enabled)return null;
 const w=pen*q.thickness,{r,reach}=tipSize(q,w,style);
 const half=Math.ceil(gap+w*.5+Math.max(4.2,w*.48));
 if(!r)return {half,reach:0,rise:0,retreat:close?Math.ceil(Math.SQRT2*(18.7+gap*.5)+.5*w+1-half):0};
 const offset=(reach-r)*.5;
 const rise=Math.ceil(Math.max(half+6,r+offset+Math.SQRT2*(gap+2.6),close?34:0));
 const edge=round(offset+rise);
 // In x−y coordinates the guard's furthest face sits at reach. Move its
 // painted centre inboard only by the clearance the closing disc needs.
 const retreat=close?Math.max(0,Math.ceil(reach+Math.SQRT2*(18.7+gap*.5)-edge)):0;
 // The slant under the × stays fixed; the opposite flank must follow the
 // backed-off ornament. Its normal distance to the coloured diamond is
 // (2*rise - edge - retreat - r)/sqrt(2), including the rim's own width.
 const peak=Math.max(rise,Math.ceil((edge+retreat+r+Math.SQRT2*(gap+2.2))*.5));
 return {half,reach:edge,rise:peak,retreat};
}
// Four typed lanes and two independent sockets per lane. A crest owns the
// first top socket while installed. A saved terminal is not deleted: the
// original mounting point reappears when the crest is removed.
function leftPort(m,key){
 if(key==='top'&&badgeKey(m.icon))return 'none';
 const input=m.kit?.starts[key]||'auto';
 return input!=='auto'?input:key==='label'||key==='middle'?m.rails[key].tip:'none';
}
function panelLayout(m){
 const w=m.width,r=m.rails,contact=m.layout==='contact',badge=badgeKey(m.icon),heading=m.icon!=='none';
 const stacked=!m.title&&!m.body&&!!(m.actionLeft||m.actionRight);
 const paired=m.template==='access'||m.template==='confirm',notice=m.layout==='notice';
 const gap=contact?7.4:notice?8.4:7.1;
 const weight=contact?9.55:7.35,style=contact?'card':'normal';
 const end=q=>tipSize(q,(q===r.middle?7.35:weight)*q.thickness,q===r.middle?'normal':style);
 const socket={top:railSocket(r.top,weight,style,gap,m.close),bottom:railSocket(r.bottom,weight,style,gap)};
 const cap=q=>q===r.top?(socket.top?.reach||0):q===r.bottom?(socket.bottom?.reach||0):q.enabled&&q.tip!=='none'?Math.ceil(end(q).reach+11):0;
 const starts=Object.fromEntries(['top','middle','bottom','label'].map(k=>[k,leftPort(m,k)]));
 // With a bare right end and ×, cut a local bevel into the square
 // shoulder. Do not lift the entire baseline or shear the opposite socket.
 if(m.kit&&m.close&&socket.top&&!socket.top.reach){
  socket.top.bevel=true;
  socket.top.retreat=Math.ceil(socket.top.half-8+gap/Math.SQRT2*.5+20);
 }
 const origin={top:railSocket({...r.top,tip:starts.top},weight,style,gap),
   bottom:railSocket({...r.bottom,tip:starts.bottom},weight,style,gap)};
 const startSize=k=>tipSize({tip:starts[k]},(k==='middle'?7.35:k==='label'?4.75:weight)*r[k].thickness,k==='middle'||k==='label'?'normal':style);
 const midL=r.middle.enabled&&starts.middle!=='none'?Math.ceil(startSize('middle').reach+11):0;
 const midR=cap(r.middle),flatMid=!!(m.kit&&r.middle.enabled&&(m.kit.frame==='rect'||m.kit.starts.middle!=='auto'));
 const msq=flatMid?Math.ceil(gap+3.675*r.middle.thickness+4.2):0;
 const middleRoom=Math.max(midL,midR,msq);
 const spanAt=q=>Math.max(cap(q),q===r.top?socket.top?.half||0:socket.bottom?.half||0,
   q===r.top?origin.top?.reach||0:origin.bottom?.reach||0);
 const rad=q=>q.enabled?Math.ceil(Math.max(end(q).r,q===r.middle?startSize('middle').r:0)):0;
 // Resolve the paired crown from its geometry, not from a template name.
 const doubleCap=q=>q.enabled&&q.fold==='up'&&q.tip==='diamond';
 const reachAt=q=>Math.ceil(clamp(2.15*weight*q.thickness,9,22)+Math.SQRT2*(.5*weight*q.thickness+gap+1.8));
 const pairedFold=!m.kit||(m.kit.frame==='cut'&&m.kit.starts.top==='auto'&&m.kit.starts.bottom==='auto');
 const twin=pairedFold&&stacked&&!contact&&!heading&&!r.middle.enabled&&doubleCap(r.top)&&doubleCap(r.bottom)?
    {t:reachAt(r.top),b:reachAt(r.bottom),withClose:m.close}:null;
 const edge=twin?Math.max(twin.t,twin.b)+7:0;
 const lg=edge||Math.max(contact?26:22,Math.max(midL,msq,origin.top?.reach||0,origin.bottom?.reach||0)+8,badge?26:0);
 const rg=w-(edge||Math.max(24,8+Math.max(cap(r.top),midR,msq,cap(r.bottom),socket.top?.half||0,socket.bottom?.half||0)));
 const u=clamp((rg-lg)/475,.69,1.20);
 const naturalX=twin?lg:badge?Math.max(lg+33,70):Math.max(lg+(contact?Math.max(46,Math.round(u*54)):39),53);
 const lift=q=>q.enabled&&q.fold!=='flat'?Math.ceil(clamp(2.15*weight*q.thickness,9,22)+(q.fold==='both'?1.76*weight*q.thickness:0)):0;
 const corner=clamp(Math.round(w*.068),23,40);
 const upperClear=twin?(m.close?Math.max(46,twin.t+7):Math.round(twin.t*.49)):r.top.enabled?
   Math.max(socket.top.half,m.close&&!socket.top.reach&&!socket.top.bevel?40:0):heading?20:0;
 const crest=q=>q.fold==='down'?Math.max(0,Math.ceil(2.87*weight*q.thickness+gap+3)-socket.top.half):lift(q);
 // Sockets, their folded branches and the badge are distinct pieces.
 // Reserve enough horizontal run for both the terminal and the fold's bed.
 const keep=(k,d)=>{
  const a=origin[k];if(!a?.reach||!d)return naturalX;
  return lg+Math.max(startSize(k).r+4,2*a.rise-a.reach-a.half+7)+d;
 };
 const headerX=keep('top',r.top.enabled?crest(r.top):0),footerX=keep('bottom',lift(r.bottom));
 const anchorX=badge?naturalX:Math.max(naturalX,headerX,footerX);
 const bottomX=Math.max(anchorX,footerX);
 const roofRaise=badge?88:r.top.enabled?Math.max(upperClear+(twin?lift(r.top):crest(r.top)),twin?0:Math.max(socket.top.rise,origin.top.rise))+11:heading?54:10;
 const railTop=Math.max(roofRaise,upperClear+11);
 const axisT=railTop+(r.top.enabled?r.top.offset:0);
 const topY=r.top.enabled||heading?axisT-upperClear:11;
 const photoW=m.badgeSlot?Math.min(231,Math.max(82,(rg-lg)*(contact?.428:.39))):0;
 const textStart=lg+(contact?Math.round(u*15):18);
 const bodyEnd=rg-photoW-(m.badgeSlot?7:15);
 const titleStart=contact?textStart:!r.top.enabled&&!heading&&m.kit?.frame!=='rect'?lg+Math.max(23,corner-6):textStart;
 const headerPad=!r.top.enabled?(m.close?49:m.kit?.frame==='cut'?38:12):12;
 const titleStop=Math.min(rg-headerPad,bodyEnd);
 const isXL=m.template==='progress';
 const title=markBox(m,'title',m.title,titleStart,0,Math.max(32,titleStop-titleStart),isXL?49:contact?Math.round(47*u):notice?34:32,17,contact||m.template==='setting'?'left':m.alignment);
 const lines=plainParagraph(m.body).split('\n'),bodyItems=[];
 const capBelow=q=>Math.max(14,rad(q)+3,q.enabled&&q.fold==='down'?lift(q)+5:q.enabled&&q.fold!=='flat'?Math.ceil(2.83*weight*q.thickness):0);
 let y=r.top.enabled||heading?axisT+Math.max(badge?37:contact?Math.round(38*u):26,capBelow(r.top)+7):topY+13;
 if(m.kit&&!m.title&&!r.top.enabled&&!heading){
  if(m.close)y=Math.max(y,topY+49);
  else if(m.kit.frame==='cut'&&(m.body||m.subtitle||contact||r.label.enabled))y=Math.max(y,topY+39);
 }
 if(stacked)y+=3;
 // A shallow upper bias leaves the lower part of the heading lane to the rail.
 title.y=y-(paired&&!r.top.enabled&&!heading?3:0);
 if(m.title)y+=title.h+(contact?2:6);
 const headingEnd=y;
 const positions={top:axisT};
 const addLabel=()=>{
  if(!r.label.enabled)return;
  const labelPad=m.kit&&(m.kit.starts.label!=='auto'||m.kit.frame==='rect'||r.label.tip!=='solid')?
    Math.ceil(Math.max(startSize('label').r,tipSize(r.label,4.75*r.label.thickness).r)+4):0;
  y+=Math.max(5,labelPad)+r.label.offset;positions.label=round(y);y+=Math.max(labelPad,contact?Math.max(10,Math.round(u*16)):13);
 };
 const addMiddle=()=>{
  if(!r.middle.enabled)return;
  const clearance=rad(r.middle)+10;
  y+=clearance+r.middle.offset;
  y=Math.max(y,topY+middleRoom+corner+4,r.top.enabled?axisT+spanAt(r.top)+middleRoom+6:topY+22);
  positions.middle=round(y);y+=clearance;
 };
 addLabel();
 if(m.split==='header')addMiddle();
 const bodyTop=y;
 if(contact){
  const level=box('Lv.'+m.level,textStart,y+1,bodyEnd-textStart,Math.round(33*u),16,'left',serif,1.13);
  y=level.y+level.h+Math.round(19*u);bodyItems.push({b:level,role:'level'});
 }
 if(m.subtitle){
   const description=markBox(m,'subtitle',m.subtitle,textStart,y+2,bodyEnd-textStart,contact?Math.max(11.8,13.5*u):16,11.5,'left',sans,1.2);
   y=description.y+description.h+1+(description.mark&&m.body?Math.ceil(.14*m.textSize):0);
   bodyItems.push({b:description,role:'subtitle'});
 }
 for(let i=0;i<lines.length&&m.body;i++){
   const txt=lines[i],record=paired&&/^〈([^〉]+)〉(?:[ 　]+(.+))?$/u.exec(txt),access=m.template==='access',fs=record?m.textSize*.77:m.textSize;
   // Treat authored key–value lines as data. Other prose remains untouched.
   if(record){
    const label=markBox(m,i,record[1],textStart+14,y,Math.max(12,bodyEnd-textStart-28),fs,12.5,'left',sans,1.26);
    if(label.mark?.left)label.x=round(label.x-Math.min(14,label.mark.left));
    bodyItems.push({b:label,role:'entry-label',marked:true});y+=label.h+4;
    if(record[2]){
     const val=box(record[2],textStart+4,y,Math.max(12,bodyEnd-textStart-6),m.textSize*1.16,m.textSize*.82,'left',serif,1.20);
     y+=val.h+8;
     const rule=i+1<lines.length?[[textStart,y],[bodyEnd,y]]:null;
     bodyItems.push({b:val,role:'entry-value',rule,marked:true});
     if(rule)y+=10;
    }
    if(i===0&&m.split==='lead')addMiddle();
    continue;
   }
   const b=markBox(m,i,txt,textStart,y,bodyEnd-textStart,fs,fs,m.alignment,serif,contact?1.23:1.31);
   bodyItems.push({b,role:'paragraph'});
   y+=b.h+(access&&i+1<lines.length?16:0);
   if(i===0&&m.split==='lead')addMiddle();
 }
 if(!m.body&&m.split==='lead')addMiddle();
 if(m.split==='foot')addMiddle();
 const photoTop=contact?Math.max(axisT+14,title.y-16):title.y+1;
 const pictureY=Math.max(photoTop,positions.middle?positions.middle+middleRoom+2:photoTop,!r.top.enabled&&m.close?title.y+24:photoTop);
 const photoSize=photoW?photoW-14:0;
 const photoCaption=photoW&&m.portraitCaption?box(m.portraitCaption,rg-photoW+2,pictureY+photoSize+6,photoSize,14,11,'center',sans):null;
 if(photoW)y=Math.max(y,pictureY+photoSize+(photoCaption?photoCaption.h+12:9));
 const photo={x:rg-photoW+2,y:pictureY+4,size:photoSize};
 let actionRow=null;const buttons=[];
 if(m.actionLeft||m.actionRight){
  const values=[m.actionLeft,m.actionRight].map((label,i)=>({label,i})).filter(v=>v.label);
  const nButtons=values.length,span=rg-lg,space=stacked?29:contact?12:10;
  const inset=contact?Math.max(22,Math.round(.095*span)):stacked?20:23;
  const gutter=stacked?26:contact?16:20;
  const font=stacked?30:contact?Math.max(12,u*16.2):paired?22:18;
  const preferred=Math.max(...values.map(rec=>len(rec.label,font,sans,600)))+2*gutter+7;
  const capWidth=(span-2*inset-space*(nButtons-1))/nButtons;
  const slot=stacked?span-2*inset:Math.min(capWidth,Math.max(contact?93:paired?90:86,preferred));
  // Keep Yes/No together near the foot; the touch hit remains deliberately
  // larger than the small pale sleeve. The stacked variant keeps a loose gap.
  const groupWidth=slot*nButtons+space*(nButtons-1);
  const start=paired&&!stacked?rg-inset-groupWidth:(rg+lg-groupWidth)*.5;
  let h=stacked?56:contact?34:40;
  const cols=values.map(({label,i},j)=>{
   const x=stacked?(lg+rg)*.5:start+slot*.5+j*(slot+space);
   const textRoom=Math.max(10,slot-2*gutter);
   const b=box(label,x-textRoom/2,0,textRoom,font,stacked?18:paired?13.5:11,'center',sans,1.19);
   h=Math.max(h,b.h+(stacked?18:contact?9:12));return {b,id:i,x};
  });
  const block=stacked?cols.length*h+(cols.length-1)*space:h;
  y=contact?Math.max(y+12,axisT+254*u):y+(stacked?3:paired?11:16);
  for(let j=0;j<cols.length;j++){
   const it=cols[j],cy=y+(stacked?(h+space)*j:0)+h/2;
   it.b.y=cy-it.b.h/2;buttons.push({...it,y:cy,w:slot,h});
  }
  actionRow={y,h:block};y+=block+2;
 }
 let footerY=y+(r.bottom.enabled?(contact?Math.max(18,22*u):22)+r.bottom.offset:21);
 if(r.bottom.enabled&&r.bottom.fold!=='flat'){
   if(contact)footerY=Math.max(footerY,y+lift(r.bottom)+4);
   else footerY+=Math.max(7,capBelow(r.bottom)-12);
 }
 if(r.bottom.enabled&&r.middle.enabled)footerY=Math.max(footerY,positions.middle+middleRoom+spanAt(r.bottom)+9);
 if(r.top.enabled&&r.bottom.enabled)footerY=Math.max(footerY,axisT+spanAt(r.top)+spanAt(r.bottom)+12);
 const baseEnd=twin?twin.b:socket.bottom?.half||12;
 const footFold=r.bottom.enabled&&(r.bottom.fold==='down'||r.bottom.fold==='both');
 const drop=footFold?lift(r.bottom):!twin&&!contact&&r.bottom.enabled&&r.bottom.fold==='up'?
  Math.max(0,Math.ceil(2.77*weight*r.bottom.thickness+gap+3)-baseEnd):0;
 const extraFold=twin?0:Math.max(drop,Math.max(socket.bottom?.rise||0,origin.bottom?.rise||0)-baseEnd);
 footerY=Math.max(footerY,topY+corner+28,positions.middle?positions.middle+middleRoom+13:0);
 // Short, empty panels with only a footer still need room to return from
 // the top bevel before the lower socket starts.
 if(!r.top.enabled&&r.bottom.enabled&&!middleRoom)footerY=Math.max(footerY,topY+52+Math.max(baseEnd,spanAt(r.bottom)-8));
 const naturalHeight=Math.ceil(footerY+baseEnd+extraFold+9);
 // A media insert has intrinsic size even if all text slots are empty.
 // Clear height → intrinsic aspect. Manual height → keep only the safety
 // allowance necessary for the folded opening and four corner mounts.
 const mode=m.kit?.media?.mode,atlas=mode==='worldmap';
 const minHeight=mode?Math.max(naturalHeight,atlas?Math.max(158,Math.round(w*.31)):Math.max(210,Math.round(w*.38))):naturalHeight;
 const requested=m.panelHeight||(mode?Math.round(w*(atlas?.5846:.717)):0);
 const extra=Math.max(minHeight,requested)-naturalHeight;
 footerY+=extra;for(const item of buttons){item.y+=extra;item.b.y+=extra;}
 positions.bottom=round(footerY);
 const bottomY=!twin&&r.bottom.enabled?positions.bottom+baseEnd:footerY+baseEnd;
 const h=Math.ceil(bottomY+extraFold+9);
 const anchor=r.top.enabled||heading?{x:anchorX,y:axisT}:r.middle.enabled?{x:lg,y:positions.middle}:{x:lg+12,y:topY+8};
 const g={kind:'PANEL',twin,socket,origin,starts,bottomX,width:w,height:h,minHeight,scale:1,L:lg,R:rg,topY,bottomY,headingEnd,bodyItems,bodyTop,positions,
   photo,photoCaption,buttons,anchor,anchorX,close:null,title,contact,badge,heading,stacked,gap,weight,style,corner,paired,u};
 const caps={top:cap(r.top),bottom:cap(r.bottom),middle:midR,startMid:midL,msq};
 const lifts={top:r.top.enabled?crest(r.top):0,bottom:drop||lift(r.bottom)};
 const {points,P,Q}=panelContour(m,g,caps,lifts);
 g.outline=points;
 if(m.close)g.close=midClose(P,Q,13,gap);
 if(m.kit){
  const ports={};
  for(const k of ['top','middle','bottom','label'])if(r[k].enabled){
    const label=k==='label',q=r[k],manual=m.kit.starts.label!=='auto'||m.kit.frame==='rect'||q.tip!=='solid';
    let sx=label&&!contact?title.x:lg;
    let ex=k==='top'&&m.close?rg-(twin?25:socket.top.retreat):rg;
    if(label){
      if(manual)sx=Math.max(sx,lg+startSize('label').reach+5);
      const stop=m.badgeSlot?photo.x-13:rg-1;
      ex=Math.min(stop-(manual?tipSize(q,4.75*q.thickness).reach+3:0),sx+(rg-sx)*(q.length/100));
      if(ex<sx+8)ex=sx+8;
    }
    ports[k]={start:starts[k],x:sx,end:ex,axis:positions[k],foldX:k==='bottom'?bottomX:anchorX};
  }
  g.ports=ports;g.mounts=decorationMounts(g);
 }
 return g;
}
// The waist sits inboard of both end returns. The diagonal retreat is
// measured in the same units as each overhang, so reflow never shears it.
function returnWall(xa,ya,xb,yb,waist,mark=null){
 const foot=yb-(waist-xb),crown=ya+(waist-xa),lip=mark?.lip||0;
 const f=[[xb,yb],[waist,foot]];
 if(mark&&mark.y-lip>crown+6&&mark.y+lip<foot-6){
   f.push([waist,mark.y+lip],[waist-lip,mark.y],[waist,mark.y-lip]);
 }
 return [...f,[waist,crown],[xa,ya]];
}
// B8.92: the four crowns point up and each carries a hanging hollow
// diamond. This is an armed two-row window, not a mirrored equipment card.
function crownedFrame(g){
 const {L,R,positions:p,topY:T,bottomY:B,twin:{t,b,withClose}}=g;
 const u=p.top,v=p.bottom,wall=returnWall(L-t,u,L-b,v,L-3);
 const shoulder=u-T,heel=Math.min(16,b-7);
 const roof=withClose?[[L-t+shoulder,T],[R+t-shoulder,T]]:
       [[L,u-t],[L+t-shoulder,T],[R-t+shoulder,T],[R,u-t]];
 const right=wall.slice().reverse().map(([x,y])=>[L+R-x,y]);
 const foot=[[R,B],[R-b+heel,v+heel],[L+b-heel,v+heel],[L,B]];
 return {points:[...roof,...right,...foot,...wall],P:roof.at(-1),Q:right[0]};
}

function panelContour(m,g,caps,lifts){
 if(g.twin)return crownedFrame(g);
 const r=m.rails,{L,R,positions:p,topY:T,bottomY:B,anchorX:x,contact,socket:s}=g;
 const top=r.top.enabled,bot=r.bottom.enabled;
 const lc=L-(top||bot?6:contact?11:8),rc=R+8;
 const right=[],left=[],foot=[];
 const hasMid=r.middle.enabled&&(caps.middle>0||caps.msq>0),plain=m.kit?.frame==='rect';
 let axial=caps.middle>0&&!top&&!g.heading&&(!plain||m.close)&&p.middle-T<=102&&p.middle-T>=46;
 // A low middle socket may share its 45° flank with the heading cut only
 // while the copy stays clear. Otherwise give the rail its own return.
 if(m.kit&&axial){
  const limit=R+caps.middle-p.middle;
  for(const b of [g.title,...g.bodyItems.map(row=>row.b)]){
   if(!b||b.y>=p.middle||!b.lines[0])continue;
   const advance=Math.min(b.w,len(b.lines[0],b.font,b.family)+(b===g.title?(g.contact?7:1.8)*Array.from(b.lines[0]).length:0));
   const xmax=b.x+(b.align==='left'?advance:b.align==='center'?(advance+b.w)/2:b.w);
   if(xmax-b.y+18>limit){axial=false;break;}
  }
 }
 g.sides={left:lc,right:rc};
 let roof=[],P,Q;
 if(g.badge){
  const z=p.top-23,ap=x-62;
  roof=[[lc,z+Math.max(0,lc-ap)],[ap,z],[x,z-62],[x+62+T-z,T]];
  if(ap>=lc-3)roof=[[lc,z+62-(x-lc)],[x,z-62],[x+62+T-z,T]];
 }else if(top){
  const a=g.origin.top;
  if(a.reach){
   const peak=L-a.reach+a.rise;
   roof=[[L-a.reach,p.top],[peak,p.top-a.rise],[peak+a.rise-a.half,T]];
  }else roof=[[L-s.top.half,T]];
  const d=lifts.top;
  if(d)roof.push([x-d,T],[x,T-d],[x+d,T]);
 }else if(m.icon==='fold'){
  roof=[[lc,T],[x-23,T],[x,T-23],[x+23,T]];
 }else roof=plain?[[lc,T]]:[[lc,T+g.corner],[lc+g.corner,T]];
 // A diamond socket is a point plus TWO returned sides. The join on the
 // long horizontal must sit inside the apex, never on the tip-side flank.
 function endReturn(socket,y,lineY,above){
   const Z=R+socket.reach,peak=Z-socket.rise,dir=above?-1:1;
   const A=[peak,y+dir*socket.rise],D=[Z,y];
   const join=[peak-Math.abs(A[1]-lineY),lineY];
   const side=[rc,y-dir*(Z-rc)];
   if(above){P=A;Q=D;right.push(join,A,D,side);}
   else right.push(side,D,A,join);
 }
 if(top&&caps.top)endReturn(s.top,p.top,T,true);
 else if(top&&s.top.bevel){
  right.push([rc-2*s.top.half,T],[rc,p.top+s.top.half]);
 }else if(top){
  const h=s.top.half,end=R+h;
  if(m.close)right.push([end-(p.top-T),T],[end,p.top]);
  else right.push([end,T]);
  right.push([end,p.top+h],[rc,p.top+h]);
 }else if(plain&&!m.close){
  right.push([rc,T]);
 }else if(axial){
  right.push([R+caps.middle-(p.middle-T),T],[R+caps.middle,p.middle],[rc,p.middle+caps.middle-(rc-R)]);
 }else {
  const room=hasMid?p.middle-T-(caps.middle||caps.msq)-4:B-T-30;
  const chip=Math.max(12,Math.min(45,room));
  right.push([rc-chip,T],[rc,T+chip]);
 }
 if(hasMid){
  const d=caps.middle,y=p.middle;
  if(d&&!axial)right.push([rc,y-d+(rc-R)],[R+d,y],[rc,y+d-(rc-R)]);
  else if(!d&&caps.msq){const h=caps.msq;right.push([rc,y-h],[R+h,y-h],[R+h,y+h],[rc,y+h]);}
 }
 if(bot&&caps.bottom)endReturn(s.bottom,p.bottom,B,false);
 else if(bot){
  const h=s.bottom.half,end=R+h;
  right.push([rc,p.bottom-h],[end,p.bottom-h],[end,B]);
 }else if(plain)right.push([rc,B]);
 else{
  const room=B-(hasMid?p.middle+(caps.middle?caps.middle-8:caps.msq):top?p.top+caps.top:p.top)-6;
  const cut=Math.max(9,Math.min(Math.round(g.corner*.65),Math.floor(room)));
  right.push([rc,B-cut],[rc-cut,B]);
 }
 if(bot&&r.bottom.fold!=='flat'){
  const depth=lifts.bottom,up=contact&&r.bottom.fold==='up';
  const fx=g.bottomX;
  if(depth)foot.push([fx+depth,B],[fx,B+(up?-depth:depth)],[fx-depth,B]);
 }
 // Square sockets have perpendicular steps on BOTH sides. A left-side
 // badge replaces the upper socket only; it never changes the lower one.
 let endY=B,beginY=roof[0][1];
 if(bot&&g.origin.bottom.reach){
  const a=g.origin.bottom,peak=L-a.reach+a.rise;
  endY=p.bottom-(a.reach-(L-lc));
  foot.push([peak+a.rise-a.half,B],[peak,p.bottom+a.rise],[L-a.reach,p.bottom],[lc,endY]);
 }else if(bot){
  const h=s.bottom.half,end=L-h;
  endY=p.bottom-h;foot.push([end,B],[end,endY],[lc,endY]);
 }else if(plain)foot.push([lc,B]);
 else{
  const cut=Math.round(g.corner*.62);
  foot.push([lc+cut,B],[lc,B-cut]);endY=B-cut;
 }
 if(caps.startMid){
  const d=caps.startMid,y=p.middle,dx=L-lc;
  left.push([lc,y+d-dx],[L-d,y],[lc,y-d+dx]);endY=y-d+dx;
 }else if(caps.msq){
  const h=caps.msq,y=p.middle;
  left.push([lc,y+h],[L-h,y+h],[L-h,y-h],[lc,y-h]);endY=y-h;
 }
 if(top&&!g.badge)beginY=p.top+(g.origin.top.reach?g.origin.top.reach-(L-lc):s.top.half);
 if(contact&&r.label.enabled&&r.label.tip!=='none'&&(!m.kit||m.kit.starts.label==='auto'&&!plain&&r.label.tip==='solid')){
  const y=p.label,lip=clamp(Math.round(5*r.label.thickness),4,7);
  if(y-lip>beginY+6&&y+lip<endY-6)left.push([lc,y+lip],[lc-lip,y],[lc,y-lip]);
 }
 if(top&&!g.badge){
  left.push([lc,beginY]);
  if(!g.origin.top.reach)left.push([L-s.top.half,beginY]);
 }
 const points=[...roof,...right,...foot,...left];
 const unique=points.filter(([x,y],i)=>!i||Math.hypot(x-points[i-1][0],y-points[i-1][1])>.02);
 return {points:unique,P:P||right[0],Q:Q||right[1]};
}
// Non-structural hardware gets the remaining straight runs AFTER the outline
// is resolved. It may retreat or become unavailable, never move copy or
// create a new corner. An ornament is attached to a flat edge, not a pixel.
function decorationMounts(g){
 const {outline:v,topY:T,bottomY:B,gap,close}=g;
 const {left,right}=g.sides||{left:g.L-3,right:g.R+3};
 const o={left:left+.74*gap,right:right-.74*gap,spans:[]},runs=[];
 for(let i=0;i<v.length;i++){
   const [x,y]=v[i],[u,w]=v[(i+1)%v.length];
   if(Math.abs(y-w)<.05&&Math.abs(x-u)>=22){
     const lo=Math.min(x,u),hi=Math.max(x,u);
     runs.push({y,lo,hi});
   }
   if(Math.abs(x-u)>.05||Math.abs(y-w)<26)continue;
   const side=Math.abs(x-left)<.05?'left':Math.abs(x-right)<.05?'right':null;
   if(side){
    const a=Math.min(y,w)+8,b=Math.max(y,w)-8;
    if(b-a>9)o.spans.push({side,x:o[side],a,b});
   }
 }
 const ylo=runs.filter(q=>q.y<=T+.08).sort((a,b)=>a.lo-b.lo);
 const yhi=runs.filter(q=>q.y>=B-.08).sort((a,b)=>a.lo-b.lo);
 // Double-crowned assemblies use a short horizontal return tucked above
 // the lower crown. Its mounting track is still the nearest long baseline.
 if(!yhi.length&&g.twin)yhi.push(...runs.filter(q=>q.y>g.positions.bottom));
 for(const [code,r] of [['n',ylo],['s',yhi]]){
   if(!r.length)continue;
   const dy=gap*.52*(code==='n'?1:-1);
   for(const [side,seg,dir] of [['w',r[0],1],['e',r[r.length-1],-1]]){
     let x=dir===1?seg.lo+11:seg.hi-11;
     const y=seg.y+dy;
     if(close&&Math.abs(y-close.y)<24)x=Math.min(x,close.x-29);
     if(x<seg.lo+8||x>seg.hi-8)continue;
     if(dir<0&&o[code+'w']&&x-o[code+'w'].x<21)continue;
     o[code+side]={x,y};
   }
 }
 return o;
}
function decorations(a){
 const {m,g,c}=a,k=m.kit,M=g.mounts,ink=k.trimColor||c.accent;
 let art='';
 if(k.trim!=='none'&&M.spans.length){
  let run='';
  for(const {side,x,a:lo,b:hi} of M.spans){
   const d=side==='left'?1:-1,step=Math.min(5,(hi-lo)/4);
   const outline=k.trim==='brackets'?[[x+step*d,lo],[x,lo+step],[x,hi-step],[x+step*d,hi]]:[[x,lo],[x,hi]];
   const track=pts(outline);
   run+=line(track,mix(c.body,'#060914',.4),2.4,'stroke-opacity=".73"')+
        line(track,ink,1.32,'stroke-opacity=".94"');
   if(k.trim==='sides')run+=path(dm(x,lo,2.5)+dm(x,hi,2.5),mix(ink,c.rim,.34));
  }
  art+=group('data-part="trim" data-trim="'+k.trim+'"',run);
 }
 for(const key of ['nw','ne','sw','se']){
   const mark=k.corners[key],p=M[key];if(!p||mark==='none')continue;
   const stem=mark==='diamond'?ring(0,0,3.7,1.66,ink)+line('M-8 0H-5M5 0H8',c.rim,1.25):
    mark==='chip'?path('M-8 -3.1H-.6L-6.8 3.1H-8Z',ink)+path('M-4.2 3.1L2 -3.1H6.3L.1 3.1Z',mix(ink,c.rim,.31)):
    path('M-6.8 -3.2H-3.3L0 0L-3.3 3.2H-6.8L-3.5 0ZM-.3 -3.2H3.2L6.5 0L3.2 3.2H-.3L3 0Z',ink);
   art+=group('data-part="'+key+'" data-mark="'+mark+'" transform="translate('+n(p.x)+' '+n(p.y)+') scale('+(key[1]==='e'?-1:1)+' '+(key[0]==='s'?-1:1)+')"',stem);
 }
 return group('data-layer="ornaments"',art);
}

function panelShell(a){
 return surface(a,{points:a.g.outline,gap:a.g.gap,key:'window',kind:'panel',beds:a.beds});
}
function category(a,x,y,r=44,s=1){
 const {m,c}=a;
 const stroke=m.theme==='violet'?'#d881d5':mix(c.accent,c.rail,.3);
 const drawing=path(dm(0,0,r+2),c.shell,'fill-opacity=".97"')+ring(0,0,r,r*.81,stroke)+line(dm(0,0,r),c.rim,.94,'stroke-opacity=".6"')+
    line(dm(0,0,r*.79),c.shadow,1.06)+symbol(a,m.icon,r*.78);
 return group('data-role="badge" transform="translate('+n(x)+' '+n(y)+') scale('+n(s)+')"',drawing);
}
function buttonAddress(a,k,b){
 if(!a.interactive||a.baseOnly)return '';
 const row=k==='row-index'?a.m.rows[b]:null;
 const txt=row?[row.label,row.value].filter(Boolean).join('，'):b?a.m.actionRight:a.m.actionLeft;
 return ' data-'+k+'="'+b+'" data-word-choice="" role="button" tabindex="0" aria-pressed="'+(a.m.selected===b)+'" aria-label="'+esc(txt||String(b+1))+'" style="cursor:pointer;--lh-hover:'+choicePaint(a).hover+'"';
}
// Text, angular marks and pointer feedback share one resolved piece of metal.
// Only this resolver uses lightness compensation; the dark stop fill is never
// "corrected" away from the actual channel. Its bevel stays separately lit.
function panelPigment(m,c,key){
 const override=m.rails[key].color||hex(m.kit?.accent);
 if(override)return override;
 if(m.layout==='contact'&&(m.theme==='violet'||m.theme==='green')){
   const v=m.theme==='violet';
   return key==='label'?(v?'#ad73af':'#6fcb94'):key==='top'?(v?'#d58ce0':'#79e6b1'):(v?'#a43b9d':'#18a555');
 }
 return key==='label'?mix(c.text,c.accent,.59):c.rail;
}
function choiceTints(rail,body){
 const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const lum=rgb=>rgb.reduce((s,x,i)=>s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
 const rgb=channels(rail),lo=Math.min(...rgb),hi=Math.max(...rgb),range=hi-lo;
 const hue=rgb.map(x=>(x-lo)/(range||1));
 // A warm oxide rail needs a trace of ochre, not pink, in the reflected ink.
 const copper=hue[0]===1&&hue[2]===0&&hue[1]>.05&&hue[1]<.64;
 const saturation=Math.min(copper?.55:.7,range*4,.08+.875*range/Math.max(.001,1-Math.abs(hi+lo-1)));
 if(copper)hue[1]+=(.64-hue[1])*.46;
 const sample=l=>hue.map(x=>l+(2*x-1)*saturation*Math.min(l,1-l));
 const swatch=l=>'#'+sample(l).map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('');
 const floor=lum(channels(body)),light=floor>.18;
 const contrast=l=>light?(floor+.05)/(lum(sample(l))+.05):(lum(sample(l))+.05)/(floor+.05);
 let peak=light?.32:.46;
 for(let i=0;i<54&&contrast(peak)<(light?3.35:4.55);i++)peak=clamp(peak+(light?-.01:.01),.04,.93);
 const ink=swatch(light?peak*.46:peak),hover=swatch(light?peak:peak+(.976-peak)*.605);
 return {ink,selected:ink,hover,edge:swatch(light?.08:.85)};
}
function choicePaint(a){
 if(a.choicePaint)return a.choicePaint;
 const {m,c}=a,r=m.rails,panel=m.kind==='PANEL',menu=m.kind==='MENU';
 // Buttons sit by the lower rail; labels follow the main rail. An explicitly
 // repainted, enabled rail takes precedence, never a dormant or hidden one.
 const order=(panel?['bottom','middle','top','label']:['top','bottom']).filter(k=>r[k].enabled);
 const source=order.find(k=>!!r[k].color)||order[0]||'theme',track=r[source];
 const custom=hex(m.kit?.accent),base=panel&&track?panelPigment(m,c,source):track?.color||custom||c.rail;
 let rail=tone(base,track?.tone??1),cue=railDepth(rail,track?.profile||'channel');
 if(menu&&root.LHemblems?.commandTrack){
   const metal=root.LHemblems.commandTrack(a,helpers,source);
   rail=metal.color;cue=metal.profile==='channel'?metal.shade:rail;
 }
 const tints=choiceTints(rail,menu?m.shellColor||c.shell:m.bodyColor||c.body);
 return a.choicePaint=Object.freeze({source,rail,cue,...tints});
}
function selection(input){
 const m=normalize(input),c=colors(m.theme,m);
 return choicePaint({m,c});
}
function cueBevel(a){
 return ' stroke="'+choicePaint(a).edge+'" stroke-width="1.28" stroke-opacity=".75" stroke-linejoin="round" paint-order="stroke fill"';
}
// Word brackets always use the same measured ink run as the SVG, never the
// hit rectangle. Long or wrapped text gets one pair around the longest run.
function wordInk(a,b,role,color,tracking=0,opt={}){
 // An authored mark replaces the fixed label stops, not selection. Its
 // state cue follows the same outer slope, instead of stacking two arrows.
 if(b.mark&&role==='entry-label')return textBox(a,b,role,color,tracking);
 if(b.mark&&opt.permanent)opt={...opt,permanent:null};
 const bounds={},ink=opt.on?choicePaint(a).ink:color;
 const text=textBox(a,b,role,ink,tracking,{bounds,inheritInk:opt.inheritInk,markHost:opt.markHost});
 if(a.baseOnly||!Number.isFinite(bounds.l)||(!opt.on&&!opt.permanent&&!a.interactive))return text;
 // The menu's long names use the free return below the end diamond; the
 // baseline, advances and hot area must not shift when a command is picked.
 const crowded=Number.isFinite(opt.stop)&&bounds.r+18>opt.stop;
 const size=crowded?5.35:clamp(b.font*.402,4.4,opt.max||9.6);
 const gap=crowded?1.95:clamp(.16*b.font,2.7,5);
 const cy=crowded?opt.axis+Math.max(0,bounds.r+gap+size*1.39+2.7-opt.stop):b.y+b.h/2;
 const col=opt.on?choicePaint(a).cue:opt.permanent||choicePaint(a).hover;
 const mark=(x,dir)=>poly([[x,cy-size*.62],[x+dir*size*.64,cy],[x,cy+size*.62],
   [x+dir*size*.38,cy+size],[x+dir*size*1.39,cy],[x+dir*size*.38,cy-size]]);
 const d=(bounds.left?poly(bounds.left):mark(bounds.l-gap,-1))+(bounds.right?poly(bounds.right):mark(bounds.r+gap,1));
 const hint=opt.on||opt.permanent?'':' data-word-hint="" opacity="0"';
 const attr='data-role="'+(opt.on?'word-stops':opt.permanent?'label-stops':'word-preview')+'" data-word-cue="" pointer-events="none"'+hint;
 return group(attr,path(d,col,opt.on?cueBevel(a):''))+text;
}
function entryCopy(a,it){
 if(a.baseOnly)return '';
 if(it.role==='entry-label')return wordInk(a,it.b,it.role,mix(a.c.text,a.c.accent,.15),0,{permanent:mix(a.c.accent,'#68f7db',.26)});
 const rule=it.rule?line(pts(it.rule),mix(a.c.text,a.c.rim,.45),1.15,'data-role="entry-rule" stroke-opacity=".64"'):'';
 return textBox(a,it.b,it.role,mix(a.c.text,a.c.rim,.31))+rule;
}
function actionButton(a,item){
 const {m,c,g}=a,{x,y,h,w,b,id}=item;
 const on=m.selected===id&&!a.baseOnly,off=m.selected!==-1&&!on;
 const ink=on?choicePaint(a).ink:off?mix(c.text,c.body,.11):c.text;
 const bounds={},label=textBox(a,b,'button',ink,Math.min(1.8,b.font*.067),{bounds});
 // These small neutral sleeves belong to the command itself in both states.
 // Only the text and its two arrowheads change on selection, not the plate.
 const run=Number.isFinite(bounds.l)?bounds.r-bounds.l:Math.max(0,...b.lines.map(q=>len(q,b.font,b.family)));
 const tall=g.stacked,slim=g.contact;
 const hh=Math.min(h/2-2,b.h/2+(tall?3.3:slim?1:1.6)),cut=Math.min(hh*.57,tall?12:slim?7:8.7);
 const pad=tall?10.5:slim?6:8.5;
 const hw=Math.min(w/2-pad,Math.max(g.paired?30:slim?29:0,run/2+cut+3));
 const l=x-hw,r=x+hw;
 const frame=poly([[l,y],[l+cut,y-hh],[r-cut,y-hh],[r,y],[r-cut,y+hh],[l+cut,y+hh]]);
 const d=Math.min(tall?11.5:slim?6.9:8.8,hh*.76),sw=Math.min(pad*.43,d*.43);
 const cue=(u,sign)=>poly([[u,y-d],[u+sign*d*.64,y],[u,y+d],[u-sign*sw*.91,y+d*.8],[u+sign*(d*.64-sw),y],[u-sign*sw*.91,y-d*.8]]);
 const tip=cue(l-1.9,-1)+cue(r+1.9,1);
 const col=on?choicePaint(a).cue:mix(c.tip,c.text,.58);
 const base=line(frame,mix(c.text,c.rim,.4),tall?1.55:1.21,'data-role="action-sleeve" stroke-opacity=".57"');
 const points=path(tip,col,'data-role="action-stops" data-word-cue=""'+(on?cueBevel(a):''));
 const target=a.interactive&&!a.baseOnly?'<rect x="'+n(x-w/2)+'" y="'+n(y-h/2)+'" width="'+n(w)+'" height="'+n(h)+'" fill="transparent" pointer-events="all"/>':'';
 return group('data-role="action"'+buttonAddress(a,'choice',id),base+points+label+target);
}
function panelWindow(a){
 const {m,g,c,t}=a,r=m.rails,p=g.positions,{x,y}=g.anchor,zoom=m.kit?.media?.mode==='zoom';
 const axial=r.middle.enabled&&!r.top.enabled&&!g.heading,ctr=(g.L+g.R)/2;
 const birth=axial?phase(t,.001,.033):phase(t,.008,.103),extend=phase(t,.062,.248),unfold=phase(t,.163,.372),appear=phase(t,.228,.395);
 if(birth<=0)return '';
 const first=r.top.enabled?'top':r.middle.enabled?'middle':r.bottom.enabled?'bottom':null;
 const rise=phase(t,.052,.193);
 function draw(key){
  if(!r[key].enabled)return '';
  const mid=key==='middle',label=key==='label',top=key==='top';
  const base=key===first?extend:top?extend:label?phase(t,.218,.376):mid?phase(t,.16,.355):phase(t,.286,.484);
  const axis=p[key],weight=label?2.1:mid?7.35:g.weight,left=label||mid?'terminal':'fold';
  const end=label?g.L+(g.R-g.L)*r.label.length/100:top&&m.close?g.R-(g.twin?25:g.socket.top.retreat):g.R;
  const col=panelPigment(m,c,key);
  const foldColor=g.contact?m.theme==='violet'?'#b0224b':'#00baa6':g.twin?'#ffe56a':mix(c.tip,c.accent,.65);
  if(!axial&&base===0)return '';
  const q=key==='bottom'?{...r[key],bottom:true}:r[key];
  const strokeLeft=label&&!g.contact?g.title.x:g.L;
  const labelEnd=m.badgeSlot?g.photo.x-13:g.R-1;
  const radius=mid&&axial?Math.min((g.R-g.L)/2,(g.R-g.L)/2*(.21+.79*phase(t,.015,.169))):0;
  const port=g.ports?.[key];
  const xLeft=mid&&axial?ctr-radius:port?port.x:strokeLeft,xRight=mid&&axial?ctr+radius:port?port.end:label?Math.min(labelEnd,strokeLeft+(g.R-strokeLeft)*(r.label.length/100)):end;
  const skin=zoom?{...a,c:{...a.c,tip:m.kit.trimColor||'#eae8a0'}}:g.contact?{...a,c:{...a.c,tip:m.theme==='violet'?'#f4dbff':c.tip}}:a;
  const s=rail(skin,{key,q,x:xLeft,y:axis,end:xRight,w:weight,left,startTip:port?.start,twin:!!g.twin&&(top||key==='bottom'),limit:!(mid&&axial)&&base<1?'in-'+key:null,style:mid||label?'normal':g.style,tipWidth:label?4.75*q.thickness:zoom&&!mid&&!g.twin?weight*q.thickness*.76:0,foldInset:(port?.foldX??g.anchorX)-g.L,soft:g.contact&&top?.45:.16,bareFold:key==='bottom'&&(g.contact||zoom),ink:r[key].color||col,foldColor:zoom?c.accent:foldColor,pulse:mid?activePulse(a):0});
  if(skin!==a)a.defs=skin.defs;
  if(mid&&axial)return s;
  return base<1?clipRect(a,'in-'+key,0,0,g.L+10+(g.width-g.L)*base,g.height,s):s;
 }
 const strokes=draw('top')+draw('middle')+draw('label')+draw('bottom');
 let surface=panelShell(a)+(m.kit?decorations(a):'');
 if(axial&&rise<1)surface=clipRect(a,'body-in',ctr-g.width*rise/2,0,g.width*rise,g.height,surface);
 else if(!axial&&unfold<1)surface=clipRect(a,'body-in',0,Math.max(0,y-g.height*unfold),g.width,Math.min(g.height,y+g.height*unfold),surface);
 let art=fade(axial?rise:phase(t,.138,.284),surface);
 art+=strokes;
 let mark='';
 if(g.badge)mark=category(a,g.anchorX,p.top-23,48,birth);
 else if(m.icon==='fold'&&!r.top.enabled)mark=shift(g.anchorX,p.top-14,symbol(a,'fold',32));
 else if(axial&&(!m.kit||m.kit.frame==='cut'&&m.kit.corners.nw==='none')){
   const edge=tone(r.middle.color||c.rail,r.middle.tone);
   mark=shift(ctr-(g.R-g.L)/2*(.21+.79*phase(t,.015,.169))-10,g.topY-2,group('data-role="corner-chip" transform="scale('+n(g.corner/25)+')"',path('M0 0H13L0 13Z',c.tip)+path('M0 15L15 0H20L0 20Z',edge)));
 }
 else if(extend<.96){
  const q=r[first]||r.top,ink=q.color||c.accent;
  mark=fade(1-phase(extend,.55,.96),transform(x,y,birth,birth,ring(x,y,16,8,ink)));
 }
 art+=mark;
 const title=m.template==='progress'?textBox(a,g.title,'heading',m.kit?.textColor||'#ffde86',2):textBox(a,g.title,'heading',c.text,g.contact?7:1.8);
 const expose=phase(t,.064,.192);
 art+=axial?fade(expose,transform(ctr,g.title.y,.38+.62*expose,1,title)):fade(phase(t,.122,.282),shift((1-extend)*-10,0,title));
 let copy='';
 for(const it of g.bodyItems){
  const color=it.role==='entry-label'?mix(c.accent,c.text,.37):it.role==='subtitle'?mix(c.text,c.accent,.23):c.text;
  copy+=it.marked?entryCopy(a,it):textBox(a,it.b,it.role,color);
 }
 if(!a.baseOnly&&m.badgeSlot&&m.portrait){
  const {x:px,y:py,size:k}=g.photo;
  copy+='<image data-role="portrait" x="'+n(px)+'" y="'+n(py)+'" width="'+n(k)+'" height="'+n(k)+'" preserveAspectRatio="xMidYMid meet" href="'+m.portrait+'" xlink:href="'+m.portrait+'"/>';
 }
 if(!a.baseOnly&&g.photoCaption){
  copy+=textBox(a,g.photoCaption,'caption',c.accent);
 }
 art+=axial?fade(expose,transform(ctr,g.title.y,.38+.62*expose,1,copy)):fade(appear,shift(0,-11*(1-appear),copy));
 art+=fade(phase(t,.306,.501),g.buttons.map(b=>actionButton(a,b)).join(''));
 if(g.close)art+=fade(axial?phase(t,.155,.213):phase(t,.188,.33),dismiss(a));
 return fade(birth,art);
}
function cardRail(a,pos,f,lower,caps,bright){
 const {m,g,c}=a,{x}=g.anchor,key=lower?'bottom':'top',q=m.rails[key];
 const openLeft=g.badge&&!lower,variant=m.rowStyle==='census';
 const stop=n(x+27+(g.e-x-27)*f);
 const edited={...q,bottom:lower,fold:openLeft&&q.fold==='both'||(!lower&&m.icon==='none'&&q.fold==='both')?'up':q.fold};

 const leftArrow=edited.fold!=='flat';
 const spec={key,q:edited,x:x-20,y:pos,end:stop,w:8.4,left:'fold',foldInset:20,style:'card',openLeft,terminal:caps,
  bright,ink:q.color||c.rail,foldColor:mix(c.accent,'#6ef9ff',bright),soft:.18};
 let art='';
 if(f>0)art+=rail(a,spec);
 else if(leftArrow){
  art+=ring(x,pos+9.6,15.4,7.25,mix(c.accent,'#6ef9ff',bright),'data-role="origin"');
  if(!lower&&!openLeft)art+=line(pts([[x-18,pos],[x,pos-18],[x+18,pos]]),mix(c.rail,'#6ef9ff',bright),8);
  if(!lower)art+=fade(caps,ring(x+27,pos,10.6,4.4,c.rail));
 }
 return group('data-role="'+(lower?'lower':'upper')+'" data-axis="'+n(pos)+'" data-stop="'+n(stop)+'"',art);
}
function badge(a,show,bright){
 const {m,c,g}=a,{x,y}=g.icon;
 if(g.badge)return category(a,x,y,55,show);
 if(m.icon==='none'||m.rails.top.fold!=='both')return '';
 // The secondary chevron is drawn by the rail once extended, here only the birth.
 return '';
}
function extendedRows(g,m){
 const body=g.body,x=body.left+16,right=body.right-15,rows=[];
 let y=body.y+7;
 for(const [i,row] of m.rows.entries()){
   const w=right-x,side=m.rowStyle==='friends',equip=m.rowStyle==='equipment',count=m.rowStyle==='census',recipe=m.rowStyle==='recipe';
   const skill=m.rowStyle==='skills';
   const label=markBox(m,i,row.label,x+(count?14:skill?63:recipe?14:4),y+7,w-(count?28:skill?69:equip?57:recipe?28:8),count?19:side?26:recipe?28:24,count?14:16,recipe?'center':'left',count?sans:serif,1.23);
   const heading=side&&row.value.includes('/')?row.value.split('/').map(s=>s.trim()):null;
   const lead=heading?box(heading.shift(),x+5,y+7,w*.57-10,15,12,'left',sans,1.22):null;
   const text=skill?'CAST TIME':recipe?'':heading?heading.join(' / '):row.value;
   const value=box(text,x+(skill?53:lead?w*.57:5),y+7,skill?w-58:lead?w*.43-6:w-10,count?43:skill?12:equip?14:15,count?22:12,count?'center':side?'right':'left',count?serif:sans,1.25);
   const valH=Math.max(value.h,lead?.h??0);
   const pair=skill||row.value&&!recipe,h=Math.ceil(label.h+(pair?valH+5:0)+(count?15:recipe?38:skill?27:22));
   if(pair){
     if(equip||side){label.y+=valH+4;}
     else value.y+=label.h+4;
   }else center(label,y,h);
   rows.push({y,h,label,value,lead,special:true,section:false});y+=h;
 }
 const stop=Math.max(body.y+50,y+9),pad=m.rowStyle==='equipment'?27:0;
 const bottom=stop+21+pad+m.rails.bottom.offset,delta=bottom-g.bottom;
 g.body.end=stop+pad;g.rows=rows;g.bottom=bottom;g.height+=delta;
 g.footer.y+=delta;
 if(!m.footer)g.footDepth=39;
 return g;
}
function listDecor(a,r,i){
 const {m,c,g}=a,{left:l,right:v}=g.body;
 const centerY=r.y+r.h/2,selected=m.selected===i;
 let art='';
 if(i>0&&m.rowStyle!=='census'){
   const lineY=r.y-1;
   art+=line('M'+l+' '+lineY+'H'+v,mix(c.tip,c.accent,.42),1.52,'opacity=".8"')+path(dm(l,lineY,5)+dm(v,lineY,5),c.accent);
   if(m.rowStyle==='recipe')art+=shift((l+v)/2,lineY,ring(0,0,7,3,c.tip)+line('M-6 -10 0 -14 6 -10 M-6 10 0 14 6 10',c.tip,1.6));
 }
 if(m.rowStyle==='friends'){
  for(const dir of [-1,1])art+=shift(dir<0?l:v,centerY,group('transform="scale('+dir+' 1)"',line('M0 -17 0 -11 8 0 0 11 0 17',c.accent,3)+path('M10-4 15 0 10 4Z',c.tip)));
 }
 if(m.rowStyle==='recipe'){
  const x=l+13,y=r.y+9,w=v-l-26,h=r.h-18;
  art+=path(poly([[x,y+9],[x+9,y],[x+w-9,y],[x+w,y+9],[x+w,y+h],[x,y+h]]),c.shell,'fill-opacity=".72"');
 }
 if(m.rowStyle==='skills'){
  const u=String(m.rows[i].value).match(/(\d+)\s*\/\s*(\d+)/),f=u?clamp(+u[1]/Math.max(1,+u[2])):.66;
  const y=r.y+r.h-10;
  art+=line('M'+(l+69)+' '+y+'H'+(v-19),c.shadow,4.3)+line('M'+(l+69)+' '+y+'h'+n((v-l-88)*f),mix(c.tip,'#beff64',.73),3.1);
  if(!a.baseOnly){
   const tint=['#6698ba','#933f67','#3f978d','#b27c31'][i%4];
   const tile=poly([[-19,-13],[-13,-19],[15,-19],[19,-15],[19,13],[13,19],[-15,19],[-19,15]]);
   const sigil=['M0 -12L10 -8V3L0 13 -10 3V-8ZM0 -8V7L6 1V-5Z','M0-13L3-3 13 0 3 3 0 13 -3 3 -13 0 -3 -3Z','M-12 9L-9-5 -4-2 0-12 5-2 10-5 12 9Z','M-14 4L-5-6 14-12 6-6 -4 8Z'][i%4];
   art+=shift(l+39,centerY,path(tile,tint)+line(tile,c.tip,1.3,'opacity=".73"')+path(sigil,c.text,'fill-rule="evenodd"'));
  }
 }
 if(m.rowStyle==='census'&&!selected&&!r.label.mark){
  const used=Math.max(...r.label.lines.map(s=>len(s,r.label.font,r.label.family)));
  art+=path(dm(r.label.x-9,r.label.y+r.label.h/2,5)+dm(r.label.x+used+8,r.label.y+r.label.h/2,5),c.accent);
 }
 if(m.rowStyle==='equipment'&&!a.baseOnly){
  art+=shift(v-32,r.label.y+r.label.h/2,line('M-14 0L-9 -6H10L15 0 10 6H-9Z',c.accent,1.15)+path(dm(-6,0,1.5)+dm(0,0,1.5)+dm(6,0,1.5),c.tip));
 }
 if(m.rowStyle==='equipment'&&i===g.rows.length-1){
  art+=textBox(a,box('〈 前へ　・　次へ 〉',l+12,r.y+r.h+1,v-l-24,13,11,'right',sans),'pager',c.tip);
 }
 if(r.lead)art+=textBox(a,r.lead,'guild',mix(c.tip,c.text,.46));
 art+=wordInk(a,r.label,'label',c.text,0,{on:selected})+textBox(a,r.value,'value',selected?choicePaint(a).ink:m.rowStyle==='census'?c.text:mix(c.text,c.accent,.25));
 return art;
}
function chooseRow(a,r,i,body){
 const {m,g}=a,l=g.body.left+1,v=g.body.right-1;
 const hit=a.interactive&&!a.baseOnly?'<rect x="'+n(l)+'" y="'+n(r.y)+'" width="'+n(v-l)+'" height="'+n(r.h)+'" fill="transparent" pointer-events="all"/>':'';
 return group('data-row="'+i+'" data-kind="'+m.rows[i].type+'"'+buttonAddress(a,'row-index',i),body+hit);
}
function signalLayout(m){
 const W=m.width,q=m.rails.top,sys=m.tagStyle==='system';
 const phone=!sys&&['ring','connect'].includes(m.overlay),map=!phone&&m.tagStyle==='map';
 const split=!!m.subtitle&&!phone&&!sys&&!map;
 const x=sys?54:46,r=40,gap=sys?6:7;
 const ext=tipSize(q,8*q.thickness,'card').reach;
 const tip=W-(sys?15:map?13:9),e=tip-Math.max(map?13:19,Math.ceil(ext)+8);
 const start=sys?92:phone?82:map?x+31:x+38;
 const phoneScale=clamp((W-68)/320,.72,1),phoneX=e-(m.close?69:49)*phoneScale;
 const end=sys?W-110:phone?phoneX-114*phoneScale:map?tip-(m.close?54:31):e-(m.close?39:27);
 const width=Math.max(30,end-start),slash=clamp(width*.061,15,24);
 const lhs=len(m.title,1),rhs=len(m.subtitle,1);
 const titleWidth=split?(width-slash)*clamp(lhs/Math.max(1,lhs+rhs),.30,.67):width;
 const titleSize=split?Math.max(15,Math.min(30,(titleWidth-3)/Math.max(1,lhs),(width-titleWidth-slash-3)/Math.max(1,rhs))):29;
 const title=markBox(m,'title',m.title,start,0,titleWidth,map?19.5:phone?38:sys?40:titleSize,14,sys?'center':'left',phone?sans:serif);
 const sub=markBox(m,'subtitle',m.subtitle,split?start+titleWidth+slash:map?start+27:start,0,split?width-titleWidth-slash:map?tip-start-67:width,map?27:titleSize,14,'left');
 const bandH=Math.ceil(map?Math.max(50,title.h+19):sys?Math.max(85,title.h+24):Math.max(phone?78:54,Math.max(title.h,split?sub.h:0)+17));
 const T=phone?83:sys?19:map?14:11,y=T+bandH+(sys?0:q.offset);
 center(title,T+(map?0:sys?0:1),bandH-(map?5:sys?0:7));center(sub,T+1,bandH-7);
 const low=map?y+Math.max(52,Math.ceil(sub.h)+17):y;
 if(map)center(sub,y+1,low-y-2);
 const footer=box(sys?'':m.footer,map?x+60:x+20,low+6,tip-x-(map?107:88),map?17:16,11,map?'right':'left',sans);
 const depth=Math.max(32,Math.ceil(footer.h)+11);
 const span=Math.max(0,...footer.lines.map(s=>len(s,footer.font,sans)));
 const tab=!m.footer||sys?0:Math.min(tip-x-(map?71:67),Math.max(map?W*.355:96,span+(map?62:35)));
 const cy=T+bandH/2;
 let upper,right,lower;
 if(sys){
   const radius=49,clampTop=T-5,clampBottom=y+5,cut=32,tail=37;
   upper=[[x-radius,cy],[x-7,cy-42],[x-7,cy-49],[x+6,cy-49],[x+6,cy-43],[x+14,cy-35],
          [x+14,T+10],[x+29,T-5]].filter((v,i)=>i!==6||cy-35>T+10);
   right=[[tip-cut,clampTop],[tip,T-5+cut],[tip,clampBottom-tail],[tip-tail,clampBottom]];
   lower=[[x+29,clampBottom],...(cy+35<y-10?[[x+14,y-10]]:[]),[x+14,cy+35],[x+6,cy+43],[x+6,cy+49],[x-7,cy+49],[x-7,cy+42]];
 }else{
   const rise=Math.min(53,y-T);
   upper=[[x-r,y],[x-r+rise,y-rise],...(y-T>rise?[[x-r+rise,T+9],[x-r+rise+9,T]]:[])];
   if(y-T>rise&&y-T-rise<12)upper.splice(1,3,[x-r+y-T,T]);
   right=turnTop(tip,y,T,map?40:66);
   if(map){
    const h=low-y,bend=Math.min(55,h),Y=low+14,extra=depth-14;
    const join=tip-tab;
    lower=tab?[[tip,low+4],[tip-depth+4,low+depth],[join,low+depth],[join-extra,Y]]:[[tip,low-3],[tip-17,Y]];
    lower.push([x-r+bend+14,Y],...(h>bend+.1?[[x-r+bend,low],[x-r+bend,y+bend]]:[]),[x-r,y]);
   }else lower=hem({x,r,y,tip,tail:Math.max(22,Math.ceil(ext)+2),base:16,depth,tab});
 }
 const outline=[...upper,...right,...lower];
 const close=m.close?midClose(right[0],right[1],sys?12:map?11.5:12,gap):null;
 const H=Math.ceil(sys?y+17:low+Math.max(40,depth+8)+7);
 return {kind:'ITEM',width:W,height:H,scale:1,anchor:{x,y},close,gap,tip,outline,low,T,cy,
   title,sub,footer,sys,map,phone,phoneX,phoneScale,split,e,ext,bandH,short:true,rows:[],icon:{x,y:cy,r:36}};
}
function phoneOverlay(a){
 const {m,c,g}=a,connect=m.overlay==='connect',accent=m.theme==='violet'?'#ff71ef':'#7ef84e',lighter=m.theme==='violet'?'#f5ceff':'#cafb72';
 const x=g.phoneX,y=g.anchor.y-34;
 let art=path('M-31 17L-23 -17H23L31 17 24 25H-24Z',accent)+path(dm(-17,-15,6)+dm(17,-15,6),c.accent)+
    line('M-30 19L-24 25H24L30 19',c.rail,4)+
    '<circle r="12.5" fill="'+lighter+'" stroke="'+c.shell+'" stroke-width="4.8"/>'+line('M9 9L17 16',c.shell,4.6);
 art+=clipRect(a,'phone-shine',-28,-20,56,40,fade(.3,line('M-21 -8H22',lighter,10)));
 const handset=path('M-37 8Q-44 -15 0 -17Q44 -15 37 8L23 9 20 3Q10 -2 0 -2Q-10 -2 -20 3L-23 9Z',accent)+
   line('M-36 2Q-36 -12 0 -14Q36 -12 36 2',lighter,1.5,'opacity=".8"')+ring(0,-14,4.8,2.2,c.accent);
 art+=group('data-role="handset" transform="'+phoneTransform(m,a.phase)+'"',handset);
 if(connect){
  let dots='';
  for(let i=0;i<16;i++){
   const s=i/16*Math.PI*2;
   dots+='<circle cx="'+n(64*Math.cos(s))+'" cy="'+n(64*Math.sin(s))+'" r="'+n(2+i%3*.48)+'" fill="'+(i%2===0?c.accent:lighter)+'" opacity=".92"/>';
  }
  art+=group('data-role="orbit" transform="rotate('+n((a.phase*85)%360)+')"',dots+softInk(a,'halo',2.25,dots));
 }else for(let i=0;i<3;i++)art+=group('data-chase="'+i+'" opacity="'+n(chase(i,a.phase))+'" transform="translate('+(-103+i*16)+' 0)"',line('M0 -14L14 0 0 14',i===2?'#83ffd9':c.tip,5.4));
 return shift(x,y,group('transform="scale('+n(g.phoneScale)+')"',art));
}
const chase=(i,t)=>.21+.78*Math.pow(.5+.5*Math.cos(t*2*Math.PI/.612-i*2*Math.PI/3),1.7);
function phoneTransform(m,t){
 const ring=m.overlay==='ring',phase=t*2*Math.PI/.204;
 return 'translate(0 '+n(ring?-59-10*Math.sin(phase):-28)+') rotate('+n(ring?13*Math.cos(phase):0)+')';
}
function phoneTick(el,m,t){
 if(!el)return;
 const handset=el.querySelector('[data-role=handset]'),orbit=el.querySelector('[data-role=orbit]');
 if(handset)handset.setAttribute('transform',phoneTransform(m,t));
 if(orbit)orbit.setAttribute('transform','rotate('+n(t*85%360)+')');
 for(const v of el.querySelectorAll('[data-chase]'))v.setAttribute('opacity',n(chase(+v.dataset.chase,t)));
}
// The contact, map and settings switch are not flattened replicas of scenes.
// The locator is the same upper-left elbow as a compact signal continued
// around a second line. System buttons instead use a nested, interlaced clasp.
function clasp(a,show){
 const {m,c,g}=a,q=m.rails.top,x=g.anchor.x,y=g.cy;
 if(m.icon&&m.icon!=='fold'&&m.icon!=='none')return category(a,x,y,39,show);
 if(m.icon==='none')return '';
 const green=m.theme==='green',main=tone(q.color||c.rail,q.tone),light=green?mix(main,'#acffb8',.71):mix(main,c.text,.61);
 const gold=green?'#f6ffc0':c.tip;
 const loop=(d,color,k=4)=>line(d,mix(c.shadow,c.shell,.5),k+2.9)+line(d,mix(color,'#ffffff',.18),k+1.1)+line(d,color,k);
 const base='M-41 0L0-41 24-17 7 0 24 17 0 41Z';
 const pale='M9 -23L-14 0 9 23 14 18 12 15 12-15 15-18Z';
 let mark=path(base,c.shell,'opacity=".80"')+path(pale,gold,'opacity=".78"');
 mark+=loop('M9-15L-6 0 9 15 M7-26L-19 0 7 26 M16-20L1-35 -32 0 1 35 16 20',gold,3.8);
 // Open centre knot. The long diagonal crosses in front on the upper half and
 // beneath the ivory pair on the lower, with a dark 1.4-unit separation.
 mark+=loop('M-21-21L0-42 24-18 M-21 21L0 42 24 18',light,4.5);
 mark+=loop('M-42 0L-21-21 1 0-21 21Z',main,4.6);
 mark+=loop('M-37 1L-21 17 -5 1 M-22-22L0-44 24-20',light,3.45);
 mark+=path('M-45-3H-40V3H-45ZM-3-45H3V-41H-3Z M-3 41H3V45H-3Z',light);
 return group('data-role="badge" transform="translate('+n(x)+' '+n(y)+') scale('+n(show)+')"',mark);
}
function systemFrame(a,show){
 const {m,c,g}=a,{x,y}=g.anchor,q=m.rails.top;
 const w=5.65*q.thickness,base=tone(q.color||c.rail,q.tone);
 const light=m.theme==='green'?mix(base,'#45ff90',.55):mix(base,c.text,.32),dark=m.theme==='green'?mix(base,'#16c633',.28):mix(base,c.shell,.16);
 const gradientKey=gradient(a,'system-track',[light,base,dark],true);
 const [u,v]=[g.T+3,y-3],right=g.tip-8;
 const points=[[x+9,u+17],[x+26,u],[right-27,u],[right,u+27],[right,v-32],[right-32,v],[x+26,v],[x+9,v-17]];
 a.beds.push({key:'top',w,d:pts(points),nodes:[[x,g.cy,32]]});
 const d=pts(points),railArt=ribbon(a,d,q,base,w,'top')+fade(.53,line(d,gradientKey,w*.96));
 const masked=q.profile==='hollow'?group('mask="url(#'+a.id+'-open-top)"',railArt):railArt;
 return group('data-rail="top" data-profile="'+q.profile+'" data-axis="'+u+'"',masked)+clasp(a,show);
}
function blockedSign(a,amount=1){
 const {m,c,g}=a;
 const color='#ffdddd',dark='#c41931',red='#ff2b3f',shine='#fff8e2';
 const lines='<circle r="22.5" fill="none" stroke="'+red+'" stroke-width="5.7"/>'+line('M-15 16L15 -16',red,6.8);
 const trace='<circle r="24.8" fill="none" stroke="'+color+'" stroke-width="1.35"/>'+
    '<circle r="20" fill="none" stroke="'+shine+'" stroke-width="1.3"/>'+
    line('M-16.7 13.8L12.2 -16.9 M-11.8 17.2L16.6 -13.2',shine,1.55);
 const glow=softInk(a,'denied',3.4,lines+trace);
 const face=path('M0-26A26 26 0 1 1-.01-26Z',dark,'opacity=".13"')+lines+glow+trace;
 const symbol=group('data-role="denial-mark" transform="translate('+n(g.tip-54)+' '+n(g.cy)+') scale('+n(.88+.12*amount)+')"',face);
 return fade(amount,symbol);
}
function locatorTrack(a,body,label){
 const {m,g,c}=a,{x,y}=g.anchor,q=m.rails.top;
 const W=8*q.thickness,u=Math.min(21,Math.max(17,W*2.3)),lower=g.low;
 const extent=tipSize(q,W,'card'),X=g.tip-Math.ceil(Math.max(13,extent.reach+6));
 const ink=tone(q.color||c.rail,q.tone);
 const stop=x+Math.min(52,lower-y)-11;
 const d=pts([[x-u,y],[x,y-u],[x+u,y],[X,y],[X,lower],[stop,lower],...(lower-y>52?[[stop,y+52]]:[]),[x+9,y+20]]);
 a.beds.push({key:'top',w:W,d,nodes:[[x,y+8.3,14],...(extent.r?[[X,lower,extent.reach]]:[])]});
 const track=softInk(a,'locator',1.1,fade(.31,line(d,ink,W+1.4)))+ribbon(a,d,q,ink,W,'top')+
   fade(label,endNode(a,q,{x:X,y:lower},W,ink,1,'card'));
 const item=group('data-rail="top" data-profile="'+q.profile+'" data-tip="'+q.tip+'" data-axis="'+n(y)+'"',
  body<1?clipRect(a,'locate',0,0,x+24+(g.width-x-24)*body,g.height,track):track);
 const jewel=ring(x,y+8.3,14,6.3,m.theme==='blue'?'#e6ecac':c.tip,'data-role="origin"');
 return item+jewel;
}
function shortLabel(a){
 const {m,g,c,t}=a,{x,y}=g.anchor,q=m.rails.top,E=g.e;
 const F=phase(t,.01,.116),body=phase(t,.067,.242),label=phase(t,.138,.283);
 if(F===0)return '';
 const denial=g.sys&&(m.overlay==='deny'||a.press!==null);
 const denied=denial?(a.press!==null?a.press:phase(t,.235,.358)):0;
 let tracks='';
 if(g.sys){
  tracks=systemFrame(a,F);
  if(body<1)tracks=clipRect(a,'rail-extend',0,0,x+32+(g.width-x-32)*body,g.height,tracks);
  if(denied>0&&!a.baseOnly)tracks+=blockedSign(a,denied);
 }else if(g.map)tracks=locatorTrack(a,body,label);
 else{
  const ink=q.color||c.rail;
  const core=rail(a,{x:x-19,y,end:x+30+(E-x-30)*body,q:{...q,fold:'up'},key:'top',left:'fold',foldInset:19,w:8,style:'card',terminal:label,ink,foldColor:m.theme==='green'?mix(c.accent,c.tip,.68):c.tip,bright:m.overlay==='connect'?.72*(1-phase(t,.079,.246)):0});
  tracks+=fade(F,core);
 }
 let surface=shell(a,g.outline,g.gap);
 if(body<1)surface=clipRect(a,'cap-extend',0,0,x+28+(g.width-x-28)*body,g.height,surface);
 let art=fade(body,surface);
 art+=tracks;
 const markHost={};
 const normal=denied>=1?'':fade(1-denied,textBox(a,g.title,'heading',g.phone?m.overlay==='ring'?c.tip:'#90f8c7':c.text,1.9,{markHost}));
 const muted=denied>0?fade(denied,textBox(a,g.title,'heading',mix(c.shell,c.text,.56),1.9,{outline:true,markHost})):'';
 art+=fade(label,normal+muted+(markHost.ink||'')+textBox(a,g.footer,'footer'));
 if(g.split||g.map){
  if(g.split)art+=fade(label,line('M'+n(g.title.x+g.title.w+(g.sub.x-g.title.x-g.title.w)/2-3.5)+' '+n(g.title.y+g.title.h/2+10)+'l7 -21',c.text,1.8));
  const col=g.map?mix(c.text,c.accent,.28):m.template==='battle'?'#ff8e82':m.template==='gender'?'#ee66e0':c.text;
  art+=fade(phase(t,.197,.317),textBox(a,g.sub,'value',col,1.2));
 }
 if(g.phone&&!a.baseOnly)art+=fade(phase(t,.09,.235),phoneOverlay(a));
 if(g.sys&&a.interactive&&!a.baseOnly)art+=path(poly(g.outline),'transparent','data-system-trial="true" role="button" aria-label="试按，查看禁止反馈" tabindex="0" pointer-events="all" style="cursor:pointer"');
 art+=fade(phase(t,.247,.348),dismiss(a));
 return fade(F,art);
}
function card(a){
 const {m,g,c}=a,{x,y}=g.anchor,t=g.friendEntry&&m.kind==='ITEM'?Math.max(0,a.t-.095):a.t;
 const zone=m.kind==='ZONE',first=zone?.078:.052,show=phase(t,first,zone?.195:.121);
 if(show===0)return g.friendEntry&&root.LHlist?root.LHlist.entry(a,helpers):'';
 if(g.friendEntry&&m.collapsed&&root.LHlist)return root.LHlist.entry(a,helpers);
 const sweep=zone?.31*raw(t,.24,.30)+.45*raw(t,.30,.40)+.24*raw(t,.40,.465):.71*raw(t,.137,.193)+.29*raw(t,.193,.241);
 const open=g.short?0:a.exit>0?1-phase(a.exit,.01,.56):zone?phase(t,.305,.475):.65*raw(t,.549,.569)+.35*raw(t,.569,.603);
 const h=(g.bottom-y)*open,bottom=y+(h>12?h:0);
 const fill=zone?phase(t,.37,.56):phase(t,.22,.316);
 const bright=zone?0:.82*(1-phase(t,.19,.295));
 const cap=zone?phase(t,.43,.51):phase(t,.201,.256);
 const name=zone?phase(t,.316,.48):phase(t,.144,.267);
 const close=zone?phase(t,.519,.642):phase(t,.28,.349);
 const feet=zone?phase(t,.491,.629):phase(t,.164,.24);
 const bottomF=a.exit>0?1-phase(a.exit,.19,.54):zone?.012*raw(t,.38,.4)+.32*raw(t,.4,.53)+.668*raw(t,.53,.69):raw(t,.569,.622);
 const upper=cardRail(a,y,sweep,false,sweep?cap:phase(t,.089,.14),bright);
 const lower=h>29?fade(phase(h,29,49),cardRail(a,bottom,bottomF,true,a.exit>0?1-phase(a.exit,.11,.25):zone?phase(t,.656,.726):phase(t,.618,.666),0)):'';
 let art=(g.friendEntry&&root.LHlist?root.LHlist.entry(a,helpers):'')+(fill>0?fade(fill,shell(a,cardShape(a,bottom),g.gap,bottom)):'');
 if(h>49){
   let rows='';
   g.rows.forEach((r,i)=>{
     const d=i/Math.max(1,g.rows.length-1);
     const appear=a.exit>0?1-phase(a.exit,.023,.33):zone?phase(t,.34+.13*d,.49+.16*d):phase(t,.564+.029*d,.611+.054*d);
     if(appear>0)rows+=fade(appear,shift(0,(1-appear)*-13,cardRow(a,r,i)));
   });
   let content=panel(a)+group('data-role="rows"',rows);
   if(open<1)content=clipRect(a,'reveal',0,0,g.width,bottom-19,content);
   art+=fade(a.exit>0?1-phase(a.exit,.16,.42):zone?phase(t,.411,.565):phase(t,.568,.629),content);
 }
 let head=badge(a,zone?show:1,bright);
 if(!zone||sweep>0||t>.175)head=upper+head;
 if(!zone&&show<1)head=transform(x,y,.38+.62*show,.38+.62*show,head);
 art+=fade(show,head);
 art+=lower;
 if(!a.baseOnly&&name>0){
  const copy=textBox(a,g.title,'heading',c.text,m.mode==='list'&&g.title.lines.length===1&&Array.from(m.title).length===2?g.title.w*.31:Math.min(g.title.w*.075,19));
  const headInk=name<1?clipRect(a,'head-reveal',0,0,x+35+(g.e-x-5)*sweep,y+4,fade(.22*(1-name),shift(12*(1-name),0,copy))+copy):copy;
  art+=fade(name,headInk);
 }
 art+=fade(feet*(1-.63*phase(open,0,.3)*(1-phase(open,.65,1))),shift(0,bottom-g.bottom,textBox(a,g.footer,'footer')));
 if(g.close&&close>0)art+=fade(close,transform(g.close.x,g.close.y,.39+.61*close,.39+.61*close,dismiss(a)));
 return art;
}
// Reference proportions in a 420-unit plane. Layout reserves the full portrait
// independently of its bitmap. The two V bars are not split to fit the art.
function portrait(a){
 const {m,g,c}=a,{x:X,y:Y,r:R}=g.portrait;
 function rail(sign,A,B,L,col){
  const ax=(A+L)/2,ay=sign*(A-L)/2,bx=(B+L)/2,by=sign*(B-L)/2;
  return path(poly([[-ax,ay],[0,sign*A],[ax,ay],[bx,by],[0,sign*B],[-bx,by]]),col,'data-role="portrait-band"');
 }
 const draw=path(dm(0,0,R),c.shell,'fill-opacity=".91"')+line(dm(0,0,R),c.rim,1.15,'opacity=".76"')+
  rail(-1,78,62,33,c.aqua)+rail(-1,57,41,33,c.neon)+rail(1,54,38,75,c.aqua)+rail(1,76,60,75,c.neon);
 const arm=path('M-36 52L-15 73 -22 80 -43 59Z',c.aqua)+
  path('M-15 68L-9 74 -16 81 -22 75Z',c.shadow)+path('M-9 75L-4 80 -20 96 -25 91Z',c.hue);
 const trim=arm+group('transform="scale(-1 1)"',arm)+path('M-10 87L0 77 10 87 7 90 0 83 -7 90Z',c.aqua)+ring(0,93,9,4,c.hue);
 return group('id="'+a.id+'-portrait" transform="translate('+X+' '+Y+')"',draw+customImage(a,m.portrait,74,'portrait')+trim);
}
function statusIcon(a){
 const {m,c,g}=a,{x,y,r}=g.icon;if(m.icon==='none')return '';
 if(m.crest!=='symbol'&&!m.icon.startsWith('data:')){
  return group('id="'+a.id+'-class" transform="translate('+x+' '+y+')"',root.LHemblems.crest(a,helpers,m.crest,r,true));
 }
 const frame=path(dm(0,0,r+2),c.shell)+ring(0,0,r-1,r-6,c.aqua)+ring(0,0,r-6,r-7,c.rim);
 return group('id="'+a.id+'-class" transform="translate('+x+' '+y+')"',frame+symbol(a,m.icon,r-7));
}
function statusBoundary(g){
 const j=88+g.extra,b=126+g.dy,v=183+g.dy+g.add,h=290+g.dy+g.add,k=g.end;
 const tail=g.height-4,foot=k+17,plate=k+g.footDepth;
 // Intersect the fixed upper bevel and the lower 45° bevel as the caption wraps.
 const spread=(g.footDepth-31)/2;
 return [[143,21],[347,21],[379,53],[379,j-6],[373,j],[379,j+6],
 [379,b-15],[394,b],[379,b+15],[379,v-6],[373,v],[379,v+6],[379,h-6],[373,h],[379,h+6],
 [379,k-22],[402,k+1],[379,k+24],[369,k+24],[362,foot],[g.notch+plate-foot,foot],[g.notch,plate],
 [94,plate],[87,tail],[55-spread,k+6+spread],[77,k-16],[77,h+6],[83,h],[77,h-6],[77,v+18],[57,v-2],[76,v-21],
 [76,88]];
}
function divider(a,y,first=87){
 const {c}=a;
 return line('M'+first+' '+y+'H369',c.aqua,1.5,'opacity=".77"')+path((first===87?dm(first,y,4.4):'')+dm(369,y,4.4),c.aqua);
}
function statusStrip(a,y,lower,amount){
 const {m,c}=a,end=369;
 const key=lower?'bottom':'top',q=m.rails[key],ink=tone(q.color||c.hue,q.tone);
 const arrow=(lower?m.bottomArrow:m.topArrow)?path('M374 -8L377 -11 388 0 377 11 374 8 382 0Z',c.neon,'data-role="arrow"'):'';
 // A 44.50 / G 3.00. One axis, three parallel V returns. Only the middle
 // return continues into the rail. Keep the seam open even at 1.3× weight.
 const left=lower?group('data-role="status-foot"',ring(87,-11.1,8.3,3.8,ink)+
   line('M78 -7L87 2 96 -7',c.aqua,3.1)+line('M74.8 10.2L87 22.4 99.2 10.2',c.aqua,3.8)):'';
 const shaft=(lower?'M75 -0.3L87 11.7 98.7 0H':'M124 0H')+'362';
 const decorated=ribbon(a,shaft,q,ink,5.2*q.thickness,key)+ring(369,0,10,4.7,ink);
 let art=left+group('data-rail="'+key+'" data-profile="'+q.profile+'" data-axis="'+n(y)+'"',decorated+arrow);
 if(amount<1)art=clipRect(a,lower?'foot-end':'strip-end',60,-25,30+(end-60)*amount,56,art);
 return shift(0,y,art);
}
function gradient(a,key,stops,vertical=false){
 const k=a.id+'-'+key;
 a.defs+='<linearGradient id="'+k+'" x1="0" y1="0" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+stops.map((v,i)=>'<stop offset="'+n(i/(stops.length-1))+'" stop-color="'+v+'"/>').join('')+'</linearGradient>';
 return 'url(#'+k+')';
}
function gauge(a,key,amount){return root.LHenergy.gauge(a,key,amount,helpers);}
function status(a){
 const {m,g,c,t}=a;
 const green=m.theme==='green';Object.assign(c,{hue:green?'#1978b5':c.rail,neon:green?'#bde977':c.tip,aqua:green?'#66d9d3':c.accent});

 if(green)c.text='#e2fff6';
 const J=88+g.extra,B=126+g.dy,V=183+g.dy+g.add,Y=290+g.dy+g.add,E=g.end;
 const p=phase(t,.011,.129),base=phase(t,.178,.365),head=phase(t,.195,.393);
 if(!p)return '';
 const support=shell(a,statusBoundary(g),7.4);
 let art=fade(base,support);
 const lines=divider(a,J,149)+divider(a,V,88)+divider(a,Y)+statusStrip(a,B,false,phase(t,.13,.331));
 art+=fade(phase(t,.18,.335),lines);
 const data=textBox(a,g.title,'heading',c.text,15)+textBox(a,g.subtitle,'subtitle')+textBox(a,g.level,'level',c.neon)+
   (m.race?textBox(a,{...g.race,x:174,w:35,font:11,align:'left',lines:['种族 /'],lineHeight:17,y:g.race.y+(g.race.h-17)/2},'race-label',mix(c.text,c.rail,.24))+textBox(a,g.race,'race'):'');
 art+=fade(head,data)+fade(phase(t,.3,.44),dismiss(a));
 art+=fade(p,transform(g.anchor.x,g.anchor.y,p,p,portrait(a)))+
   fade(phase(t,.085,.214),statusIcon(a));
 for(const [key,start] of [['hp',.284],['mp',.376]]){
  const amount=phase(t,start,start+.212);if(amount>0)art+=gauge(a,key,amount);
 }
 let aux='';
 g.rows.forEach((r,i)=>{
  const f=phase(t,.465+i/g.rows.length*.141,.593+i/g.rows.length*.141);
  aux+=fade(f,group('data-row="'+i+'"',(i?divider(a,r.y):'')+textBox(a,r.label,'label',mix(c.text,c.aqua,.21))+textBox(a,r.value,'value')));
 });
 art+=group('data-role="rows"',aux);
 const end=phase(t,.591,.789);
 return art+fade(end,statusStrip(a,E,true,end)+textBox(a,g.footer,'footer'));
}
function render(input,options={}){
 const o=options&&typeof options==='object'?options:{};
 const m=normalize(input),g=layout(m),clipDuration=duration(m);
 const id='lh-'+(typeof o.id==='string'?o.id.replace(/[^0-9a-zA-Z_-]/g,'').slice(0,50):'widget');
 const baseOnly=!!o.baseOnly,stable=!!o.exporting||baseOnly;
 const exit=stable?0:clamp(number(o.exit,0));
 const rewind=m.kind==='PANEL'?(m.rails.middle.enabled&&!m.rails.top.enabled&&m.icon==='none'&&!m.rails.bottom.enabled&&!m.actionLeft&&!m.actionRight&&!m.rails.label.enabled ? .23:.52):clipDuration;
 const t=stable?clipDuration:Math.min(clamp(number(o.t,clipDuration),0,1e6),exit>0?rewind*(1-smooth(exit)):1e6);
 const c=colors(m.theme,m);if(m.shellColor)c.shell=m.shellColor;if(m.bodyColor)c.body=m.bodyColor;
 const pulsePhase=stable?clipDuration:clamp(number(o.phase,number(o.t,clipDuration)),0,1e7),materialPhase=m.texture?pulsePhase:0;
 const a={id,m,g,c,t,exit,captureTrack:typeof o._track==='function'?o._track:null,beds:[],phase:materialPhase,pulsePhase,press:Number.isFinite(o.press)?clamp(o.press):null,defs:'',baseOnly,stable,interactive:!stable&&exit===0&&o.interactive!==false};
 let art='';
 if(t>0){
  if(m.kind==='PANEL')art=panelWindow(a);
  else if(m.kind==='STATUS')art=status(a);
  else if(m.kind==='HUD')art=root.LHenergy.render(a,helpers);
  else if(['MENU','PLATE'].includes(m.kind))art=root.LHemblems.render(a,helpers);
  else art=g.bandH?shortLabel(a):card(a);
 }
 if(exit>0&&exit<1&&art)art=fade(1-phase(exit,.52,1),transform(m.kind==='PANEL'&&m.rails.middle.enabled&&!m.rails.top.enabled&&m.icon==='none'?m.width/2:g.anchor.x,g.anchor.y,1-.07*exit,1-.15*exit,art));
 if(g.scale!==1)art=group('transform="scale('+g.scale+')"',art);
 const w=m.width,h=Math.ceil(g.height*g.scale);
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" data-kind="'+m.kind+'" data-theme="'+m.theme+'" data-mode="'+m.mode+'" role="img" aria-label="'+esc(m.title||m.kind)+'">'+(a.defs?'<defs>'+a.defs+'</defs>':'')+art+'</svg>';
}
const helpers=Object.freeze({surface,plateFinish,wordInk,choicePaint,cueBevel,box,markBox,len,center,serif,sans,inset,shell,path,group,line,pts,poly,dm,ring,shift,transform,fade,phase,smooth,raw,clipRect,dismiss,midClose,symbol,customImage,textBox,gradient,mix,esc,n,clamp,round,rail});
function canTick(m){return (m.kind==='STATUS'&&root.LHenergy.hasWarning?.(m))||((m.kind==='STATUS'&&(m.hp>0||m.mp>0))||(m.kind==='HUD'&&m.hp>0))&&m.texture||(m.kind==='ITEM'&&['ring','connect'].includes(m.overlay));}
function tick(el,m,t){
 if(!Number.isFinite(t)||!el)return;
 if(m.kind==='STATUS'||m.kind==='HUD'&&m.texture)return root.LHenergy.tick(el,t);
 if(['ring','connect'].includes(m.overlay))return phoneTick(el,m,t);
}
const api=Object.freeze({version:2,presets,themes,kinds,colors,selection,sample,normalize,soundOptions,finishOptions,edgeTrack,duration,measure,render,canTick,tick,layoutKey});
root.LHUI=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
