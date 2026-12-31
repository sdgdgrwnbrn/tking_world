/* TKing original simulated audio recording visualization. No microphone,
   audio, network, or third-party dependencies. Draw only while open. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const dialog=$('tkVoiceDialog'),player=$('tkRecorderOpen'),canvas=$('tkVoiceWave');
if(!dialog||!player||!canvas)return;
const ctx=canvas.getContext('2d');
const speaker=$('tkVoiceSpeaker'),narration=$('tkVoiceNarration'),editor=$('tkVoiceEditor');
const titleInput=$('tkVoiceTitleInput'),textInput=$('tkVoiceTextInput'),status=$('tkVoiceStatus');
const key='tking-voice-narration-v1';
const profile=()=>window.TKingProfile;
const isScarlet=()=>profile().mode==='scarlet';
const defaults={
 normal:{title:'TKING',text:'喂，能听见吗？\n今天也想把这段小小的故事留给你。'},
 scarlet:{title:'TKING / 未知来电',text:'……你能听到我的声音吗？\n这段录音，似乎还没有结束。'}
};
function read(){
 const d=defaults[profile().mode]||defaults.normal;
 try{
  const p=JSON.parse(profile().storage.getItem(key)||'null');
  if(p&&typeof p==='object')return {title:typeof p.title==='string'?p.title:d.title,text:typeof p.text==='string'?p.text:d.text};
 }catch{}
 return {...d};
}
function render(){
 const p=read();speaker.textContent=p.title;narration.textContent=p.text;
}
function hideEditor(){editor.hidden=true;status.textContent='';}
function edit(){
 if(editor.hidden){const p=read();titleInput.value=p.title;textInput.value=p.text;editor.hidden=false;status.textContent='';titleInput.focus();}
 else hideEditor();
}
$('tkVoiceEdit').addEventListener('click',edit);
$('tkVoiceCancel').addEventListener('click',hideEditor);
editor.addEventListener('submit',e=>{
 e.preventDefault();
 try{
  profile().storage.setItem(key,JSON.stringify({title:titleInput.value,text:textInput.value}));
  render();hideEditor();$('tkVoiceEdit').focus({preventScroll:true});
 }catch{status.textContent='保存失败，请检查浏览器储存空间。';}
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,last=0,start=0,w=0,h=0,outerPaint=null,innerPaint=null,colors=null;
const count=760;
const up=new Float32Array(count+1),down=new Float32Array(count+1),voice=new Float32Array(count+1);
const tau=Math.PI*2;
function bell(x,c,s){
 const q=Math.abs(x-c);const distance=Math.min(q,1-q)/s;
 return Math.exp(-distance*distance);
}
function fit(){
 if(!ctx||!dialog.open)return;
 const r=canvas.getBoundingClientRect();
 // One bounded buffer and 30fps; no blur filters or per-frame allocations.
 const dpr=Math.min(devicePixelRatio||1,1.3);
 w=Math.max(2,Math.min(1600,Math.round(r.width*dpr)));
 h=Math.max(2,Math.min(550,Math.round(r.height*dpr)));
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 const scarlet=isScarlet();
 colors=scarlet?{
  edge:'rgba(104,7,17,0)',outer:'rgba(182,15,30,.78)',center:'rgba(204,27,44,.9)',
  innerEdge:'rgba(129,12,27,.06)',inner:'rgba(244,41,60,.58)',innerCenter:'rgba(255,38,54,.48)',
  baseline:'rgba(205,34,51,.22)',stroke:'rgba(255,246,235,.98)',strokeUnder:'rgba(245,78,84,.45)'
 }:{
  edge:'rgba(218,166,181,0)',outer:'rgba(212,132,158,.42)',center:'rgba(203,125,154,.59)',
  innerEdge:'rgba(231,187,202,.03)',inner:'rgba(224,165,188,.55)',innerCenter:'rgba(232,165,187,.64)',
  baseline:'rgba(179,126,151,.19)',stroke:'rgba(255,253,248,.98)',strokeUnder:'rgba(179,116,150,.42)'
 };
 outerPaint=ctx.createLinearGradient(0,0,0,h);
 for(const [pos,col] of [[0,colors.edge],[.19,colors.outer],[.5,colors.center],[.81,colors.outer],[1,colors.edge]])outerPaint.addColorStop(pos,col);
 innerPaint=ctx.createLinearGradient(0,0,0,h);
 for(const [pos,col] of [[0,colors.innerEdge],[.29,colors.inner],[.5,colors.innerCenter],[.71,colors.inner],[1,colors.innerEdge]])innerPaint.addColorStop(pos,col);
}
function envelopePath(scale,paint){
 const mid=h*.5;ctx.beginPath();
 for(let i=0;i<=count;i++){
  const x=i/count*w,y=mid-up[i]*scale;
  if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 for(let i=count;i>=0;i--)ctx.lineTo(i/count*w,mid+down[i]*scale);
 ctx.closePath();ctx.fillStyle=paint;ctx.fill();
}
function draw(t){
 if(!ctx||!w||!h)return;
 ctx.clearRect(0,0,w,h);
 const mid=h*.5,base=h*.48;
 // Several time-varying, travelling syllable clusters with harmonics.
 // All terms repeat seamlessly; there is always a little live carrier.
 for(let i=0;i<=count;i++){
  const x=i/count,phase=((x+t*.058)%1+1)%1;
  const a=bell(phase,.17,.096),b=bell(phase,.39,.065),c=bell(phase,.58,.12),d=bell(phase,.81,.043);
  const words=.62*a+.39*b+.53*c+.36*d;
  const syllable=.47+.53*Math.abs(Math.sin(tau*(phase*9.2-t*.41))*.67+Math.sin(tau*(phase*16.5+t*.21))*.33);
  const strength=Math.min(1,.047+words*syllable*(.95+.18*Math.sin(t*1.4+phase*7)));
  const tooth1=.15+.85*Math.pow(Math.abs(
   .58*Math.sin(i*.83+t*10.8+1.9*Math.sin(i*.14-t*1.6))+
   .28*Math.sin(i*1.71-t*7.1)+.14*Math.sin(i*2.83+t*16.2)),1.25);
  const tooth2=.15+.85*Math.pow(Math.abs(
   .59*Math.sin(i*.92-t*9.7+2*Math.sin(i*.11+t*1.9))+
   .27*Math.sin(i*1.83+t*8.5)+.14*Math.sin(i*2.67-t*14.7)),1.2);
  const edge=.42+.58*Math.sin(Math.PI*x)**.45;
  up[i]=base*strength*edge*(.24+.97*tooth1);
  down[i]=base*strength*edge*(.24+.97*tooth2);
  const carrier=Math.sin(i*1.83+t*11.7)*.44+Math.sin(i*2.71-t*19.2)*.35+Math.sin(i*.79+t*14.1)*.21;
  voice[i]=carrier*(1.1+base*strength*.09);
 }
 ctx.globalAlpha=.19;envelopePath(1.17,outerPaint);ctx.globalAlpha=1;
 envelopePath(1,outerPaint);
 envelopePath(.59,innerPaint);
 ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(w,mid);ctx.strokeStyle=colors.baseline;ctx.lineWidth=1;ctx.stroke();
 ctx.beginPath();
 for(let i=0;i<=count;i++){const x=i/count*w,y=mid+voice[i];if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=colors.strokeUnder;ctx.lineWidth=Math.max(3,h*.014);ctx.stroke();
 ctx.strokeStyle=colors.stroke;ctx.lineWidth=Math.max(1.35,h*.0055);ctx.stroke();
}
function loop(now){
 if(!dialog.open||motion.matches){frame=0;return;}
 if(!document.hidden&&now-last>=31){last=now;draw((now-start)/1000);}
 frame=requestAnimationFrame(loop);
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function startWave(){
 stop();fit();start=performance.now();draw(0);
 if(ctx&&!motion.matches)frame=requestAnimationFrame(loop);
}
function open(){
 if(dialog.open||document.documentElement.classList.contains('tk-profile-preparing'))return;
 // Existing native dialogs and scene transitions keep their original priority.
 if(document.querySelector('dialog[open], .tk-cutscene, .race-pick-overlay:not([hidden]), .archive-dialog:not([hidden]), .char-modal:not([hidden]), .work-flip-overlay.is-visible, .magnet-detail-overlay.is-visible'))return;
 render();hideEditor();dialog.showModal();$('tkVoiceClose').focus({preventScroll:true});startWave();
}
player.addEventListener('click',open);
$('tkVoiceClose').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{stop();hideEditor();player.focus({preventScroll:true});});
dialog.addEventListener('cancel',()=>{stop();hideEditor();});
window.addEventListener('resize',()=>{if(dialog.open){fit();draw((performance.now()-start)/1000);}});
motion.addEventListener?.('change',()=>{if(dialog.open)startWave();});
window.addEventListener('tking:themechange',()=>{if(!dialog.open)render();});
render();
})();
