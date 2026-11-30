// Language switch. Pages are written in Ukrainian; text nodes are translated as they appear, so what a
// visitor typed stays untouched and the app's own state never changes language.
VL.core = (() => {
  const KEY = 'vilno-lang', LANGS = ['uk', 'en', 'de'], IX = { en: 1, de: 2 }, CYR = /[А-Яа-яІіЇїЄєҐґ]/;
  const dict = new Map(VL.rows.map((r) => [r[0], r])), src = new WeakMap(), ATTR = ['placeholder', 'aria-label', 'title'];
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* storage closed */ }
  const asked = new URLSearchParams(location.search).get('lang');
  let lang = LANGS.includes(asked) ? asked : LANGS.includes(saved) ? saved : 'uk';

  if (LANGS.includes(asked)) try { localStorage.setItem(KEY, asked); } catch (e) { /* this page only */ }
  try { if (!asked && parent !== window) lang = parent.VL.core.lang; } catch (e) { /* embedded elsewhere */ }

  function t(s, deep = 0) {
    if (lang === 'uk' || !CYR.test(s) || deep > 5) return s;
    const row = dict.get(s); if (row) return row[IX[lang]];
    const rec = (x) => t(x, deep + 1);
    for (const p of VL.pats) { const m = s.match(p[0]); if (m) { const out = p[IX[lang]](rec, ...m.slice(1)); if (out) return out; } }
    // joined parts: cut at the longest known piece, first by sentence, then by comma
    for (const glue of ['. ', ', ']) {
      const a = s.split(glue); if (a.length < 2) continue;
      for (let i = a.length - 1; i > 0; i--) {
        const h = a.slice(0, i).join(glue), r = a.slice(i).join(glue), dot = glue === '. ' ? '.' : '';
        let x = rec(h + dot); if (CYR.test(x) && dot) x = rec(h) + dot; if (CYR.test(x)) continue;
        const y = rec(r); if (!CYR.test(y)) return x + (dot ? ' ' : ', ') + y;
      }
    }
    return s;
  }
  const tr = (raw) => { const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[1] + t(m[2].replace(/\s+/g, ' ')) + m[3]; };
  const FREE = { uk: 'Вільно', en: 'Free', de: 'Frei' };

  function text(n) {
    const p = n.parentElement; if (!p || /SCRIPT|STYLE|TEXTAREA/.test(p.tagName)) return;
    const k = src.get(n); if (!k || n.data !== k.out) src.set(n, { raw: n.data, out: n.data });
    const c = src.get(n), out = p.dataset.i === 'free' ? FREE[lang] : lang === 'uk' ? c.raw : tr(c.raw);
    if (n.data !== out) n.data = out; c.out = out;
  }
  function attrs(el) {
    let k = src.get(el); if (!k) src.set(el, k = {});
    for (const a of ATTR) { const v = el.getAttribute(a); if (v === null) continue; if (!k[a] || k[a].out !== v) k[a] = { raw: v, out: v }; const out = lang === 'uk' ? k[a].raw : t(k[a].raw); if (v !== out) { k[a].out = out; el.setAttribute(a, out); } }
  }
  function field(el) { if (lang === 'uk' || el.id === 'captext' || !CYR.test(el.value)) return; el.value = el.value.split('\n').map((x) => t(x)).join('\n'); if (el.tagName === 'TEXTAREA' && el.scrollHeight > el.clientHeight + 2) el.style.height = el.scrollHeight + 4 + 'px'; }
  function walk(n) {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1) return;
    attrs(n); if (/^(TEXTAREA|INPUT)$/.test(n.tagName)) return field(n);
    n.childNodes.forEach(walk);
  }
  const title = { raw: document.title };
  function apply() { document.documentElement.lang = lang; document.title = t(title.raw); document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang)); }
  function set(l, quiet) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l; if (!quiet) try { localStorage.setItem(KEY, l); } catch (e) { /* this page only */ }
    walk(document.body); apply();
    document.querySelectorAll('iframe').forEach((f) => { try { f.contentWindow.VL.core.set(l, true); } catch (e) { /* not ours */ } });
    document.dispatchEvent(new Event('langchange'));
  }
  // drawn flags: Windows has no flag emoji
  const flag = (l, s = 26) => `<svg class="flag" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="fl-${l}"><circle cx="16" cy="16" r="16"/></clipPath></defs><g clip-path="url(#fl-${l})">${{ uk: '<path fill="#2F6FC4" d="M0 0h32v16H0z"/><path fill="#F7D548" d="M0 16h32v16H0z"/>', de: '<path fill="#1C1C1C" d="M0 0h32v10.700H0z"/><path fill="#CF2B2B" d="M0 10.700h32v10.700H0z"/><path fill="#F3C53A" d="M0 21.400h32V32H0z"/>', en: '<path fill="#23407E" d="M0 0h32v32H0z"/><path stroke="#fff" stroke-width="6" d="M0 0l32 32M32 0 0 32"/><path stroke="#CC2E3C" stroke-width="2.400" d="M0 0l32 32M32 0 0 32"/><path stroke="#fff" stroke-width="10" d="M16 0v32M0 16h32"/><path stroke="#CC2E3C" stroke-width="5.600" d="M16 0v32M0 16h32"/>' }[l]}</g></svg>`;
  const NAME = { uk: 'Українська', en: 'English', de: 'Deutsch' };
  const buttons = () => LANGS.map((l) => `<button type="button" class="fl" data-lang="${l}" lang="${l}" aria-pressed="${l === lang}" data-name="${NAME[l]}">${flag(l)}<span class="vh">${NAME[l]}</span></button>`).join('');
  document.querySelectorAll('.langs').forEach((el) => { el.innerHTML = buttons(); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-lang]'); if (b) set(b.dataset.lang); });
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) set(e.newValue, true); });
  new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attrs(m.target); })).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  walk(document.body); apply();
  return { t: (s) => t(s), set, get lang() { return lang; }, flag, NAME, LANGS, voice: () => ({ uk: 'uk-UA', en: 'en-GB', de: 'de-DE' }[lang]) };
})();
