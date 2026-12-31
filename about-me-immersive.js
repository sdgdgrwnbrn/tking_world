/* Local video: keep original frames and audio, add scoped control and signal layers. */
(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const stage=get('aboutMeStage'), video=get('aboutMeVideo'), controls=get('aboutMeControls');
  if(!stage||!video||!controls) return;
  const play=get('aboutMePlay'), bigPlay=get('aboutMeBigPlay'), time=get('aboutMeTime'),
    seek=get('aboutMeSeek'), mute=get('aboutMeMute'), volume=get('aboutMeVolume'),
    full=get('aboutMeFullscreen'), status=get('aboutMeStatus');
  if([play,bigPlay,time,seek,mute,volume,full,status].some(x=>!x))return;

  // Seeded data glyphs, independently drifting in the two edge bands.
  // No layout work is performed on each animation frame.
  let seed=0x4b1d9c7f;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const alphabet='0011010123456789ABCDEF';
  const banks=[...stage.querySelectorAll('.about-me-code-bank')];
  banks.forEach((bank,side)=>{
    const fragment=document.createDocumentFragment();
    for(let i=0;i<10;i++){
      const column=document.createElement('span');
      column.className='about-me-code-column';
      const length=12+Math.floor(rand()*14);
      column.textContent=Array.from({length},()=>alphabet[Math.floor(rand()*alphabet.length)]).join('\n');
      const fraction=(i+.5)/10;
      column.style.setProperty('--col-x',((side?1-fraction:fraction)*100).toFixed(1)+'%');
      column.style.setProperty('--col-duration',(19+rand()*21).toFixed(2)+'s');
      column.style.setProperty('--col-delay',(-rand()*35).toFixed(2)+'s');
      column.style.setProperty('--col-alpha',(.36+rand()*.54).toFixed(2));
      column.style.setProperty('--static-y',((rand()-.15)*60).toFixed(1)+'vh');
      fragment.append(column);
    }
    bank.append(fragment);
  });
  function measure(){stage.style.setProperty('--rain-distance',Math.ceil(stage.clientHeight*1.04)+'px')}
  measure();
  if('ResizeObserver' in window)new ResizeObserver(measure).observe(stage);
  else window.addEventListener('resize',measure,{passive:true});
  let inView=true;
  const updateVisibility=()=>stage.classList.toggle('is-visible',inView&&!document.hidden);
  if('IntersectionObserver' in window){
    inView=false;
    new IntersectionObserver(entries=>{
      const e=entries.find(entry=>entry.target===stage);
      if(e){inView=e.isIntersecting;updateVisibility();
        // A presentation film should not continue sounding from an offscreen section.
        if(!inView&&!document.fullscreenElement&&!video.paused)video.pause();
      }
    },{threshold:0}).observe(stage);
  }
  updateVisibility();
  document.addEventListener('visibilitychange',()=>{
    updateVisibility();
    if(document.hidden&&!video.paused)video.pause();
  });

  const source = get('aboutMeSource');
  if (!source?.getAttribute('src')?.trim()) {
    video.controls = false;
    controls.hidden = true;
    bigPlay.hidden = true;
    return;
  }
  video.preload = 'metadata';

  const format=t=>{
    const secs=Math.max(0,Math.floor(Number.isFinite(t)?t:0));
    return String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
  };
  function updateTime(){
    const duration=Number.isFinite(video.duration)?video.duration:0;
    seek.max=duration>0?String(duration):'40';
    if(!seeking)seek.value=String(video.currentTime||0);
    time.textContent=format(video.currentTime)+' / '+(duration>0?format(duration):'00:40');
    seek.setAttribute('aria-valuetext',format(video.currentTime)+' / '+format(duration));
  }
  function updatePlay(){
    const paused=video.paused||video.ended;
    play.querySelector('span').textContent=paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',paused?'播放视频':'暂停视频');
    play.title=paused?'播放视频':'暂停视频';
    bigPlay.hidden=!paused;
  }
  function updateVolume(){
    const quiet=video.muted||video.volume===0;
    mute.querySelector('span').textContent=quiet?'♪̸':'♪';
    mute.setAttribute('aria-pressed',String(quiet));
    mute.setAttribute('aria-label',quiet?'取消静音':'静音');
    mute.title=quiet?'取消静音':'静音';
    volume.value=quiet?'0':String(video.volume);
  }
  let seeking=false, lastVolume=1;
  function togglePlayback(){
    status.textContent='';
    if(!video.paused&&!video.ended){video.pause();return;}
    if(video.ended)video.currentTime=0;
    if(video.error){video.load();}
    try{Promise.resolve(video.play()).catch(()=>{status.textContent='暂时无法播放，请再次点击播放。';updatePlay()})}
    catch(_){status.textContent='暂时无法播放，请再次点击播放。';updatePlay()}
  }
  play.addEventListener('click',togglePlayback);
  bigPlay.addEventListener('click',togglePlayback);
  video.addEventListener('click',togglePlayback);
  seek.addEventListener('pointerdown',()=>{seeking=true});
  seek.addEventListener('input',()=>{
    if(Number.isFinite(video.duration)){
      video.currentTime=Math.min(video.duration,Math.max(0,Number(seek.value)));
      updateTime();
    }
  });
  ['change','pointerup','pointercancel','blur'].forEach(e=>seek.addEventListener(e,()=>{seeking=false;updateTime()}));
  mute.addEventListener('click',()=>{
    if(video.muted||video.volume===0){
      if(video.volume===0)video.volume=lastVolume||1;
      video.muted=false;
    }else{lastVolume=video.volume;video.muted=true}
    updateVolume();
  });
  volume.addEventListener('input',()=>{
    const v=Number(volume.value);video.volume=v;video.muted=v===0;
    if(v>0)lastVolume=v;
    updateVolume();
  });
  function updateFullscreen(){
    const active=document.fullscreenElement===stage;
    full.setAttribute('aria-label',active?'退出全屏':'全屏播放');
    full.title=active?'退出全屏':'全屏播放';
    full.setAttribute('aria-pressed',String(active));
    measure();
  }
  full.addEventListener('click',async()=>{
    try{
      if(document.fullscreenElement===stage)await document.exitFullscreen();
      else if(stage.requestFullscreen)await stage.requestFullscreen();
      else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
      else status.textContent='当前浏览器不支持全屏。';
    }catch(_){status.textContent='无法进入全屏，请在浏览器中允许全屏播放。'}
    updateFullscreen();
  });
  document.addEventListener('fullscreenchange',updateFullscreen);
  ['loadedmetadata','durationchange','timeupdate','seeking','seeked'].forEach(e=>video.addEventListener(e,updateTime));
  ['playing','play','pause','ended'].forEach(e=>video.addEventListener(e,updatePlay));
  video.addEventListener('volumechange',updateVolume);
  video.addEventListener('error',()=>{status.textContent='视频加载失败，请检查外部视频链接是否可直接播放。';updatePlay()});
  // Native UI stays enabled as a fallback until the custom UI is ready.
  video.controls=false;
  controls.hidden=false;
  updateTime();updatePlay();updateVolume();updateFullscreen();
})();
