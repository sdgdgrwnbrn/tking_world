/* Muted looping media; the original window drag/resize and saved theme
   profiles are untouched. Pause invisible playback to avoid wasting GPU. */
(() => {
  'use strict';
  const video = document.getElementById('worldLoopVideo');
  const startButton = document.getElementById('worldLoopStart');
  if (!video || !startButton) return;

  const source = document.getElementById('worldLoopSource');
  if (!source?.getAttribute('src')?.trim()) {
    video.autoplay = false;
    video.controls = false;
    startButton.hidden = true;
    return;
  }
  video.preload = 'auto';
  video.autoplay = true;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  let visible = !('IntersectionObserver' in window);
  let attempt = 0;

  function sync() {
    const request = ++attempt;
    startButton.hidden = true;
    if (!visible || document.hidden) {
      video.pause();
      return;
    }
    // Most browsers allow muted autoplay. If a browser blocks it, expose the
    // minimal manual start button rather than leaving an unresponsive poster.
    try {
      Promise.resolve(video.play()).catch(() => {
        if (request === attempt && visible && !document.hidden)
          startButton.hidden = false;
      });
    } catch (_) {
      if (request === attempt && visible && !document.hidden)
        startButton.hidden = false;
    }
  }
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(entries => {
      const entry = entries.find(item => item.target === video);
      if (!entry) return;
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin: '30px', threshold: 0.01});
    watcher.observe(video);
  } else {
    sync();
  }
  document.addEventListener('visibilitychange',sync);
  startButton.addEventListener('click', () => {
    if(video.error) video.load();
    visible = true;
    sync();
  });
  video.addEventListener('playing',() => { startButton.hidden = true; });
  video.addEventListener('error',() => {
    if(visible && !document.hidden) startButton.hidden=false;
  });
})();
