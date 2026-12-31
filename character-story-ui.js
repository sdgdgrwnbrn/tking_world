/* Add-on only. Reuses the original .lightbox-item click handler; no profile
   storage changes, no image mutations and no changes to the other modules. */
(() => {
  'use strict';
  const root = document.getElementById('tkStoryArchive');
  if (!root || root.dataset.storyUiReady) return;
  const buttons = Array.from(root.querySelectorAll('.tk-story-tab'));
  const cards = Array.from(root.querySelectorAll('.char-story-item'));
  if (buttons.length !== 3 || cards.length !== 3) return;
  root.dataset.storyUiReady = 'true';

  let hovered = -1, focused = -1;
  const lightbox = document.getElementById('lightbox');
  let openedFrom = null;
  const refresh = () => {
    const active = hovered >= 0 ? hovered : focused;
    for (let i = 0; i < cards.length; i++) {
      buttons[i].classList.toggle('is-story-highlight', i === active);
      cards[i].classList.toggle('is-story-highlight', i === active);
    }
  };
  const enter = i => { hovered = i; refresh(); };
  const leave = i => { if (hovered === i) hovered = -1; refresh(); };
  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') enter(i); });
    button.addEventListener('pointerleave', () => leave(i));
    button.addEventListener('focus', () => { focused = i; refresh(); });
    button.addEventListener('blur', () => { if (focused === i) focused = -1; refresh(); });
    button.addEventListener('click', () => {
      // Native button keyboard and touch activation both follow this path.
      // Dispatch the already-bound click on the matching original figure.
      cards[i].click();
      if (lightbox && !lightbox.hidden) {
        openedFrom = button;
        lightbox.querySelector('.lightbox-close')?.focus({preventScroll:true});
      }
    });
    cards[i].addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') enter(i); });
    cards[i].addEventListener('pointerleave', () => leave(i));
  });
  const clear = () => { hovered = -1; focused = -1; refresh(); };
  window.addEventListener('tking:themechange', clear);
  if (lightbox && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      if (!lightbox.hidden || !openedFrom) return;
      const button = openedFrom;
      openedFrom = null;
      if (lightbox.contains(document.activeElement) || document.activeElement === document.body) {
        button.focus({preventScroll:true});
      }
    }).observe(lightbox,{attributes:true,attributeFilter:['hidden']});
  }

  // One-time fine, irregular thread drawings, adapted from the user's
  // second section's static cobweb treatment. Hidden outside scarlet mode.
  const drawWeb = (canvas, seed) => {
    const c = canvas.getContext('2d');
    if (!c) return;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.lineCap = 'round';
    const strand = (a,b,bend,alpha,width) => {
      const dx=b[0]-a[0],dy=b[1]-a[1];
      c.beginPath(); c.moveTo(a[0],a[1]);
      c.quadraticCurveTo((a[0]+b[0])/2-dy*bend,(a[1]+b[1])/2+dx*bend,b[0],b[1]);
      c.lineWidth=width;
      c.strokeStyle='rgba(232,96,113,'+alpha+')';
      c.stroke();
    };
    const web = (center, radii, n, phase) => {
      const [cx,cy]=center, [rx,ry]=radii;
      const rays=Array.from({length:n},(_,i)=>{
        const a=phase+i*2*Math.PI/n+(rnd()-.5)*.17, r=.83+rnd()*.25;
        return [Math.cos(a)*rx*r, Math.sin(a)*ry*r];
      });
      const at=(v,t)=>[cx+v[0]*t,cy+v[1]*t];
      rays.forEach(v=>strand(center,at(v,1),(rnd()-.5)*.055,.55+rnd()*.31,1.1+rnd()*.65));
      for(let j=1;j<=7;j++) {
        const t=j/7;
        for(let i=0;i<n;i++) {
          if(j===7&&rnd()<.18)continue;
          strand(at(rays[i], t*(.94+rnd()*.08)), at(rays[(i+1)%n],t*(.94+rnd()*.08)),
            -.17-rnd()*.10,(.54+rnd()*.22)*(1-.37*t),.75+rnd()*.58);
        }
      }
    };
    web([34,10],[420,245],15,.22);
    web([9,145],[185,155],11,.56);
    for(let i=0;i<6;i++){
      const x=70+rnd()*340;
      strand([x,0],[x*.45+rnd()*60,85+rnd()*170],(rnd()-.5)*.09,.22+rnd()*.2,.75);
    }
  };
  root.querySelectorAll('.tk-story-web').forEach((canvas,i)=>drawWeb(canvas, 632+i*859));
})();
