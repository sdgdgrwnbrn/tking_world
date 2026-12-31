/* Independent, responsive stage-relative positions for the collection panel and recorder. */
(()=>{
'use strict';
const stage=document.querySelector('.collection-desk-stage');
if(!stage)return;
const store=()=>window.TKingProfile.storage;
const panelKey=()=>window.TKingProfile.mode==='scarlet'?'tking-scarlet-panel-position-v1':'tking-normal-panel-position-v1';
function movable(element,grip,key,face=null){
 if(!element||!grip)return;
 let drag=null,suppressClick=false,position=null;
 const clamp=(n,m)=>Math.max(0,Math.min(Math.max(0,m),n));
 function place(x,y){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return null;
  x=clamp(x,w-element.offsetWidth);y=clamp(y,h-element.offsetHeight);
  element.style.setProperty('--tk-dx',(x-element.offsetLeft)+'px');
  element.style.setProperty('--tk-dy',(y-element.offsetTop)+'px');
  element.classList.add('tk-drag-position');
  position={x:x/w,y:y/h};
  return position;
 }
 function save(){if(position)try{store().setItem(key(),JSON.stringify(position));}catch(e){console.warn('位置保存失败',e);}}
 function restore(){
  element.classList.remove('tk-drag-position');position=null;
  try{
   const p=JSON.parse(store().getItem(key())||'null');
   if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))place(p.x*stage.clientWidth,p.y*stage.clientHeight);
  }catch{}
 }
 function reset(){try{store().removeItem(key());}catch{}restore();}
 function start(e){
  if(e.button!==0||drag||document.documentElement.classList.contains('tk-profile-preparing'))return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const left=position?position.x*w:element.offsetLeft,top=position?position.y*h:element.offsetTop;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left,top,moved:false,target:e.currentTarget};
  suppressClick=false;
  e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  drag.moved=true;element.classList.add('tk-dragging');e.preventDefault();
  place(drag.left+dx,drag.top+dy);
 }
 function finish(e){
  if(!drag||(e&&e.pointerId!==drag.id))return;
  const d=drag;drag=null;element.classList.remove('tk-dragging');
  if(d.moved){save();suppressClick=d.target===face;setTimeout(()=>{suppressClick=false;},350);}
  if(d.target.hasPointerCapture?.(d.id))d.target.releasePointerCapture(d.id);
 }
 function keymove(e){
  if(e.key==='Enter'||e.key===' '||e.key==='Home'){e.preventDefault();reset();return;}
  const step=e.shiftKey?24:8;
  const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(!delta)return;e.preventDefault();
  const x=position?position.x*stage.clientWidth:element.offsetLeft,y=position?position.y*stage.clientHeight:element.offsetTop;
  place(x+delta[0],y+delta[1]);save();
 }
 for(const target of [grip,face].filter(Boolean)){
  target.addEventListener('pointerdown',start);
  target.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(name,finish);
 }
 if(face)face.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 grip.addEventListener('dblclick',reset);grip.addEventListener('keydown',keymove);
 window.addEventListener('tking:beforethemechange',()=>finish());
 window.addEventListener('tking:themechange',restore);
 let resizeFrame=0;
 function fit(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(!drag&&position)place(position.x*stage.clientWidth,position.y*stage.clientHeight);});}
 window.addEventListener('resize',fit);
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(fit);observer.observe(stage);observer.observe(element);}
 restore();
}
const panel=stage.querySelector('.collection-desk-paper');
movable(panel,panel?.querySelector('.tk-panel-grip'),panelKey);
const recorder=stage.querySelector('.tk-recorder');
movable(recorder,recorder?.querySelector('.tk-recorder-grip'),()=> 'tking-voice-recorder-position-v1',recorder?.querySelector('.tk-recorder-device'));
})();
