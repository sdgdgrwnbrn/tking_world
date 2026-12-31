// 图片点击放大 + 本地 UI 上传面板。学生一般不需要改这个文件。

/* ---------- 作品卡片：中央 3D 翻面阅读 ---------- */
const flipOverlay = document.getElementById('workFlipOverlay');
const flipCard = document.getElementById('workFlipCard');
const flipImage = document.getElementById('workFlipImage');
const flipCaption = document.getElementById('workFlipCaption');
const flipBack = document.getElementById('workFlipBack');
const flipText = document.getElementById('workFlipText');
const flipClose = document.getElementById('workFlipClose');
const flipSaveButton = document.getElementById('flipSaveButton');
const flipSaveStatus = document.getElementById('flipSaveStatus');
const FLIP_STORY_KEY = 'tking-work-stories-v1';
let activeWorkIndex = 0;
function workStoryId(item) { return item.id || `work-${workCards.indexOf(item) + 1}`; }
function readWorkStories() {
  try { return JSON.parse(window.TKingProfile.storage.getItem(FLIP_STORY_KEY) || '{}'); }
  catch (error) { console.warn('无法读取作品故事：', error); return {}; }
}
function saveActiveWorkStory(showMessage = true) {
  const item = workCards[activeWorkIndex];
  if (!item || !flipText) return;
  const stories = readWorkStories();
  stories[workStoryId(item)] = flipText.innerText.replace(/\r/g, '');
  try {
    window.TKingProfile.storage.setItem(FLIP_STORY_KEY, JSON.stringify(stories));

    if (flipSaveStatus) flipSaveStatus.textContent = showMessage ? '已保存 · 下次打开仍会保留' : '正在编辑 · 已自动保存';
  } catch (error) {
    if (flipSaveStatus) flipSaveStatus.textContent = '保存失败：浏览器存储空间可能已满';
    console.error('作品故事保存失败：', error);
  }
}
const workCards = [...document.querySelectorAll('.gallery.grid-4 .lightbox-item')];

/* Spotlight ticket: gate reading until the physical stub has fallen away. */
const focusTear = document.getElementById('tkFocusTear');
const storyTitle = document.getElementById('tkTicketStoryTitle');
const ticketGallery = document.querySelector('.tk-ticket-gallery');
const restoreTicketsButton = document.getElementById('tkRestoreTickets');
const tornByMode = {normal:new Set(), scarlet:new Set()};
const tornTickets = () => tornByMode[window.TKingProfile.mode === 'scarlet' ? 'scarlet' : 'normal'];
const ticketReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let ticketPhase = 'closed', activeDrag = null, fallNode = null, fallTimer = 0, previousFocus = null;
function syncTicketRail() {
  ticketGallery.style.setProperty('--tk-view-width', document.documentElement.clientWidth + 'px');
  workCards.forEach(card => {
    const torn = tornTickets().has(workStoryId(card));
    card.classList.toggle('tk-ticket-collected', torn);
    card.tabIndex = torn ? 0 : -1;
  });
  restoreTicketsButton.disabled = tornTickets().size === 0;
}
syncTicketRail();
window.addEventListener('resize', syncTicketRail, {passive:true});
window.addEventListener('tking:themechange', syncTicketRail);
restoreTicketsButton.addEventListener('click', () => {
  if (ticketPhase !== 'closed' || !tornTickets().size) return;
  // Restore just the physical stubs for the active mode; never touch story storage.
  tornTickets().clear();
  syncTicketRail();
});

function releaseTicketDrag() {
  const id = activeDrag?.id;
  activeDrag = null;
  if (id != null && focusTear.hasPointerCapture(id)) focusTear.releasePointerCapture(id);
}
function clearTearPose() {
  releaseTicketDrag();
  flipCard.classList.remove('tk-spot-pulling');
  ['--tear-x','--tear-y','--tear-angle','--tear-progress'].forEach(p => flipCard.style.removeProperty(p));
}
function removeFall() {
  clearTimeout(fallTimer);fallTimer=0;
  if (fallNode) {fallNode.remove();fallNode=null;}
}
function showTicketReading() {
  if (ticketPhase === 'closed') return;
  removeFall();clearTearPose();
  ticketPhase = 'reading';
  focusTear.hidden = true;
  flipOverlay.classList.remove('tk-spot-dropping');
  flipOverlay.classList.add('tk-spot-reading');
  flipBack.hidden = false;
  storyTitle.textContent = flipCaption.textContent;
  // Move focus to the revealed reading view, never into an invisible control.
  flipBack.setAttribute('tabindex','-1');flipBack.focus({preventScroll:true});
}
function openWorkFlip(item) {
  if (ticketPhase !== 'closed') return;
  const img = item.querySelector('img'),caption = item.querySelector('figcaption');
  if (!img || !flipOverlay) return;
  activeWorkIndex = workCards.indexOf(item);
  if (activeWorkIndex < 0) return;
  previousFocus = document.activeElement;
  clearTearPose();removeFall();
  flipImage.src = img.src;flipImage.alt = img.alt || '作品预览';
  flipCaption.textContent = caption ? caption.innerText.replace(/\s+/g,' ').trim() : '';
  const stories = readWorkStories();
  flipText.textContent = Object.prototype.hasOwnProperty.call(stories,workStoryId(item)) ? stories[workStoryId(item)] : (item.dataset.note || '');
  if (flipSaveStatus) flipSaveStatus.textContent = '内容会自动保存在当前浏览器';
  flipOverlay.classList.remove('tk-spot-reading','tk-spot-dropping','tk-spot-right','tk-spot-enter');
  flipOverlay.classList.toggle('tk-spot-right',activeWorkIndex >= 2);
  focusTear.hidden = false;flipBack.hidden=true;
  ticketPhase = 'spotlight';flipOverlay.hidden=false;
  document.body.classList.add('work-flip-open');
  flipOverlay.classList.add('is-visible');
  if (tornTickets().has(workStoryId(item))) showTicketReading();
  else {flipOverlay.classList.add('tk-spot-enter');focusTear.focus({preventScroll:true});}
}
function closeWorkFlip() {
  if (ticketPhase === 'closed') return;
  if (ticketPhase === 'reading' && document.activeElement === flipText) flipText.blur();
  ticketPhase='closed';removeFall();clearTearPose();
  flipOverlay.classList.remove('is-visible','tk-spot-reading','tk-spot-dropping','tk-spot-enter');
  flipOverlay.hidden=true;flipBack.hidden=true;focusTear.hidden=false;
  flipImage.removeAttribute('src');document.body.classList.remove('work-flip-open');
  if (previousFocus?.isConnected && !previousFocus.closest('[hidden]') && previousFocus.getClientRects().length) previousFocus.focus({preventScroll:true});
  else workCards[activeWorkIndex]?.focus({preventScroll:true});
  previousFocus=null;
}
function detachTicket() {
  if (ticketPhase !== 'spotlight') return;
  ticketPhase='falling';
  const card=workCards[activeWorkIndex];
  const rect=focusTear.getBoundingClientRect();
  releaseTicketDrag();
  // The dropped piece is a separate element in viewport space, not part of the card.
  fallNode=focusTear.cloneNode(true);
  fallNode.removeAttribute('id');fallNode.removeAttribute('aria-label');
  fallNode.setAttribute('aria-hidden','true');fallNode.tabIndex=-1;fallNode.disabled=true;
  fallNode.classList.add('tk-ticket-falling-piece');
  Object.assign(fallNode.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  fallNode.style.setProperty('--fall-distance',Math.max(120,window.innerHeight-rect.top+rect.height+90)+'px');
  flipOverlay.appendChild(fallNode);
  flipOverlay.classList.add('tk-spot-dropping');
  flipClose.focus({preventScroll:true});
  clearTearPose();
  // Keep the empty footprint during the fall, then remove the stub entirely.
  tornTickets().add(workStoryId(card));syncTicketRail();
  const landed=()=>{if(ticketPhase==='falling')showTicketReading();};
  fallNode.addEventListener('animationend',landed,{once:true});
  fallTimer=setTimeout(landed,ticketReducedMotion.matches?0:1000);
}
workCards.forEach(item=>{
  item.addEventListener('click',event=>{
    if(event.target.closest('[contenteditable="true"]'))return;
    event.preventDefault();openWorkFlip(item);
  });
  item.addEventListener('keydown',event=>{
    if(event.target!==item || !['Enter',' '].includes(event.key))return;
    event.preventDefault();openWorkFlip(item);
  });
});
focusTear.addEventListener('pointerdown',e=>{
  if(ticketPhase!=='spotlight'||e.button!==0||!e.isPrimary)return;
  activeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,progress:0};
  focusTear.setPointerCapture(e.pointerId);flipCard.classList.add('tk-spot-pulling');
  e.stopPropagation();
});
focusTear.addEventListener('pointermove',e=>{
  if(!activeDrag||e.pointerId!==activeDrag.id)return;
  const dx=e.clientX-activeDrag.x,dy=e.clientY-activeDrag.y;
  const progress=Math.min(1,(Math.max(0,dy)+Math.abs(dx)*.35)/82);
  activeDrag.progress=progress;
  flipCard.style.setProperty('--tear-x',Math.max(-12,Math.min(12,dx*.15))+'px');
  flipCard.style.setProperty('--tear-y',(progress*progress*19)+'px');
  flipCard.style.setProperty('--tear-angle',(progress*12)+'deg');
  flipCard.style.setProperty('--tear-progress',(progress*100)+'%');
  e.preventDefault();
});
focusTear.addEventListener('pointerup',e=>{
  if(!activeDrag||e.pointerId!==activeDrag.id)return;
  const progress=activeDrag.progress;
  releaseTicketDrag();
  if(progress>=.85)detachTicket();else clearTearPose();
});
focusTear.addEventListener('pointercancel',clearTearPose);
focusTear.addEventListener('lostpointercapture',()=>{if(activeDrag)clearTearPose();});
focusTear.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)detachTicket();});
window.addEventListener('tking:beforethemechange',closeWorkFlip);
window.addEventListener('pagehide',closeWorkFlip);

// 底部四个章节入口也打开对应作品，不再跳到页面下方。
document.querySelectorAll('.game-chapter').forEach((chapter) => {
  chapter.addEventListener('click', (event) => {
    event.preventDefault();
    const index = Number(chapter.dataset.sceneIndex);
    if (workCards[index]) window.openCollectionChat(index);
  });
});
// 阅读区沿用原来的每张作品、每个模式独立保存的故事键。
flipText.addEventListener('input',()=>saveActiveWorkStory(false));
flipText.addEventListener('blur',()=>{if(ticketPhase==='reading')saveActiveWorkStory(false);});
flipSaveButton.addEventListener('click',()=>saveActiveWorkStory(true));
flipClose.addEventListener('click',closeWorkFlip);
flipOverlay.addEventListener('click',event=>{if(event.target===flipOverlay)closeWorkFlip();});
document.addEventListener('keydown',event=>{
  if(ticketPhase==='closed')return;
  if(event.key==='Escape'){event.preventDefault();closeWorkFlip();}
  if(event.key==='Tab'){
    const reachable=[flipClose,focusTear,flipText,flipSaveButton].filter(el=>!el.hidden&&!el.closest('[hidden]')&&getComputedStyle(el).visibility!=='hidden');
    const first=reachable[0],last=reachable[reachable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});

// 角色故事图仍使用原有的普通灯箱，不影响画廊四张作品的翻面交互。
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCap = document.getElementById('lightbox-cap');
const lightboxDesc = document.getElementById('lightbox-desc');
const lightboxKeywords = document.getElementById('lightbox-keywords');
const closeBtn = document.querySelector('.lightbox-close');
function closeLightbox() { if (lightbox) lightbox.hidden = true; }
document.querySelectorAll('.lightbox-item:not(.gallery .lightbox-item)').forEach((item) => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    if (!img || !lightbox) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || '';
    lightboxCap.textContent = item.dataset.label || item.querySelector('figcaption')?.innerText || '';
    if (lightboxDesc) lightboxDesc.hidden = true;
    if (lightboxKeywords) lightboxKeywords.hidden = true;
    lightbox.hidden = false;
  });
});
if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

if (lightbox) lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });

/* ---------- 关系图 P3：中央角色卡片独立介绍 + 持久保存 ---------- */
const magnetDetailOverlay = document.getElementById('magnetDetailOverlay');
const magnetDetailClose = document.getElementById('magnetDetailClose');
const magnetDetailText = document.getElementById('magnetDetailText');
const magnetDetailSave = document.getElementById('magnetDetailSave');
const magnetDetailSaveStatus = document.getElementById('magnetDetailSaveStatus');
const MAGNET_STORY_KEY = 'tking-relation-center-magnet-story-v1';

function readMagnetStory() {
  try { return window.TKingProfile.storage.getItem(MAGNET_STORY_KEY) || ''; }
  catch (error) { console.warn('无法读取磁铁介绍：', error); return ''; }
}
function saveMagnetStory(showMessage = true) {
  if (!magnetDetailText) return;
  try {
    window.TKingProfile.storage.setItem(MAGNET_STORY_KEY, magnetDetailText.innerText.replace(/\r/g, ''));
    if (magnetDetailSaveStatus) {
      magnetDetailSaveStatus.textContent = showMessage ? '已保存 · 下次打开仍会保留' : '正在编辑 · 已自动保存';
    }
  } catch (error) {
    if (magnetDetailSaveStatus) magnetDetailSaveStatus.textContent = '保存失败：浏览器存储空间可能已满';
    console.error('磁铁介绍保存失败：', error);
  }
}
function openMagnetDetail() {
  if (!magnetDetailOverlay) return;
  magnetDetailText.textContent = readMagnetStory();
  if (magnetDetailSaveStatus) magnetDetailSaveStatus.textContent = '内容会自动保存在当前浏览器';
  magnetDetailOverlay.hidden = false;
  requestAnimationFrame(() => magnetDetailOverlay.classList.add('is-visible'));
}
function closeMagnetDetail() {
  if (!magnetDetailOverlay || magnetDetailOverlay.hidden) return;
  saveMagnetStory(false);
  magnetDetailOverlay.classList.remove('is-visible');
  window.setTimeout(() => { magnetDetailOverlay.hidden = true; }, 360);
}
if (lightboxImg) {
  lightboxImg.addEventListener('click', (event) => {
    const caption = (lightboxCap?.textContent || '').trim();
    if (!caption.includes('角色与主题关系图')) return;
    const rect = lightboxImg.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    // 仅中央角色卡片区域可触发；关系图其他卡片仍保持原来的放大查看。
    if (x >= 0.37 && x <= 0.71 && y >= 0.28 && y <= 0.84) {
      event.stopPropagation();
      openMagnetDetail();
    }
  });
  lightboxImg.style.cursor = 'zoom-in';
}
if (magnetDetailText) {
  magnetDetailText.addEventListener('input', () => saveMagnetStory(false));
  magnetDetailText.addEventListener('blur', () => saveMagnetStory(false));
}
if (magnetDetailSave) magnetDetailSave.addEventListener('click', (event) => {
  event.stopPropagation();
  saveMagnetStory(true);
});
if (magnetDetailClose) magnetDetailClose.addEventListener('click', closeMagnetDetail);
if (magnetDetailOverlay) magnetDetailOverlay.addEventListener('click', (event) => {
  if (event.target === magnetDetailOverlay) closeMagnetDetail();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && magnetDetailOverlay && !magnetDetailOverlay.hidden) closeMagnetDetail();
});


