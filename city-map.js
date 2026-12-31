/* TKing — original dimensional memory constellation. Retains the legacy six-region data schema. */
(function(){
'use strict';
const themeTone=(normal,scarlet)=>window.TKingTheme?.color(normal,scarlet)??normal;
const districts=[
 {name:'成都gg俱乐部',sub:'日常与竞技',icon:'⌂',get color(){return themeTone('#a68ca7','#a32c42');},edges:[0,1,1,0],art:'assets/works/pick-me.webp',desc:'从这里出发，串起收藏馆里的日常。'},
 {name:'MRC俱乐部',sub:'竞技与荣誉',icon:'✦',get color(){return themeTone('#c38e9e','#d73b4e');},edges:[0,1,1,1],art:'assets/works/character-lineup.webp',desc:'灯光亮起，记录每一个闪耀的时刻。'},
 {name:'WBG俱乐部',sub:'赛场记忆',icon:'☆',get color(){return themeTone('#88a7bd','#8f5362');},edges:[0,0,1,1],art:'assets/works/new-work-01.webp',desc:'在星光和树影里，停下来休息一会儿。'},
 {name:'伙伴街区',sub:'玩偶伙伴',icon:'♡',get color(){return themeTone('#bc9c85','#9e3542');},edges:[1,1,0,0],art:'assets/works/work-01-p2.webp',desc:'小熊、猫咪与熟悉的伙伴在这里相遇。'},
 {name:'甜点工坊',sub:'厨房与派对',icon:'✿',get color(){return themeTone('#cd9aa9','#bc354b');},edges:[1,1,0,1],art:'assets/works/hp-party.webp',desc:'把甜点与快乐收进一间小小工坊。'},
 {name:'创作书屋',sub:'漫画与插画',icon:'▤',get color(){return themeTone('#9c95b1','#81404f');},edges:[1,0,0,1],art:'assets/works/character-color.webp',desc:'收集角色形象、画面灵感与漫画故事。'}
];
const subNames=[
 ['训练中心','个人休息室','纪念屋','荣誉长廊'],
 ['训练中心','主赛场','荣誉长廊','休息室','观赛区','选手入口'],
 ['训练中心','主赛场','纪念档案','休息室'],
 ['玩偶商店','伙伴之家','邻里花园','暖心小巷'],
 ['甜点厨房','糖果商店','生日大厅','咖啡角','烘焙室','分享广场'],
 ['插画工作室','漫画书房','灵感街角','展览厅']
];
const streetNames=['磁铁大道','胜利大道','星河路','伙伴街','甜点路','创想街'];
function defaults(){return districts.map((d,i)=>({name:d.name,street:streetNames[i],count:subNames[i].length,children:subNames[i].map((name,j)=>({name,street:streetNames[i]+' '+(j+1)+'号路'}))}));}
function sanitize(raw){
 const base=defaults();if(!Array.isArray(raw))return base;
 const value=(x,def)=>typeof x==='string'&&x.trim()?x.trim().slice(0,40):def;
 return base.map((d,i)=>{
  const rec=raw[i];if(!rec)return d;const count=Number.isInteger(rec.count)?Math.max(2,Math.min(12,rec.count)):d.count;
  const name=value(rec.name,d.name),street=value(rec.street,d.street);
  const children=Array.from({length:count},(_,j)=>({name:value(rec.children?.[j]?.name,d.children[j]?.name||name+' · 地点 '+(j+1)),street:value(rec.children?.[j]?.street,d.children[j]?.street||street+' '+(j+1)+'号路')}));
  return {name,street,count,children};
 });
}
const root=document.getElementById('cityAtlas');if(!root)return;
root.innerHTML=`<header class="mem-head"><div class="mem-head-title"><span class="mem-signature">TKING / MEMORY CONSTELLATION</span><h2 class="mem-title">奇想记忆馆</h2></div><div class="mem-menu" aria-label="档案功能"><button type="button" data-memory-mode="archive" aria-pressed="true">收藏档案</button><button type="button" data-memory-mode="daily" aria-pressed="false">每日品鉴</button><button type="button" data-memory-mode="tarot" aria-pressed="false">今日记忆签</button><button type="button" class="mem-edit">✎ 编辑档案</button></div></header>
<div class="mem-stage"><div class="mem-wall-side"><div class="mem-wall-top"><span class="mem-wall-focus">全部收藏</span><span class="mem-count">4 个触发区域 / 286 个记忆片</span></div><div class="mem-wall-view"><canvas class="mem-matrix" role="img" aria-label="立体纯色方块阵，点击左上、右上、左下或右下打开对应的右侧档案"></canvas><div class="mem-corner-access" role="group" aria-label="色块四角档案快捷键"></div><div class="mem-wall-caption"><span>悬停唤醒色块 · 点击四角开启档案</span><span>记忆墙</span></div></div></div>
<canvas class="mem-wire" aria-hidden="true"></canvas>
<div class="mem-reading"><div class="mem-reading-top"><span class="mem-index">收藏总览</span><button type="button" class="mem-back" hidden>‹ 返回分区</button></div><div class="mem-reading-content"></div></div></div>
<footer class="mem-footer"><span class="mem-mode-hint">点击色块任意一个角，在右侧打开对应档案。</span><button type="button" class="mem-reset">↺ 全部复位</button></footer>`;
const $=s=>root.querySelector(s),wall=$('.mem-matrix'),wire=$('.mem-wire'),stage=$('.mem-stage'),view=$('.mem-wall-view'),ctx=wall.getContext('2d'),wctx=wire.getContext('2d'),content=$('.mem-reading-content');
const configKey='tking-city-atlas-config-v2',tarotKey='tking-memory-sign-v1';
function read(){try{return sanitize(JSON.parse(window.TKingProfile.storage.getItem(configKey)||'null'));}catch(e){return defaults();}}
let config=read(),mode='archive',selected=null,corner=-1,child=-1,page=0,hoverRegion=-1,focusRegion=-1,visible=true,frame=0,lastFrame=0,burst=null;
let size={w:0,h:0,dpr:1},wireSize={w:0,h:0,dpr:1},pointer={x:0,y:0,inside:false},mx=0,my=0,hitTiles=[],anchors=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dark=()=>document.documentElement.dataset.theme==='scarlet';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function seedRandom(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const photoGroups=[
 ['pick-me.webp','character-color.webp','player-id-portrait.webp','character-lineup.webp','new-work-03.webp','gallery-main.webp'],
 ['character-lineup.webp','new-work-02.webp','character-emotion.webp','player-id-portrait.webp','gallery-main.webp','pick-me.webp'],
 ['new-work-01.webp','new-work-03.webp','new-work-04.webp','relations-board.webp','comic-pain.webp','character-lineup.webp'],
 ['work-01-p2.webp','character-gift.webp','comic-gift.webp','relations-board.webp','new-work-01.webp','pick-me.webp'],
 ['hp-party.webp','cooking.webp','birthday.webp','comic-gift.webp','character-color.webp','new-work-04.webp'],
 ['character-color.webp','character-emotion.webp','character-gift.webp','comic-pain.webp','comic-gift.webp','new-work-02.webp']
].map(group=>group.map(n=>'assets/works/'+n));
const photoFor=(i,j)=>photoGroups[i][((j%photoGroups[i].length)+photoGroups[i].length)%photoGroups[i].length];
const COLS=22,ROWS=13,random=seedRandom(875618),tiles=[];
for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
 const group=(col<COLS/2?0:1)+(row<7?0:2),variety=Math.floor(random()*3);
 tiles.push({row,col,group,variety,seed:random()*Math.PI*2,energy:0,z:0,px:0,py:0,baseX:0,baseY:0});
}
function color(){return dark()?{
 line:'rgba(229,106,126,.22)',soft:'rgba(235,113,132,.40)',faint:'rgba(237,104,128,.09)',
 accent:'#ed4f6f',edge:'#ffb9c6',blocks:['#392129','#6e2036','#9d394c'],ink:'#fbdce1',
 glow:'rgba(255,81,115,.38)',glow2:'rgba(255,192,205,.62)',wire:'rgba(224,80,111,.34)'
}:{
 line:'rgba(167,107,125,.22)',soft:'rgba(167,91,115,.37)',faint:'rgba(181,125,136,.09)',
 accent:'#a45b78',edge:'#fff9e9',blocks:['#e4d3cc','#cda8b6','#b7b1c7'],ink:'#755061',
 glow:'rgba(218,117,139,.32)',glow2:'rgba(255,242,208,.85)',wire:'rgba(169,100,119,.28)'
};}
function fitCanvas(c,shape){
 const r=c.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.65);
 const ww=Math.max(1,Math.round(r.width*dpr)),hh=Math.max(1,Math.round(r.height*dpr));
 if(c.width!==ww||c.height!==hh){c.width=ww;c.height=hh;}
 shape.w=r.width;shape.h=r.height;shape.dpr=dpr;
}
function resize(){fitCanvas(wall,size);fitCanvas(wire,wireSize);requestFrame();}
const project=(x,y,z,yaw,pitch,focal,cx,cy)=>{
 const co=Math.cos(yaw),si=Math.sin(yaw),a=x*co+z*si,b=z*co-x*si;
 const cp=Math.cos(pitch),sp=Math.sin(pitch),c=y*cp-b*sp,d=b*cp+y*sp;
 const s=focal/Math.max(focal*.43,focal-d);
 return {x:cx+a*s,y:cy+c*s,z:d,s};
};
function rounded(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function sparkle(c,x,y,s,stroke,a=1){
 c.save();c.globalAlpha=a;c.strokeStyle=stroke;c.lineWidth=.8;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke();c.restore();
}
function drawOrbits(W,H,t,pal){
 ctx.save();
 ctx.strokeStyle=pal.line;ctx.lineWidth=.8;
 ctx.setLineDash([2,6]);
 ctx.beginPath();ctx.ellipse(W*.50,H*.49,W*.47,H*.34,-.19,0,Math.PI*2);ctx.stroke();
 ctx.beginPath();ctx.ellipse(W*.50,H*.49,W*.43,H*.43,.23,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle=pal.faint;ctx.beginPath();ctx.ellipse(W*.5,H*.49,W*.49,H*.27,-.20,0,Math.PI*2);ctx.stroke();
 // Scattered fine scope marks, not a competing background pattern.
 const rng=seedRandom(60727);for(let i=0;i<31;i++){const x=W*(.035+rng()*.93),y=H*(.045+rng()*.86),s=.5+rng()*2.3;
  sparkle(ctx,x,y,s,pal.soft,.30+.25*Math.sin(t*.001+i));
 }
 ctx.restore();
}
function paintLink(t,pal){
 const W=wireSize.w,H=wireSize.h;if(!wctx||!W||!H)return;
 wctx.setTransform(wireSize.dpr,0,0,wireSize.dpr,0,0);wctx.clearRect(0,0,W,H);
 if(window.innerWidth<=760 || corner<0 || !anchors[corner] || mode!=='archive')return;
 const wr=wall.getBoundingClientRect(),sr=stage.getBoundingClientRect(),a=anchors[corner],sx=wr.left-sr.left+a.x,sy=wr.top-sr.top+a.y;
 const targets=[...content.querySelectorAll('.mem-file,.mem-detail-image')].slice(0,6);
 wctx.save();wctx.strokeStyle=pal.wire;wctx.lineWidth=.95;wctx.setLineDash([2,4]);wctx.globalAlpha=.82;
 targets.forEach((el,i)=>{const r=el.getBoundingClientRect(),ex=r.left-sr.left+3,ey=r.top-sr.top+r.height*.48;if(r.height<1)return;wctx.beginPath();wctx.moveTo(sx,sy);wctx.bezierCurveTo(sx+(ex-sx)*.37,sy+(ey-sy)*.13,ex-(ex-sx)*.24,ey,ex,ey);wctx.stroke();wctx.fillStyle=pal.accent;wctx.beginPath();wctx.arc(ex,ey,2.15,0,Math.PI*2);wctx.fill();});
 wctx.setLineDash([]);wctx.globalAlpha=.5;wctx.strokeStyle=pal.accent;wctx.beginPath();wctx.arc(sx,sy,9+(reduced.matches?0:(Math.sin(t*.003)+1)*2),0,Math.PI*2);wctx.stroke();wctx.restore();
}
function cornerForRegion(i){return i===null||i<0?-1:Math.min(3,i);}
function activeFocus(){return focusRegion>=0?focusRegion:mode==='archive'?corner:cornerForRegion(selected);}
function renderWall(t=performance.now()){
 if(!ctx||!size.w||!size.h)return;
 const W=size.w,H=size.h,pal=color(),isDark=dark(),dpr=size.dpr,isReduced=reduced.matches;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const nx=pointer.inside?(pointer.x/W-.5)*2:0,ny=pointer.inside?(pointer.y/H-.5)*2:0;
 mx+=(nx-mx)*.105;my+=(ny-my)*.105;
 const yaw=-.205+(isReduced?0:mx*.095),pitch=.077+(isReduced?0:my*.075),cx=W*.50,cy=H*.475;
 const tw=Math.max(5,Math.min((W*.86)/(COLS*1.14),(H*.83)/(ROWS*1.15)));
 const th=tw,stepX=tw*1.14,stepY=th*1.14,focal=Math.max(550,W*1.18),radius=Math.max(55,Math.min(W,H)*.25);
 drawOrbits(W,H,t,pal);
 const selectedGroup=activeFocus(),sparkCenters=[],pulsing=burst&&t-burst.time<1150;
 let sums=Array.from({length:4},()=>({x:0,y:0,n:0}));
 const drawOrder=[];
 for(const tile of tiles){
  let bx=(tile.col-(COLS-1)/2)*stepX,by=(tile.row-(ROWS-1)/2)*stepY;
  const curvature=-Math.pow(Math.abs(bx)/(COLS*stepX*.5),2)*44+Math.sin(tile.row*.48)*3;
  const base=project(bx,by,curvature,yaw,pitch,focal,cx,cy);
  const d=pointer.inside?Math.hypot(base.x-pointer.x,base.y-pointer.y):1e5;
  const hover=Math.exp(-d*d/(radius*radius*.46));
  const grouped=selectedGroup===tile.group ? .12 : 0,highlight=tile.group===hoverRegion ? .12 : 0;
  let wave=0;if(pulsing){const dt=(t-burst.time)/1150,dist=Math.hypot(base.x-burst.x,base.y-burst.y);wave=Math.exp(-Math.pow((dist-dt*W*.67)/43,2))*(1-dt)*.80;}
  const target=clamp(hover*.98+grouped+highlight+wave,0,1);
  tile.energy=isReduced?target:tile.energy+(target-tile.energy)*.19;
  const e=tile.energy,awayX=pointer.inside?(base.x-pointer.x)/Math.max(30,d):Math.sin(tile.seed),awayY=pointer.inside?(base.y-pointer.y)/Math.max(30,d):Math.cos(tile.seed);
  const scatter=isReduced?0:e*e*21;
  const px=bx+awayX*scatter,py=by+awayY*scatter+(isReduced?0:Math.sin(t*.003+tile.seed)*e*3);
  const p=project(px,py,curvature+(isReduced?0:e*e*95),yaw,pitch,focal,cx,cy);
  const localYaw=(isReduced?0:(Math.sin(tile.seed)*.8+mx*.15)*e),localPitch=(isReduced?0:Math.cos(tile.seed*1.6)*e*.57),roll=(isReduced?0:Math.sin(tile.seed*2)*e*.3);
  // Project each card's own local X and Y axes into the scene.
  const a=project(px+Math.cos(localYaw)*tw*.5,py+Math.sin(roll)*tw*.5,curvature+(isReduced?0:e*e*95)+Math.sin(localYaw)*tw*.5,yaw,pitch,focal,cx,cy);
  const b=project(px-Math.sin(roll)*th*.5,py+Math.cos(localPitch)*th*.5,curvature+(isReduced?0:e*e*95)+Math.sin(localPitch)*th*.5,yaw,pitch,focal,cx,cy);
  const ux=(a.x-p.x)/(tw*.5),uy=(a.y-p.y)/(tw*.5),vx=(b.x-p.x)/(th*.5),vy=(b.y-p.y)/(th*.5);
  const enlarge=1+e*.40;
  tile.px=p.x;tile.py=p.y;tile.z=p.z;tile.baseX=base.x;tile.baseY=base.y;
  tile.hitR=Math.max(tw,th)*p.s*.65*enlarge;
  sums[tile.group].x+=base.x;sums[tile.group].y+=base.y;sums[tile.group].n++;
  drawOrder.push({tile,e,p,ux:ux*enlarge,uy:uy*enlarge,vx:vx*enlarge,vy:vy*enlarge});
  if(e>.7&&Math.sin(tile.seed*8)>.45)sparkCenters.push({x:p.x+tw*.38,y:p.y-th*.43,e});
 }
 anchors=sums.map(a=>({x:a.x/a.n,y:a.y/a.n}));
 // A feathered halo beneath the crest of the wave. The individual cards are
 // solid color blocks retain independent perspective and hover dynamics.
 const hotPoint=pointer.inside?pointer:(pulsing?burst:null);
 if(hotPoint && !isReduced){
  const g=ctx.createRadialGradient(hotPoint.x,hotPoint.y,3,hotPoint.x,hotPoint.y,radius*1.33);
  g.addColorStop(0,pal.glow2);g.addColorStop(.30,pal.glow);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.save();ctx.globalAlpha=pointer.inside ? .70 : .43;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
 }
 drawOrder.sort((a,b)=>a.p.z-b.p.z);
 for(const item of drawOrder){
  const {tile,e,p,ux,uy,vx,vy}=item;
  ctx.save();ctx.translate(p.x,p.y);ctx.transform(ux,uy,vx,vy,0,0);
  const x=-tw/2,y=-th/2,r=Math.min(2.5,tw*.09);
  ctx.globalAlpha=isDark?(.62+e*.36):(.77+e*.23);
  rounded(ctx,x,y,tw,th,r);ctx.fillStyle=pal.blocks[tile.variety];ctx.fill();
  ctx.globalAlpha=1;
  if(e>.58&&!isReduced){ctx.shadowColor=pal.glow2;ctx.shadowBlur=4+e*8;ctx.strokeStyle=pal.edge;ctx.lineWidth=.7+e*.65;}else{ctx.strokeStyle=tile.group===selectedGroup?pal.soft:pal.line;ctx.lineWidth=.65;}
  rounded(ctx,x,y,tw,th,r);ctx.stroke();
  ctx.shadowBlur=0;
  if(e>.76){ctx.fillStyle=isDark?'rgba(255,113,140,.085)':'rgba(255,249,225,.11)';ctx.fill();}
  ctx.restore();
 }
 sparkle(ctx,W*.08,H*.16,3,pal.soft,.8);sparkle(ctx,W*.91,H*.8,5,pal.soft,.6);
 for(const sp of sparkCenters)sparkle(ctx,sp.x,sp.y,1.6+sp.e*2.6,pal.edge,sp.e);
 if(pulsing&&!isReduced){const dt=(t-burst.time)/1150;ctx.save();ctx.strokeStyle=pal.wire;ctx.globalAlpha=1-dt;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(burst.x,burst.y,Math.max(3,dt*W*.67),0,Math.PI*2);ctx.stroke();ctx.restore();}
 if(!pulsing)burst=null;
 hitTiles=drawOrder.map(o=>o.tile);
 paintLink(t,pal);
}
function requestFrame(){if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(animate);}
function animate(t){frame=0;if(!visible||document.hidden)return;if(t-lastFrame>=30||reduced.matches){lastFrame=t;renderWall(t);}if(!reduced.matches)requestFrame();}
function resetPointer(){pointer.inside=false;hoverRegion=-1;focusRegion=-1;syncCorners();requestFrame();}
function hit(x,y){
 for(let i=hitTiles.length-1;i>=0;i--){const tile=hitTiles[i];if(Math.hypot(x-tile.px,y-tile.py)<tile.hitR*.88)return tile;}
 let result=null,dist=Infinity;for(const tile of hitTiles){const d=Math.hypot(x-tile.px,y-tile.py);if(d<dist){dist=d;result=tile;}}
 return result&&dist<Math.max(24,result.hitR*1.2)?result:null;
}
wall.addEventListener('pointermove',e=>{
 const r=wall.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top,inside:true};
 const next=hit(pointer.x,pointer.y)?.group??-1;wall.style.cursor=next>=0?'pointer':'default';if(next!==hoverRegion){hoverRegion=next;syncCorners();}
 requestFrame();
});
wall.addEventListener('pointerleave',()=>{pointer.inside=false;hoverRegion=-1;wall.style.cursor='default';syncCorners();requestFrame();});
wall.addEventListener('click',e=>{
 const r=wall.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!hitTiles.length)renderWall(performance.now());
 const tile=hit(x,y);if(!tile)return;
 // Use the actual projected tile's quadrant; spaces between nearby cells also work.
 showCorner(tile.group,{x,y});
});


function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function button(cls,label,fn){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function dateInfo(){const d=new Date();return {day:d.getDate(),month:d.getMonth()+1,year:d.getFullYear(),weekday:['周日','周一','周二','周三','周四','周五','周六'][d.getDay()],key:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};}
function dateChip(){const d=dateInfo(),box=el('div','mem-date');box.append(el('b','',String(d.day).padStart(2,'0')),el('small','',d.month+'月 · '+d.weekday));return box;}
function heading(title,desc,showDate=true){const h=el('div','mem-collection-head'),words=el('div');words.append(el('h3','mem-collection-name',title),el('p','mem-collection-desc',desc));h.append(words);if(showDate)h.append(dateChip());return h;}
const cornerNames=['左上','右上','左下','右下'];
const cornerTitle=i=>i<3?config[i].name:'日常与创作';
function buildCornerControls(){
 const list=$('.mem-corner-access');list.replaceChildren();
 for(let i=0;i<4;i++){
  const b=button('mem-corner mem-corner-'+i,'',()=>showCorner(i));b.dataset.corner=i;
  b.setAttribute('aria-label',cornerNames[i]+'角：'+cornerTitle(i));
  b.addEventListener('focus',()=>{focusRegion=i;syncCorners();requestFrame();});
  b.addEventListener('blur',()=>{focusRegion=-1;syncCorners();requestFrame();});list.append(b);
 }
 syncCorners();
}
function syncCorners(){
 const active=hoverRegion>=0?hoverRegion:focusRegion>=0?focusRegion:activeFocus();
 $('.mem-wall-focus').textContent=active<0?'全部收藏':(active===3&&hoverRegion<0&&focusRegion<0&&selected!==null?config[selected].name:cornerTitle(active));
 for(const b of $('.mem-corner-access').querySelectorAll('button'))b.setAttribute('aria-pressed',String(mode==='archive'&&Number(b.dataset.corner)===corner));
}
function setMode(next){
 mode=next;page=0;child=-1;selected=null;corner=-1;focusRegion=-1;hoverRegion=-1;
 renderMode();requestFrame();
}
function showCorner(k,point=null){
 mode='archive';corner=k;selected=k<3?k:null;child=-1;page=0;focusRegion=-1;
 const a=point||anchors[k];if(a)burst={x:a.x,y:a.y,time:performance.now()};
 renderMode();requestFrame();
}
function showRegion(i){
 mode='archive';selected=i;corner=cornerForRegion(i);child=-1;page=0;focusRegion=-1;
 const a=anchors[corner];if(a)burst={x:a.x,y:a.y,time:performance.now()};
 renderMode();requestFrame();
}
function showChild(j){
 if(selected===null)return;mode='archive';child=clamp(j,0,config[selected].count-1);renderMode();requestFrame();
}
function card(i,j,isRegion=false,order=0){
 const d=config[i],name=isRegion?d.name:d.children[j].name,desc=isRegion?d.count+' 份地点档案':d.children[j].street;
 const b=button('mem-file','',()=>isRegion?showRegion(i):showChild(j));b.style.setProperty('--n',order);b.setAttribute('aria-label','查看 '+name);
 const box=el('div','mem-file-image'),img=new Image();img.src=photoFor(i,isRegion?0:j);img.alt=name;img.decoding='async';box.append(img,el('span','mem-file-no',String(isRegion?i+1:j+1).padStart(2,'0')));
 const cap=el('div','mem-file-caption');cap.append(el('span','',name),el('span','mem-file-arrow','↗'));
 b.append(box,cap,el('small','',desc));return b;
}
function listing(){
 if(selected===null){
  if(corner===3){
   content.append(heading('日常与创作','伙伴、甜点与创作的记忆档案'));
   const grid=el('div','mem-card-grid');for(let i=3;i<6;i++)grid.append(card(i,0,true,i-3));content.append(grid);return;
  }
  const empty=el('div','mem-empty');empty.append(el('span','mem-empty-mark','✧'),el('p','','点击左侧色块四个角，开启对应档案。'));content.append(empty);return;
 }
 const overall=false,total=config[selected].count,from=page*6,to=Math.min(total,from+6);
 const title=overall?'收藏分区':config[selected].name,desc=overall?'每一片记忆都通往一份角色或赛事档案。':districts[selected].desc+' '+config[selected].count+' 份地点档案';
 content.append(heading(title,desc));
 const grid=el('div','mem-card-grid');
 for(let j=from;j<to;j++)grid.append(overall?card(j,0,true,j-from):card(selected,j,false,j-from));
 content.append(grid);
 if(total>6){const nav=el('div','mem-page'),prev=button('','‹ 上一页',()=>{page=Math.max(0,page-1);renderMode();}),next=button('','下一页 ›',()=>{page=Math.min(Math.ceil(total/6)-1,page+1);renderMode();});prev.disabled=page===0;next.disabled=to>=total;nav.append(prev,el('span','',(page+1)+' / '+Math.ceil(total/6)),next);content.append(nav);}
}
function detail(i,j,isDaily=false){
 const d=config[i],sub=d.children[j],panel=el('article','mem-detail'),img=new Image();img.className='mem-detail-image';img.src=photoFor(i,j);img.alt=sub.name;
 const title=isDaily?d.name+' · '+sub.name:sub.name;
 panel.append(img,el('h3','',title),el('p','',districts[i].desc+' 这里收录了属于「'+sub.name+'」的想象与故事片段。'),el('p','mem-detail-street','档案地点：'+sub.street));
 const actions=el('div','mem-detail-actions');
 if(isDaily){actions.append(button('mem-action mem-action-primary','探索此分区 ↗',()=>showRegion(i)));}
 else{const previous=button('mem-action','‹ 上一页',()=>showChild((j+d.count-1)%d.count)),next=button('mem-action','下一页 ›',()=>showChild((j+1)%d.count));actions.append(previous,next,button('mem-action','返回列表',()=>{child=-1;renderMode();}));}
 panel.append(actions);content.append(panel);
}
function dateSeed(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function dailyChoice(){
 const d=dateInfo(),rng=seedRandom(dateSeed(d.key+'-daily-'+(dark()?'scarlet':'normal'))),i=Math.floor(rng()*config.length);
 return {i,j:Math.floor(rng()*config[i].count)};
}
const prompts=['把一个值得记住的瞬间写下来。','给努力训练的自己留一份温柔的纪念。','今天不必急着找到答案，先收藏一个小小的发现。','给伙伴送一句真心的鼓励。','留出一点时间，享受今天的小小快乐。','从熟悉的故事中找到一个新的创作灵感。'];
function tarotChoices(){
 const d=dateInfo(),rng=seedRandom(dateSeed(d.key+'-sign-'+(dark()?'scarlet':'normal'))),order=[0,1,2,3,4,5];
 for(let k=order.length-1;k>0;k--){const j=Math.floor(rng()*(k+1));[order[k],order[j]]=[order[j],order[k]];}
 return order.slice(0,3).map(i=>({i,j:Math.floor(rng()*config[i].count)}));
}
function loadSign(){try{const data=JSON.parse(window.TKingProfile.storage.getItem(tarotKey)||'null');if(data?.date===dateInfo().key&&Number.isInteger(data.index)&&data.index>=0&&data.index<3)return data.index;}catch(_){}return -1;}
let temporarySign=-1,temporarySignDate="";
function storeSign(index){temporarySign=index;temporarySignDate=dateInfo().key;try{window.TKingProfile.storage.setItem(tarotKey,JSON.stringify({date:dateInfo().key,index}));}catch(_){}}
function showSignResult(result,choices,index){
 result.replaceChildren();if(index<0){result.append(el('span','','从三张记忆签中抽取一张，作为今日的创作提示。'));return;}
 const {i,j}=choices[index],d=config[i];result.append(el('strong','',d.name+' · '+d.children[j].name),el('span','',prompts[i]),button('mem-action','查看相关档案 ↗',()=>showRegion(i)));
}
function tarot(){
 selected=null;const choices=tarotChoices(),box=el('div','mem-tarot');
 box.append(heading('今日记忆签','选择一张卡，把今天的灵感留在收藏馆。每张签都是故事提示，而不是预言。'));
 const deck=el('div','mem-tarot-deck'),result=el('div','mem-tarot-result');result.setAttribute('role','status');
 let index=temporarySign>=0&&temporarySignDate===dateInfo().key?temporarySign:loadSign();
 choices.forEach(({i,j},n)=>{
  const b=button('mem-tarot-card','',()=>{if(index!==-1)return;index=n;storeSign(n);b.classList.add('is-revealed');b.setAttribute('aria-label','已翻开：'+config[i].children[j].name);for(const other of deck.querySelectorAll('button'))if(other!==b)other.disabled=true;showSignResult(result,choices,n);burst=anchors[cornerForRegion(i)]?{...anchors[cornerForRegion(i)],time:performance.now()}:null;requestFrame();});
  b.setAttribute('aria-label','抽取第 '+(n+1)+' 张记忆签');const turn=el('span','mem-tarot-turn'),back=el('span','mem-tarot-face mem-tarot-back'),front=el('span','mem-tarot-face mem-tarot-front'),img=new Image();
  back.append(el('span','mem-tarot-star',['✧','◇','✦'][n]),el('small','','MEMORY SIGN'));img.src=photoFor(i,j);img.alt='';front.append(img,el('span','',config[i].children[j].name));turn.append(back,front);b.append(turn);
  if(index===n){b.classList.add('is-revealed');b.setAttribute('aria-label','已翻开：'+config[i].children[j].name);}else if(index>=0)b.disabled=true;
  deck.append(b);
 });
 showSignResult(result,choices,index);box.append(deck,result);content.append(box);
}
function renderMode(){
 content.replaceChildren();content.scrollTop=0;
 for(const b of root.querySelectorAll('[data-memory-mode]'))b.setAttribute('aria-pressed',String(b.dataset.memoryMode===mode));
 const back=$('.mem-back'),index=$('.mem-index'),hint=$('.mem-mode-hint');
 back.hidden=mode!=='archive'||corner<0;
 if(mode==='archive'){
  index.textContent=selected===null?(corner===3?'分区 / 日常与创作':'收藏总览'):child<0?'分区 / '+config[selected].name:'地点档案 / '+config[selected].name;
  back.textContent=child>=0?'‹ 返回列表':selected!==null&&selected>=3?'‹ 返回分区':'‹ 返回总览';
  if(child<0)listing();else detail(selected,child);
  hint.textContent='点击色块阵四个角，右侧展开对应档案。';
 }else if(mode==='daily'){
  const {i,j}=dailyChoice();selected=i;child=j;index.textContent='每日品鉴 / '+dateInfo().month+'.'+dateInfo().day;
  content.append(heading('今日精选',districts[i].sub+' · 一天一份记忆'));detail(i,j,true);hint.textContent='每日依据日期展示一份档案，点击相关作品可继续探索。';
 }else{
  index.textContent='今日记忆签';tarot();hint.textContent='每日可抽取一张故事灵感签，正常与红黑模式独立保存。';
 }
 syncCorners();requestFrame();
}
$('.mem-back').addEventListener('click',()=>{if(child>=0){child=-1;renderMode();}else if(selected!==null&&selected>=3){showCorner(3);}else{selected=null;corner=-1;page=0;renderMode();}});
$('.mem-reset').addEventListener('click',()=>{
 // Restore every transient state including the day's choice in the active profile.
 temporarySign=-1;temporarySignDate='';
 try{window.TKingProfile.storage.removeItem(tarotKey);}catch(_){}
 mx=0;my=0;burst=null;pointer={x:0,y:0,inside:false};
 for(const tile of tiles)tile.energy=0;
 setMode('archive');
});
for(const b of root.querySelectorAll('[data-memory-mode]'))b.addEventListener('click',()=>setMode(b.dataset.memoryMode));

/* Keep the original editable six-region names, streets and 2–12 places.
   Existing localStorage records under the legacy key remain authoritative. */
const editor=document.createElement('dialog');editor.className='ca-editor';editor.setAttribute('aria-label','编辑记忆档案');document.body.append(editor);
let draft=null,editIndex=0;
function openEditor(){
 draft=JSON.parse(JSON.stringify(config));editIndex=selected??0;
 editor.innerHTML=`<div class="ca-editor-head"><strong>编辑记忆档案</strong><button type="button" class="ca-editor-close" aria-label="关闭">×</button></div><label>选择收藏分区<select class="ca-editor-select"></select></label><div class="ca-editor-fields"></div><div class="ca-editor-note">每个分区可设置 2–12 个地点。延用原地图的档案数据结构，正常和红黑模式各自保存。</div><div class="ca-editor-buttons"><button type="button" class="ca-editor-cancel">取消</button><button type="button" class="ca-editor-save">保存档案设置</button></div><div class="ca-editor-status" role="status"></div>`;
 const select=editor.querySelector('select');
 draft.forEach((d,i)=>{const option=el('option','',d.name);option.value=i;select.append(option);});select.value=editIndex;
 select.onchange=()=>{editIndex=Number(select.value);editorFields();};
 editor.querySelector('.ca-editor-close').onclick=editor.querySelector('.ca-editor-cancel').onclick=()=>editor.close();
 editor.querySelector('.ca-editor-save').onclick=()=>{const next=sanitize(draft);try{window.TKingProfile.storage.setItem(configKey,JSON.stringify(next));}catch(e){editor.querySelector('.ca-editor-status').textContent='保存失败，请检查浏览器储存空间。';return;}config=next;editor.close();child=-1;page=0;buildCornerControls();renderMode();};
 editorFields();editor.showModal();
}
function editorFields(){
 const fields=editor.querySelector('.ca-editor-fields'),rec=draft[editIndex];fields.replaceChildren();
 function field(parent,caption,value,oninput,type='text'){
  const label=el('label','',caption),input=el('input');input.type=type;input.value=value;
  if(type==='text'){input.maxLength=40;input.oninput=()=>oninput(input.value);}else{input.min=2;input.max=12;input.step=1;input.onchange=()=>oninput(input.value);}
  label.append(input);parent.append(label);return input;
 }
 const main=el('div','ca-editor-mainfields');
 field(main,'收藏分区名称',rec.name,v=>{rec.name=v;editor.querySelector('select').options[editIndex].textContent=v||'未命名分区';});
 field(main,'主街道路名',rec.street,v=>{rec.street=v;});
 field(main,'地点档案数量',rec.count,v=>{const n=Math.round(Number(v));rec.count=Number.isFinite(n)?clamp(n,2,12):rec.count;for(let i=rec.children.length;i<rec.count;i++)rec.children.push({name:(rec.name||'分区')+' · 地点 '+(i+1),street:(rec.street||'街道')+' '+(i+1)+'号路'});editorFields();},'number');
 fields.append(main);
 const group=el('div','ca-editor-children');
 for(let j=0;j<rec.count;j++){const row=el('div','ca-editor-row');row.append(el('span','','地点 '+(j+1)));field(row,'地点名称',rec.children[j].name,v=>{rec.children[j].name=v;});field(row,'街道名称',rec.children[j].street,v=>{rec.children[j].street=v;});group.append(row);}
 fields.append(group);
}
$('.mem-edit').addEventListener('click',openEditor);
window.addEventListener('tking:themechange',()=>{if(editor.open)editor.close();config=read();temporarySign=-1;mode='archive';selected=null;corner=-1;child=-1;page=0;hoverRegion=-1;focusRegion=-1;burst=null;mx=0;my=0;pointer.inside=false;for(const tile of tiles)tile.energy=0;buildCornerControls();renderMode();resize();});
window.addEventListener('resize',resize,{passive:true});
if('ResizeObserver'in window)new ResizeObserver(resize).observe(view);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){resize();requestFrame();}else if(frame){cancelAnimationFrame(frame);frame=0;}},{rootMargin:'80px'}).observe(root);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame){cancelAnimationFrame(frame);frame=0;}}else requestFrame();});
reduced.addEventListener?.('change',()=>requestFrame());
buildCornerControls();renderMode();resize();
})();
