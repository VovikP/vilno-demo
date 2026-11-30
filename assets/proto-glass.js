// Вільно — liquid glass for the control layer: a lens that flows between tabs, light under the finger,
// and real edge refraction where the engine can do it (Chromium). Elsewhere it is plain frosted glass.
V.glass = (() => {
  const nav = document.querySelector('nav.tabs'), lens = nav.querySelector('.lens');
  const calm = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more)');
  const bends = !!(navigator.userAgentData && navigator.userAgentData.brands.some((b) => b.brand === 'Chromium')) && (navigator.deviceMemory || 4) >= 4;
  const NS = 'http://www.w3.org/2000/svg';
  let first = true;

  function place() {
    const b = nav.querySelector('[aria-current="page"]'); if (!b || !b.offsetWidth) return;
    if (first) lens.style.transition = 'none';
    lens.style.cssText += `;width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`;
    if (first) { lens.getBoundingClientRect(); lens.style.transition = ''; first = false; }
  }

  // displacement map: neutral in the middle, bending towards the centre along a rounded edge
  function map(w, h, r, edge) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), dist = r - out - Math.min(Math.max(qx, qy), 0);
      const k = Math.pow(Math.max(0, 1 - dist / edge), 2);
      let nx = 0, ny = 0;
      if (out > 0) { nx = Math.max(qx, 0) / out * Math.sign(px); ny = Math.max(qy, 0) / out * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const o = (j * w + i) * 4; d[o] = 128 - nx * k * 127; d[o + 1] = 128 - ny * k * 127; d[o + 2] = 128; d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c.toDataURL();
  }
  function bend(el, id) {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    let svg = document.getElementById('lg-defs');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.id = 'lg-defs'; svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute'; document.body.append(svg); }
    const old = document.getElementById(id); if (old) old.remove();
    const f = document.createElementNS(NS, 'filter');
    for (const [k, v] of Object.entries({ id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    f.innerHTML = `<feImage href="${map(w, h, r, 20)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feDisplacementMap in="b" in2="m" scale="54" xChannelSelector="R" yChannelSelector="G"/>`;
    svg.append(f);
    el.style.backdropFilter = `url(#${id}) saturate(1.7)`;
  }
  function refract() {
    const on = bends && !calm.matches;
    [[nav, 'lg-nav'], [document.querySelector('.add-tab'), 'lg-mic']].forEach(([el, id]) => { if (on) bend(el, id); else el.style.backdropFilter = ''; });
  }

  let t = 0;
  addEventListener('resize', () => { first = true; place(); clearTimeout(t); t = setTimeout(refract, 120); });
  if (calm.addEventListener) calm.addEventListener('change', refract);
  // light gathers under the finger
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('nav.tabs, .add-tab, .round, .back, .btn.primary, .btn.bone, .rec'); if (!b) return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--gx', e.clientX - r.left + 'px'); b.style.setProperty('--gy', e.clientY - r.top + 'px');
  }, { passive: true });
  refract();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { first = true; place(); });
  return { place };
})();