/* ---------- 1.6 角色详情：切图 + 信息按钮 ---------- */
const charModal = document.getElementById('charModal');
const charModalImg = document.getElementById('charModalImg');
const charImgLabel = document.getElementById('charImgLabel');
const charImgTabs = document.getElementById('charImgTabs');
const charInfoTabs = document.getElementById('charInfoTabs');
const charInfoBody = document.getElementById('charInfoBody');
const charColorStrip = document.getElementById('charColorStrip');
const charBehind = document.getElementById('charBehind');
const charBehindText = document.getElementById('charBehindText');

const caseProfileImg=document.getElementById('caseProfileImg');
const caseClueLabel=document.getElementById('caseClueLabel');
const caseClueText=document.getElementById('caseClueText');
const caseEditStatus=document.getElementById('caseEditStatus');
const caseNextClue=document.getElementById('caseNextClue');
const charFieldStorageKey='tking-character-clues-v1';
let charFieldRecords={};
function reloadCharFields(){charFieldRecords={};try{const state=JSON.parse(window.TKingProfile.storage.getItem(charFieldStorageKey)||'{}');if(state&&typeof state==='object'&&!Array.isArray(state))charFieldRecords=state;}catch(e){}}
reloadCharFields();window.addEventListener('tking:themechange',reloadCharFields);
function openCaseImage(src,caption){
  if(!src)return;
  lightboxImg.src=src;lightboxImg.alt=caption;lightboxCap.textContent=caption;
  lightboxDesc.hidden=true;lightboxKeywords.hidden=true;
  const behind=document.getElementById('lightboxBehind');if(behind)behind.hidden=true;
  lightbox.hidden=false;
}
function setCaseClue(label,text){caseClueLabel.textContent=label;caseClueText.textContent=text;}
document.querySelectorAll('[data-case-src]').forEach(btn=>btn.addEventListener('click',()=>openCaseImage(btn.dataset.caseSrc,btn.dataset.caseCap)));
for(const id of ['caseMainZoom','caseProfileZoom'])document.getElementById(id).addEventListener('click',()=>openCaseImage(charModalImg.src,charModalImg.alt));
caseNextClue.addEventListener('click',()=>{
  const buttons=[...charInfoTabs.querySelectorAll('button')];
  if(!buttons.length)return;
  const i=buttons.findIndex(b=>b.classList.contains('active'));
  buttons[(i+1)%buttons.length].click();
});
document.querySelectorAll('.char-card').forEach((card, cardIndex) => {
  card.addEventListener('click', () => {
    const nameEl = card.querySelector('figcaption span');
    const roleEl = card.querySelector('figcaption small');
    document.getElementById('charModalName').textContent = nameEl ? nameEl.textContent.trim() : '';
    document.getElementById('charModalRole').textContent = roleEl ? roleEl.textContent.trim() : '';
    document.getElementById('caseBoardName').textContent=nameEl?.textContent.trim()||'';
    document.getElementById('caseFileNumber').textContent='档案 '+String(cardIndex+1).padStart(2,'0');
    document.getElementById('caseBoardRole').textContent=roleEl?.textContent.trim()||'';
    caseEditStatus.textContent='';
    const charRecordId=card.querySelector('img')?.getAttribute('src')||nameEl?.textContent.trim()||'unknown';

    // 创作花絮：卡片写了 data-behind，点开角色详情直接显示
    if (charBehind) {
      const behind = card.dataset.behind ? card.dataset.behind.trim() : '';
      if (behind) {
        charBehindText.textContent = behind;
        charBehind.removeAttribute('open'); // 每次打开都从收起状态开始
        charBehind.hidden = false;
      } else {
        charBehind.hidden = true;
      }
    }

    const data = card.querySelector('.char-detail-data');
    // <template> 的内容在 .content 里，不在普通 DOM 里，必须查 content
    const scope = data ? data.content : null;
    const images = scope ? [...scope.querySelectorAll('.char-image')] : [];
    // 信息按钮：性格等特点 + 材质与纹理 + 角色纹样 走同一套「文字 + 可选配图」渲染
    const fields = scope ? [...scope.querySelectorAll('.char-field, .char-material, .char-pattern')] : [];
    // 角色色卡单独渲染：一组带名称与色值的色块
    const colorCards = scope ? [...scope.querySelectorAll('.char-color-card')] : [];

    // 角色口号 slogan
    const sloganNode = scope ? scope.querySelector('.char-slogan') : null;
    const sloganEl = document.getElementById('charSlogan');
    if (sloganNode && sloganNode.textContent.trim()) {
      sloganEl.textContent = `“${sloganNode.textContent.trim()}”`;
      sloganEl.hidden = false;
    } else {
      sloganEl.hidden = true;
    }

    // 角色声音：点按钮播放，再点暂停
    const voiceNode = scope ? scope.querySelector('.char-voice') : null;
    const voiceSrc = voiceNode && voiceNode.dataset.src ? voiceNode.dataset.src.trim() : '';
    const voiceWrap = document.getElementById('charVoiceWrap');
    const voiceAudio = document.getElementById('charVoiceAudio');
    const voiceBtn = document.getElementById('charVoiceBtn');
    voiceAudio.pause();
    voiceBtn.textContent = '▶ 听角色的声音';
    if (voiceSrc) {
      voiceAudio.src = voiceSrc;
      voiceWrap.hidden = false;
    } else {
      voiceAudio.removeAttribute('src');
      voiceWrap.hidden = true;
    }

    // 图片切换按钮 + 主图
    charImgTabs.innerHTML = '';
    images.forEach((node, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = node.dataset.label || `图 ${index + 1}`;
      btn.addEventListener('click', () => showCharImage(node));
      charImgTabs.appendChild(btn);
    });
    if (images.length) showCharImage(images[0]);
    else {
      const img = card.querySelector('img');
      showCharImage({ dataset: { label: '角色形象', src: img ? img.src : '' } });
    }

    // 信息按钮（性格特点 / 角色背景 / 种族 / 宠物 / 技能 / 武器 / 服饰细节…）
    charInfoTabs.innerHTML = '';
    charInfoBody.textContent = '';
    fields.forEach((node, fieldIndex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = node.dataset.label || '细节';
      btn.addEventListener('click', () => {
        charInfoTabs.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        charInfoBody.innerHTML = '';
        const text = document.createElement('p');
        const label=node.dataset.label||'细节',key=charRecordId+'|'+fieldIndex+'|'+label;
        text.textContent=typeof charFieldRecords[key]==='string'?charFieldRecords[key]:node.textContent.trim();
        text.contentEditable='plaintext-only';text.setAttribute('role','textbox');text.setAttribute('aria-label','编辑'+label);text.setAttribute('aria-multiline','true');
        caseEditStatus.textContent='点击文字可编辑 · 自动保存';
        setCaseClue(label,text.textContent);
        text.addEventListener('input',()=>{
          charFieldRecords[key]=text.innerText.replace(/\r/g,'');
          setCaseClue(label,charFieldRecords[key]);
          try{window.TKingProfile.storage.setItem(charFieldStorageKey,JSON.stringify(charFieldRecords));caseEditStatus.textContent='已自动保存';}
          catch(e){caseEditStatus.textContent='保存失败，请检查浏览器储存空间';}
        });
        charInfoBody.appendChild(text);
        // 可选：data-img 指向一张细节图，点按钮时显示在文字下方
        const imgSrc = node.dataset.img ? node.dataset.img.trim() : '';
        if (imgSrc) {
          const img = document.createElement('img');
          img.className = 'char-info-img';
          img.src = imgSrc;
          img.alt = node.dataset.label || '细节图';
          img.addEventListener('click', () => {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCap.textContent = node.dataset.label || '';
            lightboxDesc.hidden = true;
            lightboxKeywords.hidden = true;
            lightbox.hidden = false;
          });
          charInfoBody.appendChild(img);
        }
      });
      charInfoTabs.appendChild(btn);
    });
    // 角色色卡：渲染到左侧立绘下方，打开详情即可看到，不用再点信息按钮
    charColorStrip.innerHTML = '';
    const swatches = colorCards.length
      ? [...colorCards[0].querySelectorAll('.char-color')]
      : [];
    if (swatches.length) {
      const title = document.createElement('p');
      title.className = 'char-color-strip-title';
      title.textContent = colorCards[0].dataset.label || '角色色卡';
      charColorStrip.appendChild(title);
      const grid = document.createElement('div');
      grid.className = 'char-color-grid';
      swatches.forEach((c) => {
        const item = document.createElement('div');
        item.className = 'char-color-item';
        const chip = document.createElement('span');
        chip.className = 'char-color-chip';
        chip.style.background = c.dataset.value || '#888';
        const label = document.createElement('span');
        label.className = 'char-color-name';
        label.textContent = c.dataset.name || '未命名';
        const val = document.createElement('small');
        val.className = 'char-color-value';
        val.textContent = c.dataset.value || '';
        item.appendChild(chip);
        item.appendChild(label);
        item.appendChild(val);
        grid.appendChild(item);
      });
      charColorStrip.appendChild(grid);
      charColorStrip.hidden = false;
    } else {
      charColorStrip.hidden = true;
    }

    if (fields.length) {
      charInfoTabs.querySelector('button').click();
      charInfoTabs.style.display = '';
      caseNextClue.hidden=false;
    } else {
      charInfoTabs.style.display = 'none';
      caseNextClue.hidden=true;setCaseClue('','');
      charInfoBody.textContent = '这张卡片还没有填写角色信息，在 <template> 里加一个 char-field 即可。';
    }

    charModal.hidden = false;
    charModal.querySelector('.char-modal-panel').scrollTop=0;
    charModal.querySelector('.char-modal-close').focus({preventScroll:true});
  });
});

function showCharImage(node) {
  charModalImg.src = node.dataset.src || '';
  charModalImg.alt = node.dataset.label || '角色图片';
  charImgLabel.textContent = node.dataset.label || '';
  caseProfileImg.src=charModalImg.src;caseProfileImg.alt=charModalImg.alt;
  charImgTabs.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.textContent.trim() === (node.dataset.label || ''));
  });
}

// 角色声音按钮需要在全局作用域绑定，避免引用角色卡片点击回调里的局部变量
const globalVoiceBtn = document.getElementById('charVoiceBtn');
const globalVoiceAudio = document.getElementById('charVoiceAudio');
if (globalVoiceBtn && globalVoiceAudio) {
  globalVoiceBtn.addEventListener('click', () => {
    if (globalVoiceAudio.paused) {
      globalVoiceAudio.play().then(() => { globalVoiceBtn.textContent = '❚❚ 暂停'; }).catch(() => {});
    } else {
      globalVoiceAudio.pause();
      globalVoiceBtn.textContent = '▶ 听角色的声音';
    }
  });
  globalVoiceAudio.addEventListener('ended', () => { globalVoiceBtn.textContent = '▶ 听角色的声音'; });
}

function closeCharModal() {
  charModal.hidden = true;
  charModalImg.src = '';caseProfileImg.src='';
  if (charColorStrip) {
    charColorStrip.hidden = true;
    charColorStrip.innerHTML = '';
  }
  if (charBehind) charBehind.hidden = true;
  document.getElementById('charVoiceAudio').pause();
}

charModal.querySelector('.char-modal-close').addEventListener('click', closeCharModal);
charModal.addEventListener('click', (event) => {
  if (event.target === charModal) closeCharModal();
});

document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||charModal.hidden)return;
  if(!lightbox.hidden){closeLightbox();return;}
  closeCharModal();
});
/* ---------- 1.5 图片上传：使用 IndexedDB 保存图片，避免 localStorage 容量过小 ---------- */
const DB_NAME = 'tking-wonder-archive-db';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';
const imagePrefix = profile => ['tking-profile-v1',profile];
const TEXT_KEY = 'tking-site-text-v1';
let imageDbPromise;
const tkThemeColor=(normal,scarlet)=>window.TKingTheme?.color(normal,scarlet)??normal;
const tkThemeMode=()=>window.TKingTheme?.mode||'normal';
function themedLogo(){
  document.getElementById('siteLogo').src=tkThemeColor('assets/placeholders/logo.svg','assets/placeholders/logo-scarlet.svg');
}
function themedHero(value){
  const tint=tkThemeColor('rgba(11,15,31,0.35)','rgba(12,8,11,0.55)');
  const heroBg=document.getElementById('heroBg');
  heroBg.style.backgroundImage=`linear-gradient(${tint}, ${tint}), url("${value}")`;
  heroBg.style.opacity='1';
}

