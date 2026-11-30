// Вільно — prototype behaviour. Nothing is sent; people and agents are simulated.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const now = () => new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  const at = new URLSearchParams(location.search).get('s'), framed = window.self !== window.top, KEY = 'vilno-7';
  const S = { tab: 'brief', sub: null, thread: null, filter: 'all', theme: 'dark', total: V.queue.length, stats: { auto: 0, drop: 0 }, queue: V.queue, handed: V.handed, day: V.day, later: [] };
  const KEEP = ['theme', 'total', 'stats', 'queue', 'handed', 'day', 'later'];
  const W = V.views(S), esc = V.esc, HOLD = 5000;
  let shown = null, toastTimer, undoFn, sheetCard = null, leaving = false, saving = !framed && !at;

  // ---- memory: only this browser, only when opened on its own
  function save() { if (saving) try { localStorage.setItem(KEY, JSON.stringify({ s: Object.fromEntries(KEEP.map((k) => [k, S[k]])), agents: V.agents, apps: V.apps, recipes: V.recipes })); } catch (e) { /* storage closed: the session still works */ } }
  function load() {
    if (!saving) return;
    try {
      const o = JSON.parse(localStorage.getItem(KEY)); if (!o || !Array.isArray(o.s.queue) || !Array.isArray(o.s.handed)) return;
      KEEP.forEach((k) => { if (o.s[k] !== undefined) S[k] = o.s[k]; });
      for (const k of ['agents', 'apps', 'recipes']) V[k].splice(0, V[k].length, ...o[k]);
      S.handed.forEach((h) => { if (h.status === 'hold') { h.status = 'sent'; h.log.push([now(), 'Надіслано']); } if (h.status === 'work') draftReady(h); });
    } catch (e) { /* unreadable: start from the example */ }
  }
  const theme = () => { const r = document.documentElement; if (S.theme === 'auto') r.removeAttribute('data-theme'); else r.dataset.theme = S.theme; };

  function render(top) {
    const el = $('#screen'), keep = el.scrollTop;
    el.innerHTML = (S.sub ? W[S.sub] : W[S.tab])();
    S.total = Math.max(S.total, S.queue.length); if (!S.queue.length) S.total = 0;
    el.style.setProperty('--k', S.total ? (1 - S.queue.length / S.total).toFixed(3) : 1);
    const c0 = S.queue[0], sc = $('[data-card]', el); if (sc && c0 && c0.id !== shown && S.tab === 'brief' && !S.sub) sc.classList.add('enter'); shown = S.tab === 'brief' && !S.sub && c0 ? c0.id : null;
    $('.app').dataset.tone = S.sub || S.thread ? (S.thread ? 'shpytsi' : 'forest') : S.tab === 'day' ? 'ridge' : S.tab === 'handed' ? 'slopes' : S.queue[0] ? V.pic(S.queue[0]) : 'dawn';
    if (S.queue[1]) new Image().src = `assets/mt/${V.pic(S.queue[1])}.jpg`;
    el.className = `screen ${S.sub || (S.thread ? 'thread' : S.tab)}${S.tab === 'brief' && !S.sub && !S.queue.length ? ' isfree' : ''}`;
    el.scrollTop = top ? 0 : keep;
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
    V.glass.place();
    const put = (id, n) => { $(id).textContent = n; $(id).hidden = !n; };
    put('#badge', S.queue.length); put('#badge2', S.handed.filter((h) => h.status === 'ask' || h.status === 'silent').length);
    save();
  }
  // Re-render from a timer only when it would not eat text being typed.
  const soft = () => { if (/TEXTAREA|INPUT/.test((document.activeElement || {}).tagName)) save(); else render(); };
  function go(tab) { S.tab = tab; S.sub = null; S.thread = null; closeSheet(); render(true); }

  function toast(text, undo) {
    const el = $('#toast'); $('span', el).textContent = text; undoFn = undo || null;
    $('button', el).hidden = !undo; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.classList.remove('show'); undoFn = null; }, undo ? HOLD : 3000);
  }
  let lastFocus = null;
  function sheet(html) { const s = $('#sheet'); if (!s.classList.contains('show')) lastFocus = document.activeElement; s.innerHTML = '<span class="handle"></span>' + html; s.scrollTop = 0; s.classList.add('show'); s.inert = false; $('#screen').inert = true; $('#scrim').classList.add('show'); }
  function closeSheet() { const s = $('#sheet'); s.classList.remove('show'); s.inert = true; $('#screen').inert = false; $('#scrim').classList.remove('show'); if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); lastFocus = null; }
  const opt = (attr, b, small) => `<button class="opt" ${attr}><b>${b}</b>${small ? `<small>${small}</small>` : ''}</button>`;
  const head = (t, sub) => `<div class="sh"><div class="grow"><h2>${esc(t)}</h2>${sub ? `<small>${esc(sub)}</small>` : ''}</div><button class="orb" data-act="close" aria-label="Закрити">${V.ico('close')}</button></div>`;
  const opts = (t, list) => `<section class="group"><h2>${t}</h2>${list}</section>`;

  // take the card out of the queue with an exit animation; hands over a way to put it back
  function leave(card, after) {
    closeSheet();
    if (leaving || !S.queue.includes(card)) return;
    leaving = true;
    const el = $(`[data-card="${card.id}"]`), i = S.queue.indexOf(card);
    const done = () => { leaving = false; drop(S.queue, card); after(() => { S.queue.splice(Math.min(i, S.queue.length), 0, card); }); render(true); };
    if (el && S.tab === 'brief' && !S.sub) { el.classList.remove('enter'); el.classList.add('exit'); setTimeout(done, 190); } else done();
  }
  const drop = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };
  const say = (h, st, text) => { h.status = st; h.log.push([now(), text]); };
  const step = (h, st, text, ms) => setTimeout(() => { if (!S.handed.includes(h) || h.manual) return; say(h, st, text); soft(); }, ms);

  // the message really "goes" only after the five seconds in which it can be taken back
  function give(card, who, sop) {
    const p = V.people[who];
    leave(card, (back) => {
      const h = { id: card.id, who, task: card.task, sop, card, status: 'hold', log: [[now(), 'Піде за 5 секунд, ще можна скасувати']] };
      S.handed.unshift(h);
      toast(p.on ? `Передано ${p.dat}` : `${who} отримає о 16:00, на початку зміни`, () => { drop(S.handed, h); back(); render(true); });
      if (!p.on) return step(h, 'queued', 'Чекає зміни, піде о 16:00', HOLD);
      step(h, 'sent', `Надіслано в ${p.via}`, HOLD); step(h, 'read', 'Прочитано', HOLD + 1500); step(h, 'taken', 'Взято', HOLD + 3000);
      if (card.id === 'lease') step(h, 'ask', 'Питання: «Індексація 3% на рік чи прив’язка до інфляції?»', HOLD + 4500);
      else step(h, 'done', 'Готово: ' + sop.done, HOLD + 12000);
    });
  }
  // an agent's draft comes back as one more decision in the same queue
  function draftReady(h) {
    say(h, 'review', 'Чернетка готова, чекає вас');
    const own = h.card && h.card.id === 'compare', name = V.agentName(h.who);
    S.queue.push({ id: 'ag' + h.id, hid: h.id, tag: `${name}, агент`, due: 'щойно', title: h.task, kind: 'approve', src: 'агент', task: h.task, suggest: 'Перевірте й погодьте. Агент нічого не надсилає сам.', no: ['Відповім особисто', 'Не той тон', 'Неправильні дані'],
      proof: own ? { title: 'За три роки', rows: [['А, купівля', '7.900,00 €'], ['Б, купівля', '6.400,00 €'], ['В, оренда із сервісом', '7.560,00 €']] } : null,
      draft: own ? 'Найдешевше за три роки: Б. Найшвидший сервіс: А, 24 години. Оренда В включає сервіс.' : `Чернетка до справи «${h.task}». Текст умовний: справжній агент не підключений.` });
  }
  function toAgent(card, id) {
    leave(card, (back) => {
      const name = V.agentName(id), h = { id: card.id, who: id, agent: true, task: card.task, card, status: 'work', log: [[now(), 'Агент готує чернетку']] };
      S.handed.unshift(h);
      toast(`${name} готує чернетку`, () => { drop(S.handed, h); drop(S.queue, S.queue.find((a) => a.hid === h.id)); back(); render(true); });
      setTimeout(() => { if (!S.handed.includes(h) || h.status !== 'work') return; draftReady(h); soft(); toast(`${name}: чернетка чекає вашого «так»`); }, HOLD + 600);
    });
  }
  // first free gap today, never inside a break or a calendar event
  function slot(len) {
    const busy = S.day.filter((d) => !d.done);
    for (let t = 825; t <= 1260; t += 15) if (!busy.some((d) => t < d.t + d.d && d.t < t + len)) return t;
    return null;
  }
  function self(card) {
    const t = slot(45);
    if (t === null) { closeSheet(); return toast('Сьогодні вільного вікна немає, лишив у черзі'); }
    leave(card, (back) => { const d = { t, d: 45, x: card.task, own: true, priv: card.priv, card }; S.day.push(d); toast(`У вашому дні о ${V.hm(t)}`, () => { drop(S.day, d); back(); render(true); }); });
  }
  const auto = (card) => leave(card, (back) => { const r = { id: 'r' + card.id, name: card.task, text: 'новий рецепт, спершу на погодження', on: true }; V.recipes.unshift(r); S.stats.auto++; toast('Стало рецептом', () => { drop(V.recipes, r); S.stats.auto--; back(); render(true); }); });
  const later = (card) => leave(card, (back) => { S.later.push(card); toast('Повернеться завтра зранку', () => { drop(S.later, card); back(); render(true); }); });
  const remove = (card, why) => leave(card, (back) => { S.stats.drop++; toast(`Прибрано: ${why}`, () => { S.stats.drop--; back(); render(true); }); });
  function approve(card, reason) {
    leave(card, (back) => {
      const h = S.handed.find((x) => x.id === card.hid), was = h && h.status;
      if (h) say(h, reason ? 'no' : 'done', reason ? 'Відхилено: ' + reason : 'Ви погодили чернетку');
      toast(reason ? `Відхилено: ${reason.toLowerCase()}` : `Погоджено${card.amount ? ', ' + card.amount : ''}`, () => { if (h) { h.status = was; h.log.pop(); } back(); render(true); });
    });
  }

  // ---- sheets
  function sopSheet(card, who) {
    sheetCard = card; const p = V.people[who], s = card.sop || V.sop('Доручення від керівника.', [card.title + '.'], 'щось незрозуміло', 'коротке підтвердження в чаті');
    sheet(`${head(`Інструкція для ${{ 'Марко': 'Марка', 'Олена': 'Олени' }[who] || 'Ірини'}`, card.task)}
      <label class="fld">Навіщо<textarea id="s-why" rows="2">${esc(s.why)}</textarea></label>
      <label class="fld">Кроки, кожен з нового рядка<textarea id="s-steps" rows="${Math.max(2, s.steps.length + 1)}">${esc(s.steps.join('\n'))}</textarea></label>
      <label class="fld">Писати мені, якщо<textarea id="s-ask" rows="2">${esc(s.ask)}</textarea></label>
      <label class="fld">Готово, коли<input id="s-done" value="${esc(s.done)}"></label>
      <div class="foot">${V.go(p.on ? `Надіслати в ${p.via}` : 'Надіслати о 16:00', `data-send="${esc(who)}"`, 'send')}<p>${p.on ? `${who}: ${p.shift}` : `${who}: ${p.shift}. До зміни не турбую`}</p></div>`);
  }
  function otherSheet(card) {
    sheetCard = card;
    if (card.kind === 'approve') return sheet(head('Інакше', card.title) + (card.many ? opts('Розглянути', opt('data-opt="split"', 'По одному', 'чотири окремі рішення')) : opts('Відхилити з причиною', (card.no || ['Не зараз', 'Завелика сума', 'Обговорімо голосом']).map((x) => opt(`data-reason="${esc(x)}"`, esc(x))).join(''))));
    const people = card.kind === 'people';
    sheet(head('Інакше', card.title) + opts('Залишити собі', opt('data-opt="self"', 'У мій день', 'перше вільне вікно, не в перерву'))
      + (people ? '<p class="note">Рішення про людину не передаю ні людям, ні агентам.</p>' : opts('Віддати людині', Object.entries(V.people).map(([n, p]) => opt(`data-who="${n}"`, n, `${p.role}, ${p.shift}`)).join(''))
      + opts('Автоматизувати', V.agents.filter((a) => a.on).map((a) => opt(`data-agent="${esc(a.id)}"`, esc(a.name), 'зробить чернетку, ви погодите')).join('') + opt('data-opt="auto"', 'Рецепт', 'якщо справа повторюється')))
      + opts('Прибрати', ['Уже неактуально', 'Не варте часу', 'Дублює іншу справу'].map((x) => opt(`data-why="${x}"`, x)).join('')));
  }
  function whySheet(c) { const [t, a] = V.advice(c), proof = c.proof ? `<dl class="why">${c.proof.rows.map(([k, v, w]) => `<div class="${w || ''}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''; sheet(head(c.proof ? c.proof.title : c.title, c.doc ? `${c.doc.name}, ${c.doc.meta}` : c.title) + proof + `<p class="note">${esc(c.suggest)}</p>` + (c.doc ? `<div class="paper">${c.doc.parts.map(([n, t, x, hl]) => `<section class="${hl ? 'hl' : ''}"><h3>${n}. ${esc(t)}</h3><p>${esc(x)}</p></section>`).join('')}</div>` : '') + `<div class="foot">${V.go(esc(t), `data-act="${a}"`)}</div>`); }
  function helpSheet() {
    const li = (n, b, t) => `<li><b>${b}</b>${t}</li>`;
    sheet(head('Скажіть. Вирішіть. Відпустіть.') + `<ol class="steps">${li(1, 'Скажіть', 'Натисніть мікрофон і говоріть усе, що на голові.')}${li(2, 'Вирішіть', 'Одна думка на екрані. «Чому так» показує підставу.')}${li(3, 'Відпустіть', 'У «Передано» видно, де справа. Можна глянути очима людини.')}</ol><p class="note">Приклад ресторатора. Люди й агенти імітовані, нічого не надсилається.</p>${V.go('Почати', 'data-act="close"')}`);
  }

  // ---- capture: the visitor's own words, spoken or typed
  const cap = $('#capture'), ta = $('#captext'), rec = $('[data-act=rec]'), hint = $('#caphint');
  const IDLE = V.voice.ok ? 'Натисніть і говоріть. Між справами робіть паузу.' : 'Пишіть усе підряд або диктуйте мікрофоном на клавіатурі.';
  const preview = () => { const c = V.parse(ta.value); $('.pills', cap).innerHTML = c.map((x) => `<span class="pill">${esc(x.title.length > 36 ? x.title.slice(0, 35).trim() + "…" : x.title)}</span>`).join(''); const b = $('[data-act=stop]', cap); b.disabled = !c.length; $('span', b).textContent = c.length ? `Розібрати ${c.length} ${W.plural(c.length, 'справу', 'справи', 'справ')}` : 'Розібрати'; };
  const recState = (on, msg) => { cap.classList.toggle('live', on); rec.innerHTML = V.ico(on ? 'stop' : 'mic', 40); rec.setAttribute('aria-label', on ? 'Зупинити запис' : 'Говорити'); if (msg) hint.textContent = msg; };
  ta.addEventListener('input', preview);
  function openCapture() { closeSheet(); cap.inert = false; cap.classList.add('show'); rec.hidden = !V.voice.ok; recState(false, IDLE); preview(); }
  function closeCapture() { V.voice.stop(); cap.classList.remove('show'); cap.inert = true; ta.blur(); }
  function record() {
    if (V.voice.live) return V.voice.stop();
    const before = ta.value.trim() ? ta.value.trim().replace(/[^.!?]$/, '$&.') + ' ' : '';
    recState(true, 'Слухаю вас'); let failed = false;
    V.voice.start({ text: (t) => { if (cap.inert) return; ta.value = (before + t).slice(0, 600); ta.scrollTop = ta.scrollHeight; preview(); }, fail: (m) => { failed = true; recState(false, m); }, end: () => recState(false, failed ? null : ta.value ? 'Перевірте й натисніть «Розібрати».' : IDLE) });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.lang) { closeSheet(); return; }
    const d = t.dataset, card = S.queue[0], th = S.handed.find((h) => h.id === S.thread);
    if (d.tab) return go(d.tab);
    if (d.open) { S.thread = d.open; return render(true); }
    if (d.filter) { S.filter = d.filter; return render(); }
    if (d.themeSet) { S.theme = d.themeSet; theme(); return render(); }
    if (d.bell !== undefined) { const x = S.day[d.bell]; x.bell = !x.bell; render(); return toast(x.bell ? `Нагадаю о ${V.hm(x.t - 15)}` : 'Нагадування вимкнено'); }
    if (d.done !== undefined) { const x = S.day[d.done]; x.done = !x.done; return render(); }
    if (d.sw) { const [k, id] = d.sw.split(':'), x = V[k].find((a) => a.id === id); x.on = !x.on; return render(); }
    if (d.eve) {
      const [k, i] = d.eve.split(':'), x = S.day[+i]; S.day.splice(+i, 1);
      if (k === 'drop') S.stats.drop++;
      if (k === 'give') { S.queue.unshift(x.card || { id: 'd' + Date.now(), tag: 'З вашого дня', title: x.x, kind: 'person', who: 'Олена', task: x.x, suggest: 'Олена на зміні й веде операційні справи.' }); go('brief'); return toast('Повернув у рішення'); }
      render(); return toast(k === 'drop' ? 'Прибрано' : 'Перенесено на завтра', () => { S.day.push(x); if (k === 'drop') S.stats.drop--; render(); });
    }
    if (d.peer) { th.manual = true; if (d.peer === 'ask') th.asking = true; else { th.asking = false; say(th, d.peer, d.peer === 'done' ? 'Готово: ' + th.sop.done : 'Взято'); } return render(); }
    if (d.who) return sopSheet(sheetCard, d.who);
    if (d.agent) return toAgent(sheetCard, d.agent);
    if (d.send) { const v = (id) => $('#s-' + id).value.trim().replace(/[ \t]+/g, ' '); return give(sheetCard, d.send, V.sop(v('why'), v('steps').split('\n').map((x) => x.trim()).filter(Boolean), v('ask'), v('done') || 'підтвердження в чаті')); }
    if (d.why) return remove(sheetCard, d.why.toLowerCase());
    if (d.reason) return approve(sheetCard, d.reason);
    if (d.opt === 'split') { const c = sheetCard; closeSheet(); drop(S.queue, c); S.queue.unshift(...c.proof.rows.map(([k, v], i) => ({ id: 'b' + i, tag: k.split(', ')[1], title: k.split(', ')[0], amount: v, kind: 'approve', src: 'людина', task: k, suggest: 'У межах, які ви встановили.' }))); return render(true); }
    if (d.opt) return ({ self, auto })[d.opt](sheetCard);
    if (d.front) { const c = S.queue.find((x) => x.id === d.front); if (!c || leaving) return; drop(S.queue, c); S.queue.unshift(c); return render(true); }
    switch (d.act) {
      case 'give': sopSheet(card, card.who); break;
      case 'agent': { const a = V.agents.find((x) => x.id === card.who && x.on) || V.agents.find((x) => x.on); if (a) toAgent(card, a.id); else toast('Увімкніть агента в налаштуваннях'); break; }
      case 'auto': auto(card); break;
      case 'self': self(card); break;
      case 'wed': leave(card, (back) => toast('Середа, 2 грудня, 15:00', () => { back(); render(true); })); break;
      case 'ok': approve(card); break;
      case 'later': later(card); break;
      case 'wake': S.queue.push(...S.later.splice(0)); render(true); break;
      case 'other': otherSheet(card); break;
      case 'why': whySheet(card); break;
      case 'help': helpSheet(); break;
      case 'lang': sheet(head('Мова') + `<div>${VL.core.LANGS.map((l) => `<button class="opt flagopt" data-lang="${l}" lang="${l}" aria-pressed="${VL.core.lang === l}">${VL.core.flag(l, 34)}<b>${VL.core.NAME[l]}</b></button>`).join('')}</div>`); break;
      case 'close': closeSheet(); break;
      case 'capture': openCapture(); break;
      case 'rec': record(); break;
      case 'example': ta.value = VL.example[VL.core.lang] || 'Замовити подарунки команді до п’ятниці, бюджет 800 євро. Нагадати Ірині про квартальний звіт. Порівняти умови двох банків. Поговорити з кухарем про зарплату. Забрати доньку зі школи. Щопонеділка перевіряти склад'; preview(); break;
      case 'cancel': closeCapture(); break;
      case 'stop': { const c = V.parse(ta.value); closeCapture(); ta.value = ''; S.queue.unshift(...c); go('brief'); toast(`Розібрано ${c.length} ${W.plural(c.length, 'справу', 'справи', 'справ')}`); break; }
      case 'connect': S.sub = 'connect'; render(true); break;
      case 'evening': S.tab = 'day'; S.sub = 'evening'; render(true); break;
      case 'peer': S.sub = 'peer'; render(true); break;
      case 'back': if (S.sub === 'peer') S.sub = null; else { S.sub = null; S.thread = null; } render(true); break;
      case 'review': { const c = S.queue.find((x) => x.hid === th.id); if (c) { drop(S.queue, c); S.queue.unshift(c); } go('brief'); break; }
      case 'answer': case 'answer2': say(th, 'taken', d.act === 'answer' ? 'Ви: фіксовані 3%' : 'Ви: обговорімо голосом'); render(); step(th, 'done', 'Готово: ' + th.sop.done, 6000); break;
      case 'remind': say(th, 'sent', 'Ви нагадали'); render(); step(th, 'read', 'Прочитано', 2000); step(th, 'taken', 'Взято', 3500); toast('Нагадано від вашого імені'); break;
      case 'reclaim': drop(S.handed, th); S.queue.unshift(th.card || { id: th.id, tag: `Було: ${th.who}`, title: th.task, kind: 'person', who: 'Олена', task: th.task, sop: th.sop, suggest: 'Олена зараз на зміні.' }); go('brief'); toast('Справа знову у вас'); break;
      case 'repeat': th.repeat = false; V.recipes.unshift({ id: 'r' + th.id, name: th.task, text: 'щопонеділка, ' + th.who, on: true }); S.stats.auto++; render(); toast('Тепер це рецепт'); break;
      case 'reset': sheet(head('Почати спочатку?', 'Ваші справи в цьому браузері зітруться, повернеться приклад.') + V.go('Стерти й почати', 'data-act="wipe"')); break;
      case 'wipe': saving = false; try { localStorage.removeItem(KEY); } catch (x) { /* nothing stored */ } location.reload(); break;
    }
  });
  document.addEventListener('input', (e) => { const id = e.target.dataset.draft, c = id && S.queue.find((x) => x.id === id); if (c) { c.draft = e.target.value; save(); } });
  document.addEventListener('submit', (e) => {
    e.preventDefault(); const i = e.target.elements.n, n = i && i.value.trim(), th = S.handed.find((h) => h.id === S.thread); if (!n) return; i.blur();
    if (e.target.dataset.form === 'agent') { V.agents.push({ id: 'own' + Date.now(), name: n, on: true, can: 'ваш агент, додано як приклад' }); render(); return toast(`${n} тепер серед виконавців`); }
    if (e.target.dataset.form === 'ask') { th.asking = false; say(th, 'ask', `Питання: «${n}»`); return render(); }
    say(th, 'taken', 'Ви: ' + n); render(); step(th, 'done', 'Готово: ' + th.sop.done, 6000); toast('Відповідь надіслано');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); closeCapture(); } });
  $('#scrim').addEventListener('click', closeSheet);
  $('#toast button').addEventListener('click', (e) => { e.stopPropagation(); $('#toast').classList.remove('show'); const f = undoFn; undoFn = null; if (f) f(); });
  document.querySelectorAll('[data-ico]').forEach((el) => { el.innerHTML = V.ico(el.dataset.ico); });
  document.addEventListener('langchange', () => { V.voice.stop(); render(); if (cap.classList.contains('show')) preview(); });
  load(); theme(); closeSheet(); closeCapture();
  // the deck frames single screens: proto.html?s=approve | thread | peer | capture | day | handed
  if (at === 'thread' || at === 'peer') { S.tab = 'handed'; S.thread = 'bank'; if (at === 'peer') S.sub = 'peer'; } else if (['day', 'handed'].includes(at)) S.tab = at;
  if (at === 'approve') { const c = S.queue.find((x) => x.id === 'budget'); drop(S.queue, c); S.queue.unshift(c); }
  render(true);
  if (at === 'capture') { openCapture(); $('[data-act=example]').click(); }
  // a short tour once per visitor, never inside the framed demo
  let seen = framed || !!at;
  try { seen = seen || localStorage.getItem('vilno-help') === '2'; if (!seen) localStorage.setItem('vilno-help', '2'); } catch (e) { /* private mode: the tour simply shows again */ }
  if (!seen) helpSheet();
})();
