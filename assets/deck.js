// Arrow keys, click zones, swipe and #N deep links for the deck
(() => {
  const stage = document.querySelector('.stage');
  const slides = [...document.querySelectorAll('.slide')];
  const bar = document.querySelector('.ui i');
  const count = document.querySelector('#count');
  const feed = matchMedia('(max-width: 820px) and (orientation: portrait)');
  let i = 0;

  function fit() {
    if (feed.matches) { stage.style.transform = ''; return; }
    const k = Math.min(document.documentElement.clientWidth / 1600, innerHeight / 900);
    stage.style.transform = `translate(${-800 * k}px, ${-450 * k}px) scale(${k})`;
  }
  function go(n) {
    i = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    bar.style.width = ((i + 1) / slides.length) * 100 + '%';
    count.textContent = `${i + 1} / ${slides.length}`;
    if (!feed.matches) history.replaceState(null, '', '#' + (i + 1));
  }
  const onKey = (e) => {
    if (feed.matches) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(i + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(i - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(slides.length - 1);
    if (e.key === 'f') document.documentElement.requestFullscreen?.()?.catch(() => {});
  };
  addEventListener('keydown', onKey);
  // keep arrow keys working after a click inside the embedded prototype
  document.querySelectorAll('iframe').forEach((f) => {
    const hook = () => { try { f.contentWindow.addEventListener('keydown', (e) => { if (e.key !== ' ') onKey(e); }); } catch { /* cross-origin */ } };
    f.addEventListener('load', hook);
    if (f.contentDocument?.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank') hook();
  });
  document.querySelector('#prev').addEventListener('click', () => go(i - 1));
  document.querySelector('#next').addEventListener('click', () => go(i + 1));
  let x0 = null;
  addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => {
    if (x0 === null || feed.matches) return;
    const d = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1));
  });
  addEventListener('resize', fit);
  feed.addEventListener('change', () => { fit(); if (!feed.matches) { scrollTo(0, 0); go(i); } });
  addEventListener('hashchange', () => go((+location.hash.slice(1) || 1) - 1));
  fit();
  go((+location.hash.slice(1) || 1) - 1);
  if (feed.matches && i) slides[i].scrollIntoView();
})();