function openImageDb() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('浏览器不支持 IndexedDB'));
  if (!imageDbPromise) {
    imageDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IMAGE_STORE)) db.createObjectStore(IMAGE_STORE);
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); imageDbPromise = undefined; };
        resolve(db);
      };
      request.onerror = () => { imageDbPromise = undefined; reject(request.error || new Error('无法打开图片储存')); };
      request.onblocked = () => { imageDbPromise = undefined; reject(new Error('请先关闭旧版网页再继续。')); };
    });
  }
  return imageDbPromise;
}
function imageDbRequest(mode, action, key, value, profile=window.TKingProfile.mode) {
  const IMAGE_PROFILE=imagePrefix(profile),imageProfileKey=k=>[...IMAGE_PROFILE,'value',k],imageResetKey=[...IMAGE_PROFILE,'reset'];
  const task = openImageDb().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, mode);
    const store = tx.objectStore(IMAGE_STORE);
    let result;
    const failure = req => { req.onerror = () => reject(req.error || new Error('图片储存操作失败')); return req; };
    // Only namespaced records are ever changed. Old unscoped images are
    // a read-only initial baseline, so we do not triple large image files.
    if (action === 'get') {
      const req = failure(store.get(imageProfileKey(key)));
      req.onsuccess = () => {
        if (req.result !== undefined) { result = req.result === null ? undefined : req.result; return; }
        const check = failure(store.get(imageResetKey));
        check.onsuccess = () => {
          if (check.result === true) return;
          const legacy = failure(store.get(key));
          legacy.onsuccess = () => { result = legacy.result; };
        };
      };
    } else if (action === 'put' || action === 'delete') {
      const req = failure(store.put(action === 'delete' ? null : value, imageProfileKey(key)));
      req.onsuccess = () => { result = req.result; };
    } else if (action === 'clear') {
      // Clear only this theme's records; one reset flag prevents legacy
      // fallback. The other mode and original files remain untouched.
      const cursorReq = failure(store.openKeyCursor());
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) { failure(store.put(true, imageResetKey)); return; }
        const k = cursor.primaryKey;
        if (Array.isArray(k) && k[0] === IMAGE_PROFILE[0] && k[1] === IMAGE_PROFILE[1]) failure(store.delete(k));
        cursor.continue();
      };
    } else { reject(new Error('未知图片储存操作')); return; }
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error || new Error('图片储存事务失败'));
    tx.onerror = () => reject(tx.error || new Error('图片储存事务失败'));
  }));
  return mode === 'readwrite' ? window.TKingProfile.track(task) : task;
}

function compressImage(file) { return window.TKingProfile.track(compressImageInternal(file)); }
async function compressImageInternal(file) {
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件。');
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const maxSide = 2560;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.86));
    if (!blob) return file;
    return blob.size < file.size ? blob : file;
  } catch (error) {
    return file;
  } finally {
    if (bitmap) bitmap.close();
  }
}

const visualTargets=['logo','hero','bannerWorld','bannerCharacters','bannerVideo',...Array.from({length:4},(_,i)=>'collection-chat-'+i),'collection-console-screen-v1'];
function targetElement(target){
  if(target==='logo')return document.getElementById('siteLogo');
  if(target.startsWith('collection-chat-'))return document.querySelectorAll('.collection-desk-list .game-chapter img')[Number(target.split('-').pop())];
  if(target==='hero'||target==='collection-console-screen-v1')return null;
  return document.getElementById(target)?.querySelector('img');
}
const visualDefaults=new Map(visualTargets.map(key=>[key,targetElement(key)?.getAttribute('src')||'']));
function defaultImage(key,mode){
  if(key==='logo')return mode==='scarlet'?'assets/placeholders/logo-scarlet.svg':'assets/placeholders/logo.svg';
  if(key==='hero'||key==='collection-console-screen-v1')return 'assets/works/pick-me.webp';
  return visualDefaults.get(key)||'';
}
async function decodeVisual(src){
  if(!src)return;
  const img=new Image();img.src=src;
  if(img.decode) await img.decode(); else if(!img.complete)await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});
}
function disposeVisuals(records){for(const v of records?.values()||[])if(v.owned)URL.revokeObjectURL(v.src);}
const readyVisualCache=new Map(),INACTIVE_IMAGE_CAP=6*1024*1024;
async function prepareProfileVisuals(profile,force=false) {
  if(!force&&readyVisualCache.has(profile)){
    const cached=readyVisualCache.get(profile);
    await Promise.all([...cached.values()].map(v=>decodeVisual(v.src).catch(()=>{})));
    return cached;
  }
  const records=new Map();records.profile=profile;
  if(profile==='scarlet')try{await decodeVisual('assets/decor/scarlet-tv.webp');}catch(e){}
  // Read concurrently, never apply one by one to the live document.
  await Promise.all(visualTargets.map(async key=>{
    let blob;try{blob=await imageDbRequest('readonly','get',key,undefined,profile);}catch(e){}
    let src=blob instanceof Blob?URL.createObjectURL(blob):defaultImage(key,profile),owned=blob instanceof Blob;
    try {await decodeVisual(src);}catch(e){if(owned)URL.revokeObjectURL(src);src=defaultImage(key,profile);owned=false;try{await decodeVisual(src);}catch(e){}}
    records.set(key,{src,owned,bytes:owned?blob.size:0});
  }));
  return records;
}
let activeVisuals=new Map(),initialVisualTask=Promise.resolve();
function applyVisual(target,record){
  if(target==='hero'){
    if(record.owned)themedHero(record.src);else{
      const el=document.getElementById('heroBg');el.style.removeProperty('background-image');el.style.removeProperty('opacity');
    }
  }else if(target==='collection-console-screen-v1'){
    const el=document.querySelector('.collection-console');
    if(record.owned)el?.style.setProperty('--console-screen-image','url("'+record.src+'")');else el?.style.removeProperty('--console-screen-image');
  }else {const el=targetElement(target);if(el&&record.src&&el.getAttribute('src')!==record.src)el.src=record.src;}
}
function commitProfileVisuals(records) {
  const previous=activeVisuals;activeVisuals=records;
  readyVisualCache.delete(records.profile);
  records.forEach((record,key)=>applyVisual(key,record));
  if(previous!==records){
    const bytes=[...previous.values()].reduce((sum,v)=>sum+(v.bytes||0),0);
    if(previous.profile&&previous.profile!==records.profile&&bytes<=INACTIVE_IMAGE_CAP){
      const stale=readyVisualCache.get(previous.profile);
      if(stale&&stale!==previous)disposeVisuals(stale);
      readyVisualCache.set(previous.profile,previous);
    }else requestAnimationFrame(()=>disposeVisuals(previous));
  }
}
async function updateOneVisual(target,blob){
  await initialVisualTask;
  const src=URL.createObjectURL(blob);
  try{await decodeVisual(src);}catch(e){URL.revokeObjectURL(src);throw e;}
  const old=activeVisuals.get(target),record={src,owned:true,bytes:blob.size};
  activeVisuals.set(target,record);applyVisual(target,record);
  if(old?.owned)requestAnimationFrame(()=>URL.revokeObjectURL(old.src));
}
window.TKingProfile.registerVisuals(prepareProfileVisuals,commitProfileVisuals,disposeVisuals);
function uploadImage(target, file) { return window.TKingProfile.track(uploadImageInternal(target, file)); }
async function uploadImageInternal(target, file) {
  if (!file) return;
  try {
    const optimized = await compressImage(file);
    await imageDbRequest('readwrite', 'put', target, optimized);
    await updateOneVisual(target, optimized);
    const estimate = await navigator.storage?.estimate?.();
    if (estimate && estimate.quota && estimate.usage / estimate.quota > 0.85) {
      alert('图片已保存，但浏览器储存空间接近上限。建议定期备份网站文件，并清理不再使用的替换图片。');
    }
  } catch (error) {
    console.error(error);
    alert('图片保存失败：浏览器可能拒绝了本地储存。请尝试较小的图片，或检查浏览器网站储存权限。');
  }
}

// Initial restoration uses the same grouped pipeline; a switch waits for it.
document.addEventListener('DOMContentLoaded',()=>{initialVisualTask=window.TKingProfile.track(prepareProfileVisuals(window.TKingProfile.mode).then(commitProfileVisuals));},{once:true});

/* ---------- 1.6 头图快捷替换 ---------- */
document.querySelectorAll('.banner-replace').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    if (btn.closest('summary')) { event.preventDefault(); event.stopPropagation(); }
    const input = document.querySelector(`.banner-file[data-banner="${btn.dataset.banner}"]`);
    if (input) input.click();
  });
});
document.querySelectorAll('.banner-file').forEach((input) => {
  input.addEventListener('click', event => { if (input.closest('summary')) event.stopPropagation(); });
  input.addEventListener('change', () => {const file=input.files[0];input.value='';uploadImage(input.dataset.banner,file);});
});
const heroReplace = document.getElementById('heroReplace');
const heroFile = document.getElementById('heroFile');
if (heroReplace && heroFile) {
  heroReplace.addEventListener('click', () => heroFile.click());
  heroFile.addEventListener('change', () => {const file=heroFile.files[0];heroFile.value='';uploadImage('hero',file);});
}

/* ---------- 2. UI 设置面板 ---------- */
const uiToggle = document.getElementById('uiToggle');
const uiPanel = document.getElementById('uiPanel');
const uiClose = document.getElementById('uiClose');
const uiReset = document.getElementById('uiReset');
let settings = { colors: {} };
const themeColorsKey=()=>tkThemeColor('tking-ui-colors-v2','tking-ui-colors-scarlet-v1');

function applyColor(name, value) {
  document.documentElement.style.setProperty(name, value);
  const input = document.querySelector(`[data-color="${name}"]`);
  if (input) input.value = value;
}
function saveColors() {
  try { window.TKingProfile.storage.setItem(themeColorsKey(), JSON.stringify(settings.colors)); }
  catch (error) { console.warn('颜色设置未能保存', error); }
}
function loadColors() {
  // Do not carry user overrides across themes; each theme has its own settings.
  Object.keys(settings.colors).forEach(name=>document.documentElement.style.removeProperty(name));
  try {
    settings.colors = JSON.parse(window.TKingProfile.storage.getItem(themeColorsKey()) || '{}');
    Object.entries(settings.colors).forEach(([name, value]) => applyColor(name, value));
  } catch (error) { settings.colors = {}; }
}
const goldInput = document.querySelector('[data-color="--gold"]');
if (goldInput) goldInput.value = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || tkThemeColor('#d8b46a','#e52f48');
uiToggle.addEventListener('click', () => {
  const willShow = uiPanel.hidden;
  uiPanel.hidden = !willShow;
  uiToggle.setAttribute('aria-expanded', String(willShow));
});
uiClose.addEventListener('click', () => { uiPanel.hidden = true; uiToggle.setAttribute('aria-expanded', 'false'); });
document.querySelectorAll('[data-target]').forEach(input => input.addEventListener('change', () => {const file=input.files[0];input.value='';uploadImage(input.dataset.target,file);}));
document.querySelectorAll('[data-color]').forEach(input => input.addEventListener('input', () => {
  const name = input.dataset.color; applyColor(name, input.value); settings.colors[name] = input.value; saveColors();
}));
uiReset.addEventListener('click', () => window.TKingProfile.track((async()=>{
  if (!confirm('恢复' + window.TKingProfile.caption + '的默认图片和配色？另一模式及已编辑文字不会受影响。')) return;
  try {
    await imageDbRequest('readwrite', 'clear');
    window.TKingProfile.storage.removeItem(themeColorsKey());
    commitProfileVisuals(await prepareProfileVisuals(window.TKingProfile.mode,true));
    loadColors();if(goldInput)goldInput.value=getComputedStyle(document.documentElement).getPropertyValue('--gold').trim();
  } catch (error) { alert('重置失败，请检查浏览器储存权限。'); }
})()));

/* ---------- 3. 网站文字编辑：点击编辑后直接在页面上改字 ---------- */
const textEditButton = document.getElementById('textEditButton');
const textSaveButton = document.getElementById('textSaveButton');
const textCancelButton = document.getElementById('textCancelButton');
const editableTextNodes = [...document.querySelectorAll(
  '.site-header .logo span, .site-header nav a, main h1, main h2, main h3, main h4, main p, main summary, main figcaption span, main figcaption small, .hero-tags span, .hero-actions a, .scroll-hint, footer p'
)];
const defaultSiteText=editableTextNodes.map(n=>({text:n.textContent,html:n.innerHTML}));
let textEditSnapshot = null;
function loadSiteText() {
  try {
    const saved = JSON.parse(window.TKingProfile.storage.getItem(TEXT_KEY) || '{}');
    editableTextNodes.forEach((node, index) => {
      const base=defaultSiteText[index];
      if(Object.prototype.hasOwnProperty.call(saved,index)) {if(node.textContent!==String(saved[index]))node.textContent=saved[index];}
      else if(node.textContent!==base.text)node.innerHTML=base.html;
    });
  } catch (error) { console.warn('读取文字设置失败', error); }
}
function setTextEditMode(enabled) {
  editableTextNodes.forEach(node => {
    node.contentEditable = enabled ? 'true' : 'false';
    node.style.outline = enabled ? tkThemeColor('1px dashed #d47e91','1px dashed #e52f48') : '';
    node.style.outlineOffset = enabled ? '3px' : '';
    node.style.cursor = enabled ? 'text' : '';
  });
  textSaveButton.hidden = !enabled;
  textCancelButton.hidden = !enabled;
  textEditButton.hidden = enabled;
  if (enabled) editableTextNodes[0]?.focus();
}
if (textEditButton && textSaveButton && textCancelButton) {
  textEditButton.addEventListener('click', () => {
    textEditSnapshot = editableTextNodes.map(node => node.textContent);
    setTextEditMode(true);
    alert('现在可以直接点击网页上带虚线边框的文字进行修改。完成后点击设置面板里的「保存文字」。');
  });
  function saveSiteText(notify = true) {
    const saved = {};
    editableTextNodes.forEach((node, index) => { saved[index] = node.textContent; });
    try {
      window.TKingProfile.storage.setItem(TEXT_KEY, JSON.stringify(saved));
      setTextEditMode(false);
      textEditSnapshot = null;
      if (notify) alert(window.TKingProfile.caption + '的文字已保存在当前浏览器。');
      return true;
    } catch (error) {
      alert('文字保存失败，请检查浏览器储存权限。');
      return false;
    }
  }
  textSaveButton.addEventListener('click', () => saveSiteText());
  window.addEventListener('tking:beforethemechange', event => {
    if (textSaveButton.hidden) return;
    const changed = textEditSnapshot && editableTextNodes.some((node,index)=>node.textContent !== textEditSnapshot[index]);
    if (changed && !saveSiteText(false)) event.preventDefault();
    else if (!changed) setTextEditMode(false);
  });
  textCancelButton.addEventListener('click', () => {
    if (textEditSnapshot) editableTextNodes.forEach((node, index) => { node.textContent = textEditSnapshot[index] ?? node.textContent; });
    setTextEditMode(false);
  });
}

