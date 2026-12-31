/* TKing's original orbital scene transitions, with a single committed iris handoff. */
(() => {
  'use strict';
  let running=false,activeArchive=null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function origin(trigger){
    const r=trigger.getBoundingClientRect(),w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);
    const x=Math.min(w,Math.max(0,r.left+r.width/2)),y=Math.min(h,Math.max(0,r.top+r.height/2));
    return {x,y,radius:Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+24};
  }
  function setOrigin(el,o){
    el.style.setProperty('--cut-x',o.x+'px');
    el.style.setProperty('--cut-y',o.y+'px');
    el.style.setProperty('--cut-radius',o.radius+'px');
    el.style.setProperty('--cut-diameter',o.radius*2+'px');
  }
  function play(kind,trigger,commit,nativeModal=false){
    if(running)return false;
    if(reduced.matches){commit();return true;}
    running=true;
    const isConsole=kind==='console'||nativeModal;
    const o=origin(trigger);
    const curtain=document.createElement('div');
    curtain.className='tk-cutscene '+(isConsole?'tk-cutscene--console tk-console-soft':'tk-cutscene--orbit');
    curtain.setAttribute('aria-hidden','true');setOrigin(curtain,o);
    const target=isConsole?null:document.getElementById('racePickOverlay');
    if(target){setOrigin(target,o);target.classList.add('tk-orbit-reveal');}
    if(isConsole){
      curtain.innerHTML='<i class="tk-cut-plane tk-cut-c"></i><i class="tk-cut-line"></i><div class="tk-cut-mark"><i></i><i></i><i></i></div>';
    }else{
      curtain.innerHTML='<i class="tk-orbit-wave tk-wave-light"></i><i class="tk-orbit-wave tk-wave-echo"></i><i class="tk-orbit-wave tk-wave-arc"></i><i class="tk-orbit-spark"></i>';
      document.body.classList.add('tk-archive-transition');
    }
    let finished=false,commitTimer=0,safetyTimer=0,irisDone=false,waveDone=false,committed=false;
    const finish=()=>{
      if(finished)return;finished=true;
      clearTimeout(commitTimer);clearTimeout(safetyTimer);
      curtain.removeEventListener('animationend',onWaveEnd);
      target?.removeEventListener('animationend',onIrisEnd);
      // Both entry classes are removed together. The ready class stays until
      // closeFan hides the scene: no reactivation of its generic fade.
      if(target)target.classList.remove('tk-orbit-reveal','tk-archive-enter');
      curtain.remove();trigger.classList.remove('tk-cut-pressed');
      if(!isConsole){document.body.classList.remove('tk-archive-transition');activeArchive=null;}
      running=false;
    };
    function checkHandoff(){if(committed&&irisDone&&waveDone)finish();}
    function onIrisEnd(e){if(e.target===target&&e.animationName==='tk-iris-reveal'){irisDone=true;checkHandoff();}}
    function onWaveEnd(e){if(e.animationName==='tk-orbit-arc'){waveDone=true;checkHandoff();}}
    if(!isConsole){
      activeArchive=finish;
      target?.addEventListener('animationend',onIrisEnd);
      curtain.addEventListener('animationend',onWaveEnd);
    }
    trigger.classList.add('tk-cut-pressed');document.body.append(curtain);
    commitTimer=window.setTimeout(()=>{
      if(finished)return;
      try{commit();}catch(e){finish();throw e;}
      committed=true;trigger.classList.remove('tk-cut-pressed');
      if(isConsole){
        curtain.classList.add('tk-console-handoff');
        safetyTimer=window.setTimeout(finish,670);
      }else{
        if(!target||target.hidden){finish();return;}
        // Browser animation-completion events, rather than an estimated reveal
        // duration, control the handoff. Timeout handles background tabs and
        // an animation cancelled by a browser setting.
        safetyTimer=window.setTimeout(finish,1600);
        checkHandoff();
      }
    },isConsole?210:80);
    return true;
  }
  window.TKingCutscene={play,cancelArchive(){activeArchive?.();}};
})();
