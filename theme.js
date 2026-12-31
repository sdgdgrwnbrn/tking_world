/* TKing: in-place, atomic visual switch; independent persistent profiles. */
(() => {
  'use strict';
  const root = document.documentElement;
  const normal = document.getElementById('themeNormal'), scarlet = document.getElementById('themeScarlet');
  const themeKey = 'tking-active-theme-v1';
  const tabKey = 'tking-tab-profile-v1';
  const isMode = x => x === 'normal' || x === 'scarlet';
  const url = new URL(location.href);
  let preferred = 'normal';
  try { const saved = localStorage.getItem(themeKey); if (isMode(saved)) preferred = saved; } catch(e) {}
  const requested = url.searchParams.get('mode');
  let tabMode = null;
  try { tabMode = sessionStorage.getItem(tabKey); } catch(e) {}
  let mode = isMode(requested) ? requested : isMode(tabMode) ? tabMode : preferred;
  try { sessionStorage.setItem(tabKey, mode); } catch(e) {}
  const namespace = () => 'tking-profile-v1:' + mode + ':';
  const caption = () => mode === 'scarlet' ? '红黑模式' : '正常模式';

  // Unmodified legacy keys act only as a read-only baseline of this version.
  // A JSON null is a tombstone: a reset must not revive a legacy setting.
  // Copy-on-write avoids doubling the quota used by large old profile values.
  const storage = Object.freeze({
    getItem(key) {
      key = String(key);
      const own = localStorage.getItem(namespace() + key);
      if (own !== null) {
        const value = JSON.parse(own);
        return value === null ? null : String(value);
      }
      return localStorage.getItem(key);
    },
    setItem(key, value) { localStorage.setItem(namespace() + String(key), JSON.stringify(String(value))); },
    removeItem(key) { localStorage.setItem(namespace() + String(key), 'null'); }
  });
  // Hold all in-flight image saves until they have committed before switching.
  const pending = new Set();
  function track(task) {
    const p = Promise.resolve(task);
    pending.add(p);
    p.then(()=>pending.delete(p),()=>pending.delete(p));
    return p;
  }
  const preparers = [];
  function registerVisuals(prepare, commit, dispose) { preparers.push({prepare,commit,dispose}); }
  window.TKingProfile = Object.freeze({get mode(){return mode;},get caption(){return caption();},get namespace(){return namespace();},storage,track,registerVisuals});

  let switching = false, commitToken = 0;
  const getButton = () => document.getElementById('themeSwitch');
  function updateButton() {
    const button = getButton();
    if (!button) return;
    button.setAttribute('aria-checked', String(mode === 'scarlet'));
    button.querySelector('.theme-switch-label').textContent = switching ? '正在切换…' : caption();
    button.title = mode === 'scarlet' ? '切换到正常模式（独立内容）' : '切换到红黑模式（独立内容）';
    button.disabled = switching;
  }
  function apply() {
    (mode === 'scarlet' ? scarlet : normal).media = 'all';
    (mode === 'scarlet' ? normal : scarlet).media = 'not all';
    root.dataset.theme = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'scarlet' ? '#100d10' : '#fffaf5');
    updateButton();
  }
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const painted = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  async function setMode(next) {
    if (!isMode(next) || switching) return false;
    if (next === mode) return true;
    // Native editors and cutscenes must finish first, so no outgoing draft
    // or timer can write to the incoming profile.
    if (document.querySelector('dialog[open], .work-flip-overlay.is-visible, .magnet-detail-overlay.is-visible, .archive-dialog:not([hidden]), .race-pick-overlay:not([hidden]), .char-modal:not([hidden]), .cc-transition.running, .tk-cutscene')) return false;
    const previousMode = mode;
    if (!window.dispatchEvent(new CustomEvent('tking:beforethemechange',{cancelable:true,detail:{mode:next,previousMode}}))) return false;
    switching = true; updateButton();
    document.activeElement?.blur?.();
    const rootClass = 'tk-profile-preparing';
    root.classList.add(rootClass);
    let prepared = [], veil = null;
    try {
      while (pending.size) await Promise.allSettled([...pending]);
      prepared = await Promise.all(preparers.map(h=>h.prepare(next)));
      while (pending.size) await Promise.allSettled([...pending]);
      // All upcoming artwork is decoded before changing anything visible.
      // One synchronous commit; no page reload, no intermediate default art.
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        veil = document.createElement('div');
        veil.className = 'tk-theme-blink';
        for (const side of ['upper','lower']) {
          const lid = document.createElement('div');
          lid.className = 'tk-blink-lid tk-blink-' + side;
          veil.appendChild(lid);
        }
        veil.setAttribute('aria-hidden','true');
        document.body.appendChild(veil);
        await painted();
        veil.classList.add('is-closed');
        await wait(330);
        // The eyelids completely overlap before the hidden profile commit.
        veil.classList.add('is-sealed');
        await painted();
      }
      root.classList.add('tk-profile-commit');const token=++commitToken;
      mode = next;
      apply();
      preparers.forEach((h,i)=>h.commit(prepared[i]));
      window.dispatchEvent(new CustomEvent('tking:themechange',{detail:{mode,previousMode}}));
      try { localStorage.setItem(themeKey, mode); } catch(e) {}
      try { sessionStorage.setItem(tabKey, mode); } catch(e) {}
      if (isMode(requested)) { try { const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u.href); } catch(e) {} }
      const hint=document.querySelector('.ui-hint');if(hint)hint.textContent='正在编辑：'+caption()+'。文字、图片与设置只保存在此模式。';
      await painted();
      if(token===commitToken)root.classList.remove('tk-profile-commit');
      if (veil) {
        // Hold black briefly, with new images already committed and painted.
        await wait(85);
        veil.classList.remove('is-sealed');
        await painted();
        veil.classList.remove('is-closed');
        await wait(470);
      }
      return true;
    } catch(e) {
      console.warn('模式切换未完成',e);
      prepared.forEach((v,i)=>preparers[i]?.dispose?.(v));
      root.classList.remove('tk-profile-commit');
      return false;
    } finally {
      veil?.remove(); switching=false;root.classList.remove(rootClass);updateButton();
    }
  }
  window.TKingTheme = Object.freeze({
    get mode(){return mode;}, setMode,
    color(normalColor,scarletColor){return mode === 'scarlet' ? scarletColor : normalColor;}
  });
  apply();
  document.addEventListener('DOMContentLoaded',()=>{
    updateButton();
    getButton()?.addEventListener('click',()=>setMode(mode === 'normal' ? 'scarlet' : 'normal'));
    const hint=document.querySelector('.ui-hint');if(hint)hint.textContent='正在编辑：'+caption()+'。文字、图片与设置只保存在此模式。';
  },{once:true});
})();