loadColors();
themedLogo();
loadSiteText();
window.addEventListener('tking:themechange',()=>{
  loadColors();
  if(goldInput)goldInput.value=getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()||tkThemeColor('#d8b46a','#e52f48');
  loadSiteText();
  editableTextNodes.forEach(node=>{if(node.isContentEditable)node.style.outline=tkThemeColor('1px dashed #d47e91','1px dashed #e52f48');});
});


/* ---------- 4. 明显的雪花飘落 + 图片跟随鼠标的真实位移 ---------- */
(() => {
  const canvas = document.createElement('canvas');
  canvas.id = 'tking-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0, height = 0, flakes = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = Math.min(78, Math.max(42, Math.floor(window.innerWidth / 20)));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({length: count}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 5.5 + Math.random() * 5.5,
      speed: .55 + Math.random() * 1.05,
      drift: -.32 + Math.random() * .64,
      phase: Math.random() * Math.PI * 2,
      alpha: .68 + Math.random() * .28,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * .012,
      blue: Math.random() > .48
    }));
  }

  // Pre-render two crystalline textures once for each palette. At runtime
  // only tiny rotated bitmaps are composited, not 6 shadowed paths per flake.
  let sprites=[],frame=0,last=0;
  function makeSprite(blue) {
    const sprite=document.createElement('canvas');sprite.width=sprite.height=48;
    const c=sprite.getContext('2d');c.translate(24,24);c.lineCap='round';c.lineJoin='round';
    c.strokeStyle=blue?tkThemeColor('#bee0ff','#ff6377'):'#fff';
    c.shadowColor=blue?tkThemeColor('#a4d3ff','#ec2a44'):'#fff';
    c.shadowBlur=4;c.lineWidth=1.4;
    for(let arm=0;arm<6;arm++){
      c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-13);
      c.moveTo(0,-6.2);c.lineTo(-3.25,-9.4);c.moveTo(0,-6.2);c.lineTo(3.25,-9.4);c.stroke();
    }
    c.fillStyle='#fff';c.beginPath();c.arc(0,0,1.2,0,Math.PI*2);c.fill();
    return sprite;
  }
  function refreshSprites(){sprites=[makeSprite(false),makeSprite(true)];}
  function draw(t) {
    frame=0;
    if(document.hidden||reducedMotion)return;
    frame=requestAnimationFrame(draw);
    if(t-last<32)return;
    const step=last?Math.min(3,(t-last)/16.67):1;last=t;
    if(document.documentElement.classList.contains('tk-profile-preparing')||document.body.classList.contains('tk-archive-transition'))return;
    ctx.clearRect(0,0,width,height);
    for(const f of flakes){
      f.phase+=.012*step;f.y+=f.speed*step;f.x+=(f.drift+Math.sin(f.phase)*.38)*step;f.rotation+=f.spin*step;
      if(f.y>height+20){f.y=-20;f.x=Math.random()*width;}
      if(f.x<-20)f.x=width+20;if(f.x>width+20)f.x=-20;
      const size=f.size*48/13;
      ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rotation);ctx.globalAlpha=f.alpha;
      ctx.drawImage(sprites[f.blue?1:0],-size/2,-size/2,size,size);ctx.restore();
    }
  }
  function startSnow(){if(!frame&&!document.hidden&&!reducedMotion){last=0;frame=requestAnimationFrame(draw);}}
  function stopSnow(){if(frame)cancelAnimationFrame(frame);frame=0;}
  resize();refreshSprites();startSnow();
  window.addEventListener('resize',()=>{resize();},{passive:true});
  window.addEventListener('tking:themechange',refreshSprites);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSnow();else startSnow();});
  window.addEventListener('pagehide',stopSnow);
  window.addEventListener('pageshow',startSnow);

  // 鼠标在关系图上移动时，直接驱动原图的位移与倾斜；离开后复位
  const board = document.querySelector('#characters .char-overview');
  const boardImage = board && board.querySelector('img');
  if (board && boardImage) {
    board.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = board.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - .5;
      const py = (event.clientY - rect.top) / rect.height - .5;
      const moveX = px * 13;
      const moveY = py * 10 - 5;
      const rotateY = px * 3.2;
      const rotateX = -py * 2.4;
      boardImage.style.transform =
        `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.022)`;
    });
    board.addEventListener('pointerleave', () => {
      boardImage.style.transform = '';
    });
  }
})();


/* ---------- 互动作品清单：章节预览与原有作品翻面 ---------- */
(() => {
  const chapters = [...document.querySelectorAll('.game-chapter')];
  const progressBar = document.getElementById('sceneProgressBar');
  const progressCount = document.getElementById('sceneProgressCount');
  const hint = document.getElementById('sceneActiveHint');
  const preview = document.getElementById('deskPreviewImage');
  const previewTitle = document.getElementById('deskPreviewTitle');
  const number = document.getElementById('deskChapterNumber');
  if (!chapters.length) return;
  const hints = ['翻开 Dear Bear，看看玩偶伙伴的故事。','翻开 Birthday，收藏庆祝时刻。','翻开 Cooking，探索角色的厨房日常。','翻开 Sweet Party，发现甜点派对。'];
  const found = new Set();
  let selected = 0;
  function select(index,visited=false,updateHint=true) {
    selected=(index+chapters.length)%chapters.length;
    chapters.forEach((node,j)=>{
      node.classList.toggle('is-active',selected===j);
      if(selected===j) node.setAttribute('aria-current','true'); else node.removeAttribute('aria-current');
    });
    const item=chapters[selected];
    const name=item.querySelector('b').textContent;
    const subtitle=item.querySelector('small').textContent;
    if(preview){preview.src=item.querySelector('img').src;preview.alt=name+' · '+subtitle;}
    if(previewTitle) previewTitle.textContent=name+' · '+subtitle;
    if(number) number.textContent=String(selected+1).padStart(2,'0')+' / '+String(chapters.length).padStart(2,'0');
    if(visited) found.add(selected);
    if(progressBar) progressBar.style.width=(found.size/chapters.length*100)+'%';
    if(progressCount) progressCount.textContent=found.size+' / '+chapters.length;
    if(hint&&updateHint) hint.textContent="翻开 "+name+"，"+subtitle+"。";
  }
  chapters.forEach((el,i)=>el.addEventListener('click',()=>select(i,true)));
  document.getElementById('deskChapterPrev')?.addEventListener('click',()=>select(selected-1));
  document.getElementById('deskChapterNext')?.addEventListener('click',()=>select(selected+1));
  document.getElementById('deskChapterOpen')?.addEventListener('click',()=>chapters[selected].click());
  select(0,false,false);
  window.addEventListener('tking:themechange',()=>{found.clear();requestAnimationFrame(()=>select(0,false,false));});
})();


/* ---------- 世界设定：活页档案翻阅交互（仅第一屏） ---------- */
(() => {
  const overlay = document.getElementById('worldNotebookOverlay');
  const closeButton = document.getElementById('worldNotebookClose');
  if (!overlay) return;

  const pages = [
    {"name": "地理", "code": "PLACE", "question": "故事发生在哪里？", "lead": "以现实电竞生活为起点，虚构的奇想城市串联私人卧室、俱乐部训练基地与比赛赛场。", "image": "assets/scenes/pixel-city-map.png", "caption": "PLACE · PIXEL CITY MAP", "prompt": "沿着记忆地图，进入日常与赛场两种场景。", "note": "卧室是休息与收藏之地，训练基地是团队协作之地，赛场是目标与挑战之地。三处空间构成从日常到竞赛的成长动线。"},
    {"name": "生物", "code": "LIFE", "question": "谁生活在这里？", "lead": "以成都 GG 电竞选手 TKing 为灵感，角色采用灰发、金色眼睛与兽耳的艺术化视觉设定，伙伴以可爱的动物意象出现。", "image": "assets/works/character-lineup.webp", "caption": "LIFE · CHARACTER FILE", "prompt": "角色和伙伴共同组成奇想城市的生活网络。", "note": "人物与动物伙伴在虚构空间中相遇，共同组成陪伴、友谊与团队协作的故事线。角色设定并非现实人物关系记录。"},
    {"name": "魔法", "code": "MAGIC", "question": "记忆如何成为魔法？", "lead": "奇想城市将每一段日常转化为可收藏的记忆碎片。票根、礼物与卡片是开启回忆的媒介。", "image": "assets/works/new-work-01.webp", "caption": "MAGIC · LITTLE WONDERS", "prompt": "触碰不同的记忆色块，解锁对应的图像档案。", "note": "记忆不会凭空出现，而是由具体经历凝结。通过收集、翻阅与互动重新连接这些片段。"},
    {"name": "科技", "code": "TECH", "question": "角色如何创造与记录？", "lead": "电竞训练、虚拟档案终端与像素探索界面共同构成这个世界的技术语言。", "image": "assets/works/character-color.webp", "caption": "TECH · ARCHIVE SYSTEM", "prompt": "双模式界面象征日常收藏与竞赛状态。", "note": "玩家可以浏览档案、查询赛事线索、切换主题、探索像素空间；通过数字交互感受记忆被整理的过程。"},
    {"name": "文化", "code": "CULTURE", "question": "这里珍惜什么？", "lead": "赛场之外，生日、甜点、庆祝与礼物构成日常仪式，收藏馆将这些瞬间串成视觉故事。", "image": "assets/works/birthday.webp", "caption": "CULTURE · LITTLE CELEBRATIONS", "prompt": "共同记忆让不同场景和人物产生联系。", "note": "这里珍惜竞技精神，也珍惜平凡时光。插画、漫画、留言与小小礼物都是表达支持与祝福的方式。"},
    {"name": "形而上", "code": "BELIEF", "question": "这个世界相信什么？", "lead": "主题是成长、勇气与陪伴。柔和色调记录温暖日常，红黑色调表达竞技挑战与坚持。", "image": "assets/works/comic-gift.webp", "caption": "BELIEF · STORY FRAGMENTS", "prompt": "不同色彩不是善恶之分，而是同一世界的两种面貌。", "note": "记忆连接过去与未来；值得收藏的不只有胜负，还有成长路上的努力和每一次真诚的相遇。"}
  ];
  const explored = new Set();
  const progressText = document.getElementById('worldProgressText');
  const progressBar = document.getElementById('worldProgressBar');
  const mapButtons = [...document.querySelectorAll('[data-map-location]')];
  const sideTabs = [...overlay.querySelectorAll('[data-notebook-page]')];
  const title = document.getElementById('notebookTitle');
  const kicker = document.getElementById('notebookKicker');
  const lead = document.getElementById('notebookLead');
  const image = document.getElementById('notebookImage');
  const imageCaption = document.getElementById('notebookImageCaption');
  const prompt = document.getElementById('notebookPrompt');
  const pageNumber = document.getElementById('notebookPageNumber');
  const dots = document.getElementById('notebookDots');
  const noteStatus = overlay.querySelector('.note-save-status');
  const mapTab = document.getElementById('archiveMapTab');
  const notesTab = document.getElementById('archiveNotesTab');
  const enter = document.getElementById('archiveEnter');
  let current = 0;
  let selected = null;
  let previousFocus = null;
  const mapNotes = [...document.querySelectorAll('[data-map-note]')];
  const notebookNotes = [...overlay.querySelectorAll('[data-note]')];
  const mapStatus = document.getElementById('mapNoteStatus');
  function bindNote(note, index, partner) {
    const key = 'tking-world-note-' + index;
    try { note.value = window.TKingProfile.storage.getItem(key) ?? pages[index].note; } catch(e) { note.value = pages[index].note; }
    note.addEventListener('input', () => {
      if (partner) partner.value = note.value;
      try {
        window.TKingProfile.storage.setItem(key, note.value);
        noteStatus.textContent = '已自动保存 · 本浏览器';
        mapStatus.textContent = '已自动保存 · 本浏览器';
      } catch(e) {
        noteStatus.textContent = '浏览器无法保存，请复制文字备份';
        mapStatus.textContent = '无法自动保存，请复制文字备份';
      }
    });
  }
  mapNotes.forEach((note,index) => {
    bindNote(note,index,notebookNotes[index]);
    note.addEventListener('focus', () => selectMap(index));
  });
  notebookNotes.forEach((note,index) => bindNote(note,index,mapNotes[index]));
  window.addEventListener('tking:themechange',()=>{
    [...mapNotes,...notebookNotes].forEach((note,i)=>{const index=i<mapNotes.length?i:i-mapNotes.length;try{note.value=window.TKingProfile.storage.getItem('tking-world-note-'+index)??pages[index].note;}catch(e){note.value=pages[index].note;}});
    explored.clear();progressText.textContent='已探索 0 / 6';progressBar.style.width='0%';mapButtons.forEach(b=>b.closest('.archive-pin').classList.remove('is-visited','is-selected'));current=0;selected=null;
  });
  function selectMap(index) {
    selected = index;
    const page = pages[index];
    mapButtons.forEach((btn,i) => {
      btn.closest('.archive-pin').classList.toggle('is-selected', i === index);
      btn.setAttribute('aria-pressed', String(i === index));
    });
  }
  function renderPage(index) {
    current = (index + pages.length) % pages.length;
    const page = pages[current];
    title.textContent = page.question;
    kicker.textContent = `${String(current + 1).padStart(2,'0')} / ${page.code} · ${page.name}`;
    lead.textContent = page.lead;
    image.src = page.image;
    image.alt = `${page.name}档案插画`;
    imageCaption.textContent = page.caption;
    prompt.textContent = page.prompt;
    const sceneStrip = document.getElementById("notebookSceneStrip");
    if (sceneStrip) sceneStrip.hidden = current !== 0;
    pageNumber.textContent = `${String(current + 1).padStart(2,'0')} / 06`;
    dots.textContent = pages.map((_, i) => i === current ? '●' : '○').join(' ');
    sideTabs.forEach((tab,i) => {
      tab.classList.toggle('is-current', i === current);
      tab.setAttribute('aria-pressed', String(i === current));
    });
    explored.add(current);
    selectMap(current);
    mapButtons.forEach((button,i) => button.closest('.archive-pin').classList.toggle('is-visited', explored.has(i)));
    progressText.textContent = `已探索 ${explored.size} / 6`;
    progressBar.style.width = `${explored.size / 6 * 100}%`;
  }
  function openNotebook(index = selected ?? current) {
    previousFocus = document.activeElement;
    renderPage(index);
    overlay.hidden = false;
    overlay.scrollTop = 0;
    document.body.classList.add('world-notebook-open');
    mapTab.classList.remove('is-active');
    mapTab.removeAttribute('aria-current');
    notesTab.classList.add('is-active');
    notesTab.setAttribute('aria-current','page');
    closeButton.focus({preventScroll:true});
  }
  function closeNotebook() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('world-notebook-open');
    notesTab.classList.remove('is-active');
    notesTab.removeAttribute('aria-current');
    mapTab.classList.add('is-active');
    mapTab.setAttribute('aria-current','page');
    previousFocus?.focus?.({preventScroll:true});
  }
  enter?.addEventListener('click', () => openNotebook());
  notesTab.addEventListener('click', () => openNotebook());
  mapTab.addEventListener('click', () => closeNotebook());
  mapButtons.forEach((button,index) => {
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => selectMap(index));
    button.addEventListener('dblclick', () => openNotebook(index));
  });
  sideTabs.forEach(tab => tab.addEventListener('click', () => renderPage(Number(tab.dataset.notebookPage))));
  document.getElementById('notebookPrev')?.addEventListener('click', () => renderPage(current - 1));
  document.getElementById('notebookNext')?.addEventListener('click', () => renderPage(current + 1));
  closeButton.addEventListener('click', closeNotebook);
  overlay.addEventListener('click', event => { if (event.target === overlay) closeNotebook(); });
  document.addEventListener('keydown', event => {
    if (overlay.hidden) {
      if (event.key === 'Escape' && document.activeElement?.closest('#world')) {
        event.preventDefault();
        document.querySelector('#world .archive-back')?.click();
      }
      return;
    }
    if (event.key === 'Escape') {event.preventDefault();closeNotebook();return;}
    if (event.key === 'Tab') {
      const focusable = [...overlay.querySelectorAll('button:not([disabled]), textarea')];
      const first=focusable[0],last=focusable[focusable.length-1];
      if (event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus();}
      else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus();}
    }
    if (event.target.matches('textarea,input,[contenteditable]')) return;
    if (event.key === 'ArrowRight') {event.preventDefault();renderPage(current + 1);}
    if (event.key === 'ArrowLeft') {event.preventDefault();renderPage(current - 1);}
  });
})();


(() => {
  const stream = document.getElementById('chatStream');
  if (!stream) return;
  const windowEl = stream.closest('.world-chat-window');
  const editor = document.getElementById('chatEditor');
  const input = document.getElementById('chatText');
  const pause = document.getElementById('chatPause');
  const status = document.getElementById('chatStatus');
  const defaults = ['这里是 TKing 的世界…','新的故事正在展开——','今天也要开心呀 ♡','探索 · 收集 · 记录','把小小的快乐收藏起来','欢迎来到奇想收藏馆'];
  let messages = defaults, paused = false, animation = null, distance = 0;
  const speed = 11; // CSS pixels per second; no reversing, no easing at seams.
  function loadMessages(){messages=defaults;try {
    const saved = JSON.parse(window.TKingProfile.storage.getItem('tking-world-chat-v1'));
    if (Array.isArray(saved) && saved.every(x => typeof x === 'string')) messages = saved;
  } catch (e) {}}
  loadMessages();
  let streamVisible=true;
  function syncPlayback() {
    if (!animation) return;
    if (paused || !editor.hidden || !streamVisible || document.hidden) animation.pause();
    else animation.play();
  }
  function makeBubble(text) {
    const el = document.createElement('div');
    el.className = 'world-chat-bubble';
    const icon = document.createElement('span');
    icon.textContent = '♡';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = text;
    el.append(icon, label);
    return el;
  }
  function updateMotion() {
    const group = stream.firstElementChild;
    if (!group) return;
    const height = group.getBoundingClientRect().height;
    if (!height || (animation && Math.abs(height - distance) < .1)) return;
    // Preserve the current pixel offset if the page changes size.
    const offset = animation ? ((Number(animation.currentTime) || 0) / 1000 * speed) % distance : 0;
    animation?.cancel();
    distance = height;
    animation = stream.animate([
      { transform: 'translate3d(0,0,0)' },
      { transform: 'translate3d(0,-' + height + 'px,0)' }
    ], { duration: height / speed * 1000, iterations: Infinity, easing: 'linear' });
    animation.currentTime = ((offset % height) / speed) * 1000;
    syncPlayback();
  }
  const observer = new ResizeObserver(updateMotion);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{streamVisible=entries[0].isIntersecting;syncPlayback();}).observe(windowEl);
  document.addEventListener('visibilitychange',syncPlayback);
  function reset() {
    animation?.cancel();
    animation = null;
    distance = 0;
    observer.disconnect();
    stream.replaceChildren();
    if (!messages.length) return;
    const group = document.createElement('div');
    group.className = 'world-chat-group';
    // Whole-message cycles, with enough rows to cover even tall viewports.
    const repetitions = Math.max(1, Math.ceil(18 / messages.length));
    for (let i = 0; i < repetitions; i++) messages.forEach(text => group.append(makeBubble(text)));
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    stream.append(group, clone);
    observer.observe(group);
    observer.observe(windowEl);
    updateMotion();
  }
  // The continuous ribbon only reads editor-saved messages.
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? '播放弹幕' : '暂停弹幕');
    syncPlayback();
  };
  document.getElementById('chatEdit').onclick = () => {
    input.value = messages.join('\n'); status.textContent = '';
    editor.hidden = false; syncPlayback(); input.focus();
  };
  document.getElementById('chatCancel').onclick = () => { editor.hidden = true; syncPlayback(); };
  function saveChatDraft() {
    const next = input.value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    try { window.TKingProfile.storage.setItem('tking-world-chat-v1', JSON.stringify(next)); }
    catch (e) { status.textContent = '浏览器无法保存，请备份文字'; return false; }
    messages = next; editor.hidden = true; reset(); return true;
  }
  document.getElementById('chatSave').onclick = saveChatDraft;
  window.addEventListener('tking:beforethemechange', event => {
    if (!editor.hidden && !saveChatDraft()) event.preventDefault();
  });
  window.addEventListener('tking:themechange',()=>{loadMessages();editor.hidden=true;reset();});
  reset();
})();

/* World browser: movable and freely resizable, with local layout memory. */
(() => {
  const frame = document.querySelector('.world-browser');
  if (!frame) return;
  const scene = frame.closest('.archive-scene');
  const bar = frame.querySelector('.world-browser-bar');
  const grip = frame.querySelector('.world-browser-resize');
  const reset = document.getElementById('worldBrowserReset');
  const key = 'tking-world-browser-layout-v1';
  const edge = 8;
  let layout = null, active = null;
  function loadLayout(){layout=null;try {
    const saved = JSON.parse(window.TKingProfile.storage.getItem(key));
    if (saved && ['x','y','w','h'].every(k => Number.isFinite(saved[k])) && saved.w > 0 && saved.h > 0) layout = saved;
  } catch (e) {}}
  loadLayout();
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function sceneSize() { return { w: scene.clientWidth, h: scene.clientHeight }; }
  function rect() {
    const a = frame.getBoundingClientRect(), b = scene.getBoundingClientRect();
    return { x: a.left-b.left, y: a.top-b.top, w: a.width, h: a.height };
  }
  function fits(r) {
    const s = sceneSize();
    const maxW = Math.max(1,s.w-edge*2), maxH = Math.max(1,s.h-edge*2);
    const w = clamp(r.w, Math.min(235,maxW), maxW);
    const h = clamp(r.h, Math.min(190,maxH), maxH);
    return { x:clamp(r.x,edge,s.w-w-edge), y:clamp(r.y,edge,s.h-h-edge), w,h };
  }
  function apply(r) {
    frame.classList.add('world-browser-custom');
    Object.assign(frame.style, {
      left: r.x+'px', top: r.y+'px', width: r.w+'px', height: r.h+'px', transform:'none'
    });
  }
  function store() {
    const r = rect(), s = sceneSize();
    if (!s.w || !s.h) return;
    layout = { x:r.x/s.w, y:r.y/s.h, w:r.w/s.w, h:r.h/s.h };
    try { window.TKingProfile.storage.setItem(key,JSON.stringify(layout)); } catch(e) {}
  }
  function restore() {
    if (!layout || active) return;
    const s=sceneSize();
    if (!s.w || !s.h) return;
    apply(fits({ x:layout.x*s.w,y:layout.y*s.h,w:layout.w*s.w,h:layout.h*s.h }));
  }
  function clear() {
    layout = null;
    frame.classList.remove('world-browser-custom');
    ['left','top','width','height','transform'].forEach(prop => frame.style.removeProperty(prop));
    try { window.TKingProfile.storage.removeItem(key); } catch(e) {}
  }
  reset.addEventListener('click',clear);
  function start(event, mode) {
    if (active || event.button !== 0 || (mode === 'move' && event.target.closest('button'))) return;
    event.preventDefault();
    const r=rect();
    apply(fits(r));
    active={ mode, pointer:event.pointerId, target:event.currentTarget, x:event.clientX, y:event.clientY, r:rect() };
    frame.classList.add('world-browser-adjusting');
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (!active || active.pointer !== event.pointerId) return;
    const dx=event.clientX-active.x,dy=event.clientY-active.y, r=active.r, s=sceneSize();
    if (active.mode === 'move') apply(fits({x:r.x+dx,y:r.y+dy,w:r.w,h:r.h}));
    else {
      const w=clamp(r.w+dx,Math.min(235,s.w-r.x-edge),s.w-r.x-edge);
      const h=clamp(r.h+dy,Math.min(190,s.h-r.y-edge),s.h-r.y-edge);
      apply(fits({x:r.x,y:r.y,w,h}));
    }
  }
  function finish(event) {
    if (!active || active.pointer !== event.pointerId) return;
    const a=active;
    active=null;
    if (a.target.hasPointerCapture(a.pointer)) a.target.releasePointerCapture(a.pointer);
    frame.classList.remove('world-browser-adjusting');
    store();
  }
  function nudge(event,mode) {
    if (event.target !== event.currentTarget) return;
    const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if (!deltas[event.key]) return;
    event.preventDefault();
    const [ux,uy]=deltas[event.key], amount=event.shiftKey?25:8, r=rect(), s=sceneSize();
    if (mode==='move') apply(fits({x:r.x+ux*amount,y:r.y+uy*amount,w:r.w,h:r.h}));
    else apply(fits({x:r.x,y:r.y,w:Math.min(r.w+ux*amount,s.w-r.x-edge),h:Math.min(r.h+uy*amount,s.h-r.y-edge)}));
    store();
  }
  [[bar,'move'],[grip,'resize']].forEach(([el,mode])=>{
    el.addEventListener('pointerdown',e=>start(e,mode));
    el.addEventListener('pointermove',move);
    ['pointerup','pointercancel','lostpointercapture'].forEach(name=>el.addEventListener(name,finish));
    el.addEventListener('keydown',e=>nudge(e,mode));
  });
  new ResizeObserver(restore).observe(scene);
  window.addEventListener('tking:themechange',()=>{active=null;frame.classList.remove('world-browser-custom','world-browser-adjusting');['left','top','width','height','transform'].forEach(p=>frame.style.removeProperty(p));loadLayout();restore();});
  restore();
})();

/* Move the send bubble without interrupting text entry or the submit button. */
(() => {
  const panel=document.querySelector('.world-chat-compose');
  const grip=document.getElementById('chatComposeGrip');
  const scene=panel?.closest('.archive-scene');
  if(!scene||!grip)return;
  const key='tking-world-chat-compose-layout-v1',edge=8;
  let saved=null,active=null;
  function loadPosition(){saved=null;try {
    const value=JSON.parse(window.TKingProfile.storage.getItem(key));
    if(value&&Number.isFinite(value.x)&&Number.isFinite(value.y))saved=value;
  }catch(e){}}
  loadPosition();
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function rect(){
    const p=panel.getBoundingClientRect(),s=scene.getBoundingClientRect();
    return {x:p.left-s.left,y:p.top-s.top,w:p.width,h:p.height};
  }
  function moveTo(x,y){
    const {w,h}=rect();
    panel.style.left=clamp(x,edge,Math.max(edge,scene.clientWidth-w-edge))+'px';
    panel.style.top=clamp(y,edge,Math.max(edge,scene.clientHeight-h-edge))+'px';
    panel.classList.add('chat-custom-position');
  }
  function save(){
    if(!scene.clientWidth||!scene.clientHeight)return;
    const r=rect();
    saved={x:r.x/scene.clientWidth,y:r.y/scene.clientHeight};
    try{window.TKingProfile.storage.setItem(key,JSON.stringify(saved));}catch(e){}
  }
  function restore(){
    if(saved&&!active&&scene.clientWidth&&scene.clientHeight)moveTo(saved.x*scene.clientWidth,saved.y*scene.clientHeight);
  }
  function reset(){
    saved=null;
    panel.style.removeProperty('left');panel.style.removeProperty('top');
    panel.classList.remove('chat-custom-position');
    try{window.TKingProfile.storage.removeItem(key);}catch(e){}
  }
  panel.addEventListener('pointerdown',e=>{
    if(active||e.button!==0||e.isPrimary===false)return;
    if(!grip.contains(e.target)&&e.target.closest('button,input,textarea,a,[contenteditable]'))return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,r:rect(),moved:false};
    panel.setPointerCapture(e.pointerId);e.preventDefault();
  });
  panel.addEventListener('pointermove',e=>{
    if(!active||active.id!==e.pointerId)return;
    const dx=e.clientX-active.x,dy=e.clientY-active.y;
    if(!active.moved&&Math.hypot(dx,dy)<3)return;
    active.moved=true;
    panel.classList.add('chat-dragging');
    moveTo(active.r.x+dx,active.r.y+dy);
  });
  function finish(e){
    if(!active||e.pointerId!==active.id)return;
    const previous=active;active=null;
    panel.classList.remove('chat-dragging');
    if(panel.hasPointerCapture(e.pointerId))panel.releasePointerCapture(e.pointerId);
    if(previous.moved)save();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>panel.addEventListener(name,finish));
  // Pointer capture is on the panel; accept double clicks in its heart area.
  grip.addEventListener('dblclick',reset);
  panel.addEventListener('dblclick',e=>{
    const r=grip.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)reset();
  });
  grip.addEventListener('keydown',e=>{
    if(e.key==='Home'){e.preventDefault();reset();return;}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!d)return;
    e.preventDefault();const r=rect(),step=e.shiftKey?25:8;
    moveTo(r.x+d[0]*step,r.y+d[1]*step);save();
  });
  if('ResizeObserver' in window)new ResizeObserver(restore).observe(scene);
  else window.addEventListener('resize',restore);
  window.addEventListener('tking:themechange',()=>{active=null;const draft=document.getElementById('worldChatMessage');if(draft)draft.value='';panel.style.removeProperty('left');panel.style.removeProperty('top');panel.classList.remove('chat-custom-position','chat-dragging');loadPosition();restore();});
  restore();
})();

/* Compact ranking ticker: same records and saved images as the planet archive. */
(() => {
  const card=document.getElementById('raceForecast');
  if(!card)return;
  const scene=card.closest('.archive-scene'),anchor=document.getElementById('mapNoteStatus');
  const pick=document.getElementById('racePick'),overlay=document.getElementById('racePickOverlay');
  const fan=document.getElementById('racePickFan'),close=document.getElementById('racePickClose');
  const viewport=document.getElementById('raceRankViewport');
  const storeKey='world-race-forecast-v1',recordKey='tking-rank-records-v1';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0,fanOpen=false,autoTimer=0,generation=0;
  let records;function loadRecords(){records=null;try{records=JSON.parse(window.TKingProfile.storage.getItem(recordKey));}catch(e){}
  if(!Array.isArray(records)||records.length!==5||records.some(r=>!r||typeof r!=='object'))records=Array.from({length:5},(_,i)=>({id:i,name:'战队 '+(i+1),note:'',photo:i}));}
  loadRecords();
  function save(){
    try{window.TKingProfile.storage.setItem(recordKey,JSON.stringify(records));}
    catch(e){alert('保存失败，请检查浏览器本地储存');}
  }
  function tickerRow(index){
    const r=records[index],row=document.createElement('div');row.className='rank-ticker-row';
    row.dataset.rank=String(index+1);
    const num=document.createElement('span');num.className='rank-ticker-number';num.textContent=String(index+1).padStart(2,'0');
    const info=document.createElement('div');info.className='rank-ticker-info';
    const name=document.createElement('strong');name.textContent=r.name||'未命名战队';name.title=name.textContent;info.append(name);
    if(r.note){const note=document.createElement('small');note.textContent=r.note;note.title=r.note;info.append(note);}
    row.append(num,info);return row;
  }
  function stopTimer(){clearTimeout(autoTimer);autoTimer=0;}
  function render(){generation++;viewport.replaceChildren(tickerRow(current));}
  let tickerVisible=true;
  function schedule(){
    stopTimer();if(fanOpen||document.hidden||!tickerVisible)return;
    autoTimer=setTimeout(step,3800);
  }
  async function step(){
    if(fanOpen||document.hidden||!tickerVisible)return;
    const previous=viewport.firstElementChild,next=(current+1)%records.length;
    const incoming=tickerRow(next),token=++generation;
    if(!previous||reduce.matches||!incoming.animate){current=next;render();schedule();return;}
    viewport.append(incoming);
    const opts={duration:620,easing:'cubic-bezier(.22,.72,.25,1)',fill:'both'};
    const animations=[previous.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],opts),incoming.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],opts)];
    await Promise.allSettled(animations.map(a=>a.finished));
    if(token!==generation)return;
    current=next;render();schedule();
  }
  document.addEventListener('visibilitychange',()=>{render();schedule();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{tickerVisible=entries[0].isIntersecting;schedule();}).observe(viewport);
  const coverKey='tking-dossier-cover-v1';
  const defaultCover={title:'Be Victorious',subtitle:'赛事预测·预约·选手档案'};let cover;
  function loadCover(){cover={...defaultCover};try{const saved=JSON.parse(window.TKingProfile.storage.getItem(coverKey));if(saved&&typeof saved.title==='string'&&typeof saved.subtitle==='string')cover=saved;}catch(e){}}
  loadCover();
  function showCover(){
    fan.classList.add('dossier-cover-mode');
    fan.innerHTML='<section class="dossier-poster"><div class="dossier-orbit-art" aria-hidden="true"><div class="dossier-arc-wide"></div><div class="dossier-arc-thin"></div><div class="dossier-orbit-lines"></div><i class="dossier-dot dot-one"></i><i class="dossier-dot dot-two"></i><i class="dossier-dot dot-three"></i><span class="dossier-star star-one">✦</span><span class="dossier-star star-two">✧</span><span class="dossier-star star-three">✦</span></div><div class="dossier-poster-stripe" aria-hidden="true"></div><div class="dossier-card-arc" aria-label="五张选手身份卡"></div><div class="dossier-poster-copy"><h1 class="dossier-poster-title"></h1><p class="dossier-poster-subtitle"></p><button class="dossier-edit-title" type="button">编辑标题</button><form class="dossier-title-form" hidden><label>主标题<input maxlength="28" name="title" required></label><label>副标题<input maxlength="50" name="subtitle"></label><div><button type="submit">保存</button><button type="button" class="dossier-edit-cancel">取消</button></div></form></div></section>';
    const title=fan.querySelector('.dossier-poster-title'),sub=fan.querySelector('.dossier-poster-subtitle');
    const form=fan.querySelector('.dossier-title-form'),titleInput=form.elements.title,subInput=form.elements.subtitle;
    const editButton=fan.querySelector('.dossier-edit-title');
    function updateTitle(){
      title.textContent=cover.title;title.dataset.reflection=cover.title;
      title.style.setProperty('--title-fit',String(Math.max(0.48,Math.min(1,10/Math.max(1,Array.from(cover.title).length)))));
      sub.textContent=cover.subtitle;
    }
    updateTitle();
    editButton.addEventListener('click',()=>{titleInput.value=cover.title;subInput.value=cover.subtitle;form.hidden=false;titleInput.focus();});
    fan.querySelector('.dossier-edit-cancel').addEventListener('click',()=>{form.hidden=true;editButton.focus();});
    form.addEventListener('submit',e=>{e.preventDefault();let next={title:titleInput.value.trim(),subtitle:subInput.value.trim()};if(!next.title)return;try{window.TKingProfile.storage.setItem(coverKey,JSON.stringify(next));}catch(e){alert('标题保存失败，请检查浏览器本地储存。');return;}cover=next;updateTitle();form.hidden=true;editButton.focus();});
    buildCardArc(fan.querySelector('.dossier-card-arc'));
    const ribbons=document.createElement('div');ribbons.className='gold-ribbons';ribbons.setAttribute('aria-hidden','true');
    for(let i=0;i<32;i++){const r=document.createElement('span');r.className='gold-ribbon';r.style.cssText=`--x:${1+Math.random()*98}%;--w:${5+Math.random()*5}px;--h:${13+Math.random()*15}px;--t:${9+Math.random()*7}s;--delay:${-Math.random()*16}s;--spin:${1.2+Math.random()*2}s`;r.append(document.createElement('i'));ribbons.append(r);}
    fan.querySelector('.dossier-poster').append(ribbons);
  }
  let archiveEnterToken=0;
  function openFan(){
    if(fanOpen)return;
    const enter=()=>{
      if(fanOpen)return;
      stopTimer();render();fanOpen=true;
      showCover();const token=++archiveEnterToken;overlay.classList.add('tk-archive-enter','tk-archive-ready');fan.hidden=false;overlay.hidden=false;
      document.body.classList.add('race-pick-open');
      close.focus({preventScroll:true});
      // The iris controller owns the handoff; for the no-motion fallback clean up separately.
      if(!overlay.classList.contains('tk-orbit-reveal'))setTimeout(()=>{if(token===archiveEnterToken)overlay.classList.remove('tk-archive-enter');},920);
    };
    if(window.TKingCutscene)window.TKingCutscene.play('archive',pick,enter);else enter();
  }
  // One lifted postcard, independent of the original cover and ranking data.
  const postcard=document.getElementById('dossierPostcard');
  const lift=document.getElementById('postcardLift'),turn=document.getElementById('postcardTurn');
  const fields=[...turn.querySelectorAll('[data-id-field]')], photoButton=document.getElementById('idPhotoButton'), photoFile=document.getElementById('idPhotoFile'), idPhoto=document.getElementById('idPhoto'), photoHint=document.getElementById('idPhotoHint'), flip=document.getElementById('postcardFlip');
  const postcardClose=document.getElementById('postcardClose'),savedStatus=document.getElementById('postcardStatus');
  // Card 1 retains the exact original storage keys and defaults.
  const noteKey='tking-dossier-student-card-v1',letterKey='tking-player-letter-v1',cardCount=5;
  let editingCard=0,photoData='assets/works/player-id-portrait.webp';
  const defaults=fields.map(f=>f.type==='checkbox'?f.checked:f.value);
  const letter=document.getElementById('playerLetter'),address=document.getElementById('playerAddress'),letterStatus=document.getElementById('letterStatus');
  const keyFor=(key,index)=>index===0?key:key+'-card-'+(index+1);
  const cardMemory=new Map(),letterMemory=new Map(),cards=[];
  const blankIdentity={school:'选手档案',name:'',class:'',grade:'',gradeLabel:'MVP',code:'› › › › ›  ✦',check1:false,check2:false,signature:'',number:''};
  function readStored(key){try{return JSON.parse(window.TKingProfile.storage.getItem(key)||'{}')||{};}catch(e){return {};}}
  function readCard(index){
    const data=cardMemory.get(index)||readStored(keyFor(noteKey,index));
    const values=Object.fromEntries(fields.map((f,i)=>{const key=f.dataset.idField;return [key,data.fields?.[key]??(index===0?defaults[i]:(blankIdentity[key]??defaults[i]))];}));
    return {fields:values,photo:data.photo||(index===0?'assets/works/player-id-portrait.webp':'')};
  }
  function writeCard(index,data){
    cardMemory.set(index,data);
    try{window.TKingProfile.storage.setItem(keyFor(noteKey,index),JSON.stringify(data));return true;}catch(e){return false;}
  }
  function loadCard(index){
    const data=readCard(index);
    fields.forEach(f=>{const v=data.fields[f.dataset.idField];if(f.type==='checkbox')f.checked=!!v;else f.value=v;});
    photoData=data.photo;showPhoto();
  }
  function refreshPreview(target,index=Number(target?.dataset.cardIndex||0)){
    if(!target)return;
    const data=readCard(index),clone=turn.querySelector('.id-card-face').cloneNode(true);
    const img=clone.querySelector('#idPhoto'),hint=clone.querySelector('#idPhotoHint');
    img.hidden=!data.photo;hint.hidden=!!data.photo;
    if(data.photo)img.src=data.photo;else img.removeAttribute('src');
    clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    clone.querySelectorAll('input').forEach(el=>{
      if(el.type==='file'){el.remove();return;}
      const val=data.fields[el.dataset.idField],span=document.createElement('span');span.className=el.className;
      span.textContent=el.type==='checkbox'?(val?'☑':'☐'):(val||'—');el.replaceWith(span);
    });
    clone.querySelectorAll('button').forEach(el=>{const div=document.createElement('div');div.className='id-preview-photo';div.append(...el.childNodes);el.replaceWith(div);});
    clone.querySelector('.postcard-status').textContent='';
    clone.setAttribute('aria-hidden','true');target.replaceChildren(clone);
    target.setAttribute('aria-label','打开第 '+(index+1)+' 张选手身份卡'+(data.fields.name?'：'+data.fields.name:''));
  }
  function buildCardArc(arc){
    cards.length=0;let active=0,wheelTotal=0,lastWheel=0,lastStep=-Infinity;
    const position=(index,center)=>((index-center+cardCount+2)%cardCount)-2;
    function arrange(animate=false,previous=active){
      cards.forEach((card,index)=>{
        const slot=position(index,active),old=position(index,previous);
        card.dataset.slot=String(slot);
        card.classList.toggle('is-current',slot===0);
        if(animate&&Math.abs(old-slot)>1&&!reduce.matches){
          card.classList.remove('arc-wrap');
          void card.offsetWidth;
          card.classList.add('arc-wrap');
        }
      });
    }
    for(let i=0;i<cardCount;i++){
      const card=document.createElement('button');card.type='button';card.className='dossier-poster-photo';card.dataset.cardIndex=String(i);
      refreshPreview(card,i);card.addEventListener('click',()=>openPostcard(card));
      card.addEventListener('animationend',()=>card.classList.remove('arc-wrap'));
      cards.push(card);arc.append(card);
    }
    arrange();
    function shift(direction){
      const previous=active;active=(active+direction+cardCount)%cardCount;arrange(true,previous);
    }
    arc.addEventListener('wheel',e=>{
      if(!e.target.closest('.dossier-poster-photo')||postcardOpen||e.ctrlKey||!e.deltaY)return;
      e.preventDefault();
      const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?360:1);
      if(now-lastWheel>220||Math.sign(delta)!==Math.sign(wheelTotal))wheelTotal=0;
      lastWheel=now;wheelTotal+=delta;
      if(now-lastStep<410||Math.abs(wheelTotal)<40)return;
      const direction=Math.sign(wheelTotal);wheelTotal=0;lastStep=now;shift(direction);
    },{passive:false});
    arc.addEventListener('pointerleave',()=>{wheelTotal=0;lastWheel=0;});
  }
  function saveLetter(){
    const data={text:letter.value,address:address.value};letterMemory.set(editingCard,data);
    try{window.TKingProfile.storage.setItem(keyFor(letterKey,editingCard),JSON.stringify(data));letterStatus.textContent='已自动保存';}catch(e){letterStatus.textContent='保存失败';}
  }
  [letter,address].forEach(el=>el.addEventListener('input',saveLetter));
  function showPhoto(){idPhoto.hidden=!photoData;photoHint.hidden=!!photoData;if(photoData)idPhoto.src=photoData;else idPhoto.removeAttribute('src');}
  function saveCard(){
    const data={photo:photoData,fields:Object.fromEntries(fields.map(f=>[f.dataset.idField,f.type==='checkbox'?f.checked:f.value]))};
    savedStatus.textContent=writeCard(editingCard,data)?'已自动保存':'保存失败：浏览器存储不足';
  }
  let sourcePhoto=null,postcardOpen=false,postcardClosing=false,rotationX=0,rotationY=0,backFacing=false,drag=null,flight=null;
  const rad=Math.PI/180;
  function paintPostcard(){
    turn.style.transform='rotateY('+rotationY+'deg) rotateX('+rotationX+'deg)';
    backFacing=Math.cos(rotationX*rad)*Math.cos(rotationY*rad)<0;
    turn.dataset.face=backFacing?'back':'front';
    flip.textContent=backFacing?'翻回正面':'翻到背面';
    flip.setAttribute('aria-pressed',String(backFacing));
    fields.forEach(f=>f.tabIndex=backFacing?-1:0);photoButton.tabIndex=backFacing?-1:0;letter.tabIndex=address.tabIndex=backFacing?0:-1;
  }
  function settlePostcard(toBack=backFacing){
    turn.classList.remove('postcard-dragging');
    rotationX=0;
    // Keep the nearest equivalent angle, including after multiple full rotations.
    rotationY=(toBack?180:0)+360*Math.round((rotationY-(toBack?180:0))/360);
    paintPostcard();
  }
  function cardPose(trigger,rect,centerWidth){
    let angle=-5,scale=rect.width/centerWidth;
    try{const transform=new DOMMatrix(getComputedStyle(trigger).transform);
      angle=Math.atan2(transform.b,transform.a)/rad;
      scale=(trigger.offsetWidth*Math.hypot(transform.a,transform.b))/centerWidth;
    }catch(e){}
    return {angle,scale};
  }
  function openPostcard(trigger){
    if(postcardOpen||postcardClosing)return;
    sourcePhoto=trigger;editingCard=Number(trigger.dataset.cardIndex||0);const from=trigger.getBoundingClientRect();
    rotationX=rotationY=0;drag=null;turn.classList.remove('postcard-dragging');paintPostcard();
    loadCard(editingCard);const msg=letterMemory.get(editingCard)||readStored(keyFor(letterKey,editingCard));letter.value=msg.text||'';address.value=msg.address||'';letterStatus.textContent='';
    savedStatus.textContent='';
    postcard.hidden=false;postcardOpen=true;document.body.classList.add('dossier-postcard-open');trigger.classList.add('postcard-source-hidden');
    const to=lift.getBoundingClientRect(),dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;
    if(!reduce.matches&&lift.animate&&to.width&&to.height){
      const pose=cardPose(trigger,from,to.width);
      flight=lift.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate('+pose.angle+'deg) scale('+pose.scale+')'},{transform:'none'}],{duration:530,easing:'cubic-bezier(.2,.76,.27,1)'});
    }
    postcardClose.focus({preventScroll:true});
  }
  function closePostcard(immediate=false){
    if(!postcardOpen)return;
    postcardClosing=true;drag=null;flight?.cancel();turn.classList.remove('postcard-dragging');
    const trigger=sourcePhoto;settlePostcard(false);
    function done(){postcard.hidden=true;postcardOpen=false;postcardClosing=false;document.body.classList.remove('dossier-postcard-open');refreshPreview(trigger);trigger?.classList.remove('postcard-source-hidden');trigger?.focus({preventScroll:true});sourcePhoto=null;}
    if(immediate||reduce.matches||!lift.animate||!trigger){done();return;}
    const from=lift.getBoundingClientRect(),to=trigger.getBoundingClientRect();
    const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
    const pose=cardPose(trigger,to,from.width);
    flight=lift.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) rotate('+pose.angle+'deg) scale('+pose.scale+')'}],{duration:400,easing:'cubic-bezier(.4,0,.35,1)',fill:'forwards'});
    flight.finished.then(()=>{done();flight.cancel();}).catch(()=>{});
  }
  function dragBegin(e){
    if(postcardClosing||drag||e.button!==0||e.target.closest('textarea,button,input,label'))return;
    e.preventDefault();flight?.cancel();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:rotationX,ry:rotationY};
    turn.classList.add('postcard-dragging');turn.setPointerCapture(e.pointerId);
  }
  function dragMove(e){
    if(!drag||drag.id!==e.pointerId)return;
    const factor=180/Math.max(160,lift.clientWidth*.55);
    rotationY=drag.ry+(e.clientX-drag.x)*factor;
    rotationX=drag.rx-(e.clientY-drag.y)*factor;
    paintPostcard();
  }
  function dragEnd(e){
    if(!drag||drag.id!==e.pointerId)return;
    drag=null;settlePostcard();
    if(turn.hasPointerCapture(e.pointerId))turn.releasePointerCapture(e.pointerId);
  }
  turn.addEventListener('pointerdown',dragBegin);
  turn.addEventListener('pointermove',dragMove);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>turn.addEventListener(type,dragEnd));
  flip.addEventListener('click',()=>{if(!postcardClosing){rotationY+=180;settlePostcard(!backFacing);}});
  postcardClose.addEventListener('click',()=>closePostcard());
  postcard.addEventListener('click',e=>{if(e.target===postcard)closePostcard();});
  fields.forEach(f=>f.addEventListener('input',saveCard));
  photoButton.addEventListener('click',()=>photoFile.click());
  photoFile.addEventListener('change',()=>{
    const file=photoFile.files[0];if(!file)return;
    const index=editingCard,url=URL.createObjectURL(file),img=new Image();
    const saveTask=new Promise(resolve=>{
      img.onload=()=>{
        try {
          const c=document.createElement('canvas'),scale=Math.min(1,900/Math.max(img.width,img.height));
          c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          const photo=c.toDataURL('image/jpeg',.85);
          if(postcardOpen&&editingCard===index){photoData=photo;showPhoto();saveCard();}
          else {const data=readCard(index);data.photo=photo;if(!writeCard(index,data))alert('身份卡图片保存失败，请检查浏览器空间。');refreshPreview(cards[index],index);}
        } catch(e) { if(editingCard===index)savedStatus.textContent='无法保存图片'; }
        finally { URL.revokeObjectURL(url); resolve(); }
      };
      img.onerror=()=>{URL.revokeObjectURL(url);if(editingCard===index)savedStatus.textContent='无法读取图片';resolve();};
      img.src=url;photoFile.value='';
    });
    window.TKingProfile.track(saveTask);
  });
  function closeFan(){
    if(!fanOpen)return;
    window.TKingCutscene?.cancelArchive();
    if(postcardOpen)closePostcard(true);
    fanOpen=false;archiveEnterToken++;overlay.classList.remove('tk-archive-enter','tk-archive-ready');overlay.hidden=true;fan.classList.remove('dossier-cover-mode');fan.replaceChildren();
    document.body.classList.remove('race-pick-open');
    pick.focus({preventScroll:true});current=0;render();schedule();
  }
  pick.addEventListener('click',openFan);
  close.addEventListener('click',closeFan);
  overlay.addEventListener('click',e=>{if(e.target===overlay||e.target===fan)closeFan();});
  document.addEventListener('keydown',e=>{
    if(!fanOpen)return;
    if(postcardOpen){
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!postcardClosing)closePostcard();return;}
      if(e.key==='Tab'){
        const targets=[postcardClose,flip,...(backFacing?[letter,address]:[photoButton,...fields])];
        const i=targets.indexOf(document.activeElement);e.preventDefault();targets[(i+(e.shiftKey?-1:1)+targets.length)%targets.length].focus();
      }
      return;
    }
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeFan();}
    else if(e.key==='Tab'){
      const targets=[close,...Array.from(fan.querySelectorAll("button:not(:disabled),input:not([hidden])")).filter(el=>!el.closest("[hidden]"))];
      const i=targets.indexOf(document.activeElement);
      e.preventDefault();targets[(i+(e.shiftKey?-1:1)+targets.length)%targets.length].focus();
    }
  },true);
  // Keep the existing responsive placement and the drag module.
  const small=matchMedia('(max-width:760px)');
  function place(){
    if(small.matches){if(card.parentElement===scene)scene.after(card);}
    else if(card.parentElement!==scene)scene.insertBefore(card,anchor);
  }
  small.addEventListener('change',place);place();
  window.addEventListener('tking:themechange',()=>{stopTimer();loadRecords();loadCover();cardMemory.clear();letterMemory.clear();current=0;render();schedule();});
  render();schedule();
})();

/* Reposition the race preview independently of the main window and send bubble. */
(() => {
  const card=document.getElementById('raceForecast');
  const bar=card?.querySelector('.race-card-head');
  const world=document.getElementById('world');
  const scene=world?.querySelector('.archive-scene');
  if(!card||!bar||!scene)return;
  const small=matchMedia('(max-width:760px)');
  const key='tking-race-forecast-layout-v1';
  const edge=8;
  let saved={},offset={x:0,y:0},active=null;
  function loadPosition(){saved={};try {
    const data=JSON.parse(window.TKingProfile.storage.getItem(key));
    if(data&&typeof data==='object'){
      for(const mode of ['desktop','mobile']){
        const v=data[mode];
        if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))saved[mode]=v;
      }
    }
  }catch(e){}}
  loadPosition();
  function mode(){return small.matches?'mobile':'desktop';}
  function bounds(){return (small.matches?world:scene).getBoundingClientRect();}
  function position(){
    const a=card.getBoundingClientRect(),b=bounds();
    return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height,W:b.width,H:b.height};
  }
  function clearOffset(){
    offset={x:0,y:0};
    card.style.removeProperty('transform');
    card.classList.remove('race-custom-position');
  }
  function apply(x,y){
    const r=position();
    if(!r.W||!r.H||!r.w||!r.h)return;
    const targetX=Math.max(edge,Math.min(Math.max(edge,r.W-r.w-edge),x));
    const targetY=Math.max(edge,Math.min(Math.max(edge,r.H-r.h-edge),y));
    // Translate from the original layout. This preserves its responsive width and
    // the card's existing flow placement on phones and smaller screens.
    offset={x:targetX-(r.x-offset.x),y:targetY-(r.y-offset.y)};
    card.style.transform='translate3d('+offset.x+'px,'+offset.y+'px,0)';
    card.classList.add('race-custom-position');
  }
  function write(){
    try{window.TKingProfile.storage.setItem(key,JSON.stringify(saved));}catch(e){}
  }
  function save(){
    const r=position();
    if(!r.W||!r.H)return;
    saved[mode()]={x:r.x/r.W,y:r.y/r.H};write();
  }
  function restore(){
    if(active)return;
    const data=saved[mode()];
    if(!data){clearOffset();return;}
    const r=position();
    if(r.W&&r.H)apply(data.x*r.W,data.y*r.H);
  }
  function reset(){
    delete saved[mode()];write();clearOffset();
  }
  bar.addEventListener('pointerdown',e=>{
    if(active||e.button!==0||e.isPrimary===false||e.target.closest('button,input,a,textarea'))return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,r:position(),moved:false};
    bar.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  bar.addEventListener('pointermove',e=>{
    if(!active||active.id!==e.pointerId)return;
    const dx=e.clientX-active.x,dy=e.clientY-active.y;
    if(!active.moved&&Math.hypot(dx,dy)<3)return;
    active.moved=true;card.classList.add('race-dragging');
    apply(active.r.x+dx,active.r.y+dy);
  });
  function finish(e){
    if(!active||active.id!==e.pointerId)return;
    const previous=active;active=null;
    card.classList.remove('race-dragging');
    if(bar.hasPointerCapture(e.pointerId))bar.releasePointerCapture(e.pointerId);
    if(previous.moved)save();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>bar.addEventListener(name,finish));
  bar.addEventListener('dblclick',e=>{
    if(e.target.closest('button,input'))return;
    e.preventDefault();reset();
  });
  bar.addEventListener('keydown',e=>{
    if(e.target!==bar)return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(e.key==='Home'){e.preventDefault();e.stopPropagation();reset();return;}
    if(!delta)return;
    e.preventDefault();e.stopPropagation();
    const r=position(),step=e.shiftKey?25:8;
    apply(r.x+delta[0]*step,r.y+delta[1]*step);save();
  });
  small.addEventListener('change',()=>{
    if(active){const id=active.id;active=null;card.classList.remove('race-dragging');if(bar.hasPointerCapture(id))bar.releasePointerCapture(id);}
    clearOffset();restore();
  });
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(restore);
    observer.observe(scene);observer.observe(world);observer.observe(card);
  }else window.addEventListener('resize',restore);
  window.addEventListener('tking:themechange',()=>{active=null;card.classList.remove('race-dragging');clearOffset();loadPosition();restore();});
  restore();
})();

/* Reposition the race preview independently of the main window and send bubble. */
(() => {
  const card=document.getElementById('raceDossier');
  const bar=card?.querySelector('.dossier-handle');
  const world=document.getElementById('world');
  const scene=world?.querySelector('.archive-scene');
  if(!card||!bar||!scene)return;
  const small=matchMedia('(max-width:760px)');
  const key='tking-race-dossier-layout-v1';
  const edge=8;
  let saved={},offset={x:0,y:0},active=null;
  function loadPosition(){saved={};try {
    const data=JSON.parse(window.TKingProfile.storage.getItem(key));
    if(data&&typeof data==='object'){
      for(const mode of ['desktop','mobile']){
        const v=data[mode];
        if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))saved[mode]=v;
      }
    }
  }catch(e){}}
  loadPosition();
  function mode(){return small.matches?'mobile':'desktop';}
  function bounds(){return (small.matches?world:scene).getBoundingClientRect();}
  function position(){
    const a=card.getBoundingClientRect(),b=bounds();
    return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height,W:b.width,H:b.height};
  }
  function clearOffset(){
    offset={x:0,y:0};
    card.style.removeProperty('transform');
    card.classList.remove('race-custom-position');
  }
  function apply(x,y){
    const r=position();
    if(!r.W||!r.H||!r.w||!r.h)return;
    const targetX=Math.max(edge,Math.min(Math.max(edge,r.W-r.w-edge),x));
    const targetY=Math.max(edge,Math.min(Math.max(edge,r.H-r.h-edge),y));
    // Translate from the original layout. This preserves its responsive width and
    // the card's existing flow placement on phones and smaller screens.
    offset={x:targetX-(r.x-offset.x),y:targetY-(r.y-offset.y)};
    card.style.transform='translate3d('+offset.x+'px,'+offset.y+'px,0)';
    card.classList.add('race-custom-position');
  }
  function write(){
    try{window.TKingProfile.storage.setItem(key,JSON.stringify(saved));}catch(e){}
  }
  function save(){
    const r=position();
    if(!r.W||!r.H)return;
    saved[mode()]={x:r.x/r.W,y:r.y/r.H};write();
  }
  function restore(){
    if(active)return;
    const data=saved[mode()];
    if(!data){clearOffset();return;}
    const r=position();
    if(r.W&&r.H)apply(data.x*r.W,data.y*r.H);
  }
  function reset(){
    delete saved[mode()];write();clearOffset();
  }
  bar.addEventListener('pointerdown',e=>{
    if(active||e.button!==0||e.isPrimary===false||e.target.closest('button,input,a,textarea'))return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,r:position(),moved:false};
    bar.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  bar.addEventListener('pointermove',e=>{
    if(!active||active.id!==e.pointerId)return;
    const dx=e.clientX-active.x,dy=e.clientY-active.y;
    if(!active.moved&&Math.hypot(dx,dy)<3)return;
    active.moved=true;card.classList.add('race-dragging');
    apply(active.r.x+dx,active.r.y+dy);
  });
  function finish(e){
    if(!active||active.id!==e.pointerId)return;
    const previous=active;active=null;
    card.classList.remove('race-dragging');
    if(bar.hasPointerCapture(e.pointerId))bar.releasePointerCapture(e.pointerId);
    if(previous.moved)save();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>bar.addEventListener(name,finish));
  bar.addEventListener('dblclick',e=>{
    if(e.target.closest('button,input'))return;
    e.preventDefault();reset();
  });
  bar.addEventListener('keydown',e=>{
    if(e.target!==bar)return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(e.key==='Home'){e.preventDefault();e.stopPropagation();reset();return;}
    if(!delta)return;
    e.preventDefault();e.stopPropagation();
    const r=position(),step=e.shiftKey?25:8;
    apply(r.x+delta[0]*step,r.y+delta[1]*step);save();
  });
  small.addEventListener('change',()=>{
    if(active){const id=active.id;active=null;card.classList.remove('race-dragging');if(bar.hasPointerCapture(id))bar.releasePointerCapture(id);}
    clearOffset();restore();
  });
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(restore);
    observer.observe(scene);observer.observe(world);observer.observe(card);
  }else window.addEventListener('resize',restore);
  window.addEventListener('tking:themechange',()=>{active=null;card.classList.remove('race-dragging');clearOffset();loadPosition();restore();});
  restore();
})();

(() => {
  const chapters=[...document.querySelectorAll('.collection-desk-list .game-chapter')];
  const d=document.querySelector('#collectionChat');
  if(!d||!chapters.length)return;
  const $=id=>document.getElementById(id);
  let active=0, opening=false, timer=0;
  const histories=chapters.map(()=>[]);
  function clearChatSession(){
    histories.forEach(history=>{history.length=0});
    $('ccInput').value='';
    $('ccMessages').replaceChildren();
  }
  // A separate layer inside the native dialog keeps ribbons above its top-layer backdrop.
  const chatRibbons=document.createElement('div');
  chatRibbons.className='gold-ribbons chat-gold-ribbons';
  chatRibbons.setAttribute('aria-hidden','true');
  for(let i=0;i<32;i++){
    const ribbon=document.createElement('span');
    ribbon.className='gold-ribbon';
    ribbon.style.cssText=`--x:${(i+.15+Math.random()*.7)/32*100}%;--w:${5+Math.random()*5}px;--h:${13+Math.random()*15}px;--t:${9+Math.random()*7}s;--delay:${-Math.random()*16}s;--spin:${1.2+Math.random()*2}s`;
    ribbon.append(document.createElement('i'));
    chatRibbons.append(ribbon);
  }
  d.append(chatRibbons);
  let edits={}, chatEdits={};const chapterDefaults=chapters.map(ch=>[ch.querySelector('b').textContent,ch.querySelector('small').textContent]);
  function reloadEdits(){edits={};chatEdits={};try{edits=JSON.parse(window.TKingProfile.storage.getItem('tking-collection-chat-edits')||'{}')||{}}catch(e){}
  try{chatEdits=JSON.parse(window.TKingProfile.storage.getItem(chatKey)||'{}')||{}}catch(e){}}
  const chatKey='tking-collection-chat-content-v1';reloadEdits();
  const name=i=>chapters[i].querySelector('b').textContent;
  const pic=i=>chapters[i].querySelector('img').src;
  const defaults=i=>({messages:[{text:'欢迎来到 '+name(i)+' 的收藏故事。',mine:false}],
    reply:'收到啦，谢谢你的留言 ♡',options:['你好 ♡','今天过得怎么样？']});
  const config=i=>chatEdits[i]||defaults(i);
  function render(){
    $('ccName').textContent=name(active);
    $('ccContacts').replaceChildren();
    chapters.forEach((ch,i)=>{
      const b=document.createElement('button');b.type='button';
      b.className='cc-contact'+(i===active?' active':'');
      const im=new Image();im.src=pic(i);im.alt='';
      const t=document.createElement('span');t.textContent=name(i);
      b.append(im,t);b.onclick=()=>{active=i;render()};$('ccContacts').append(b);
    });
    const m=$('ccMessages');m.replaceChildren();
    const data=config(active);
    [...data.messages,...histories[active]].forEach((x,i)=>{
      const row=document.createElement('div');row.className='cc-msg'+(x.mine?' mine':'');
      row.style.setProperty('--cc-delay',Math.min(i,6)*45+'ms');
      const t=document.createElement('span');t.textContent=x.text;
      if(!x.mine){const im=new Image();im.src=pic(active);im.alt='';row.append(im)}
      row.append(t);m.append(row);
    });
    const options=d.querySelector('.cc-options');options.replaceChildren();
    data.options.forEach((t,i)=>{
      if(!t.trim())return;
      const b=document.createElement('button');b.type='button';b.textContent=t;
      b.onclick=()=>send(t,i);options.append(b);
    });
    m.scrollTop=m.scrollHeight;
  }
  // Original rose-glass graphic transition: two diagonal sweeps, then the dialog reveals beneath.
  const sweep=document.createElement('div');
  sweep.className='cc-transition';sweep.hidden=true;sweep.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++){const layer=document.createElement('div');layer.className='cc-sweep-layer';sweep.append(layer)}
  document.body.append(sweep);
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resetTransition(){
    clearTimeout(timer);opening=false;sweep.hidden=true;sweep.classList.remove('running');d.classList.remove('cc-enter');
  }
  function reveal(animated){
    render();
    if(!d.open){
      if(animated)d.classList.add('cc-enter');
      d.showModal();
      if(animated)timer=setTimeout(resetTransition,540);else resetTransition();
    }else resetTransition();
  }
  window.openCollectionChat=i=>{
    if(!Number.isInteger(i)||!chapters[i]||opening)return;
    active=i;
    if(!d.open)clearChatSession();
    if(d.open||reduce()){reveal(false);return}
    opening=true;sweep.hidden=false;
    sweep.classList.remove('running');void sweep.offsetWidth;sweep.classList.add('running');
    timer=setTimeout(()=>{sweep.hidden=true;reveal(true)},320);
  };
  $('ccClose').onclick=()=>d.close();
  d.addEventListener('close',()=>{
    if(d.open)return;
    resetTransition();
    clearChatSession();
  });
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opening&&!d.open)resetTransition()});
  function send(t,optionIndex){
    if(!t.trim())return;
    histories[active].push({text:t,mine:true});
    const data=config(active);
    // Existing saved chats fall back to their previous automatic reply until configured.
    const reply=Number.isInteger(optionIndex)&&typeof data.optionReplies?.[optionIndex]==='string'
      ? data.optionReplies[optionIndex] : data.reply;
    if(reply.trim())histories[active].push({text:reply,mine:false});
    render();
  }
  $('ccForm').onsubmit=e=>{e.preventDefault();send($('ccInput').value);$('ccInput').value=''};
  // Each work has independent editable messages, quick replies and automatic reply.
  const contentEditor=document.createElement('dialog');
  contentEditor.className='cc-editor cc-content-editor';
  contentEditor.setAttribute('aria-label','编辑聊天内容');
  document.body.append(contentEditor);
  const editChat=document.createElement('button');
  editChat.type='button';editChat.id='ccEditChat';editChat.textContent='编辑聊天';
  $('ccClose').before(editChat);
  function openContentEditor(){
    const index=active, initial=config(index);
    contentEditor.replaceChildren();
    const title=document.createElement('h3');title.textContent='编辑聊天 · '+name(index);
    const rows=document.createElement('div');rows.className='cc-script-rows';
    const label=document.createElement('p');label.textContent='初始对话（从上到下播放，选择左右气泡）';
    function addRow(message={text:'',mine:false}){
      const row=document.createElement('div');row.className='cc-script-row';
      const side=document.createElement('select');side.setAttribute('aria-label','消息发送方');
      [['other','对方 · 左'],['mine','我 · 右']].forEach(([value,caption])=>{
        const op=document.createElement('option');op.value=value;op.textContent=caption;side.append(op)
      });side.value=message.mine?'mine':'other';
      const input=document.createElement('textarea');input.value=message.text;input.rows=2;input.placeholder='聊天文字';input.setAttribute('aria-label','聊天文字');
      const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','删除这条消息');del.onclick=()=>row.remove();
      row.append(side,input,del);rows.append(row);
    }
    initial.messages.forEach(addRow);
    const add=document.createElement('button');add.type='button';add.textContent='＋ 添加消息';add.onclick=()=>addRow();
    function field(caption,value,placeholder){
      const l=document.createElement('label');l.textContent=caption;
      const input=document.createElement('textarea');input.rows=2;input.value=value;input.placeholder=placeholder;l.append(input);return [l,input];
    }
    const [replyLabel,reply]=field('手动输入消息的默认回复（留空则不回复）',initial.reply,'输入回复文字');
    const optionGroup=document.createElement('div');
    optionGroup.className='cc-option-editor';
    const optionHeading=document.createElement('p');optionHeading.textContent='快捷问答 · 每个选项独立回复';
    const optionRows=document.createElement('div');
    function addOption(question='',answer=''){
      const row=document.createElement('div');row.className='cc-option-pair';
      const top=document.createElement('div');top.className='cc-option-pair-head';
      const count=document.createElement('strong');count.textContent='选项 '+(optionRows.children.length+1);
      const remove=document.createElement('button');remove.type='button';remove.textContent='删除';remove.onclick=()=>{
        row.remove();
        [...optionRows.children].forEach((r,i)=>r.querySelector('strong').textContent='选项 '+(i+1));
      };
      top.append(count,remove);
      const [questionLabel,q]=field('选项文字',question,'输入问题或选项文字');
      q.rows=1;q.className='cc-option-question';
      const [answerLabel,a]=field('点击此选项后的回答',answer,'输入该选项专属回答，留空则不回复');
      a.className='cc-option-answer';a.rows=2;
      row.append(top,questionLabel,answerLabel);optionRows.append(row);
    }
    for(let i=0;i<Math.max(2,initial.options.length);i++){
      addOption(initial.options[i]||'',initial.optionReplies?.[i]??(initial.options[i]?initial.reply:''));
    }
    const addOptionButton=document.createElement('button');addOptionButton.type='button';addOptionButton.textContent='＋ 添加选项';addOptionButton.onclick=()=>addOption();
    optionGroup.append(optionHeading,optionRows,addOptionButton);
    const actions=document.createElement('div');actions.className='cc-editor-actions';
    const cancel=document.createElement('button');cancel.textContent='取消';cancel.onclick=()=>contentEditor.close();
    const save=document.createElement('button');save.textContent='保存聊天';save.className='cc-save-chat';
    save.onclick=()=>{
      const messages=[...rows.children].map(row=>({
        mine:row.querySelector('select').value==='mine',
        text:row.querySelector('textarea').value.trim()
      })).filter(x=>x.text);
      const pairs=[...optionRows.children].map(row=>({
        question:row.querySelector('.cc-option-question').value.trim(),
        answer:row.querySelector('.cc-option-answer').value.trim()
      })).filter(pair=>pair.question);
      const next={...chatEdits,[index]:{messages,reply:reply.value.trim(),
        options:pairs.map(pair=>pair.question),optionReplies:pairs.map(pair=>pair.answer)}};
      try{window.TKingProfile.storage.setItem(chatKey,JSON.stringify(next))}
      catch(e){alert('聊天保存失败，请检查浏览器储存空间。');return}
      chatEdits=next;histories[index]=[];render();contentEditor.close();
    };
    actions.append(cancel,save);
    contentEditor.append(title,label,rows,add,replyLabel,optionGroup,actions);
    contentEditor.showModal();
  }
  editChat.onclick=openContentEditor;
const editor=document.createElement('dialog');editor.className='cc-editor';document.body.append(editor);const btn=document.createElement('button');btn.className='cc-edit';btn.textContent='✎ 编辑作品';document.querySelector('.collection-desk-stage').append(btn);function apply(i){const e=edits[i];chapters[i].querySelector('b').textContent=e?.name??chapterDefaults[i][0];chapters[i].querySelector('small').textContent=e?.sub??chapterDefaults[i][1];}chapters.forEach((ch,i)=>apply(i));window.addEventListener('tking:themechange',()=>{resetTransition();clearChatSession();reloadEdits();chapters.forEach((ch,i)=>apply(i));});btn.onclick=()=>{editor.replaceChildren();const title=document.createElement('h3');title.textContent='编辑作品名称、说明和图片';editor.append(title);chapters.forEach((ch,i)=>{const label=document.createElement('label');label.textContent='作品 '+(i+1);const a=document.createElement('input'),b=document.createElement('input'),f=document.createElement('input');a.value=name(i);b.value=ch.querySelector('small').textContent;f.type='file';f.accept='image/*';const save=()=>{edits[i]={name:a.value,sub:b.value};apply(i);try{window.TKingProfile.storage.setItem('tking-collection-chat-edits',JSON.stringify(edits))}catch(e){alert('文字保存失败')}};a.oninput=b.oninput=save;f.onchange=()=>window.TKingProfile.track((async()=>{if(!f.files[0])return;try{const blob=await compressImage(f.files[0]);await imageDbRequest('readwrite','put','collection-chat-'+i,blob);await updateOneVisual('collection-chat-'+i,blob)}catch(e){alert('图片保存失败')}})());label.append(a,b,f);editor.append(label)});const close=document.createElement('button');close.textContent='完成';close.onclick=()=>editor.close();editor.append(close);editor.showModal()};})();
