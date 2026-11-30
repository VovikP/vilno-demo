// Вільно — prototype behaviour. Nothing leaves the browser; people and agents are simulated.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const now = () => new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  const S = { tab: 'brief', sub: null, thread: null, filter: 'all', batch: true, stats: { auto: 0, drop: 0 }, queue: V.queue, handed: V.handed, approvals: V.approvals, day: V.day };
  const W = V.views(S), esc = V.esc, HOLD = 5000;
  let toastTimer, undoFn, sheetCard = null, leaving = false;

  function render(top) {
    const el = $('#screen'), keep = el.scrollTop;
    el.innerHTML = (S.sub ? W[S.sub] : W[S.tab])();
    el.classList.toggle('two', !S.sub && S.tab === 'brief' && S.queue.length > 1);
    el.scrollTop = top ? 0 : keep;
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
    const n = S.approvals.length + (S.batch ? 1 : 0); $('#badge').textContent = n; $('#badge').hidden = !n;
    const a = S.handed.filter((h) => h.status === 'ask' || h.status === 'silent').length; $('#badge2').textContent = a; $('#badge2').hidden = !a;
  }
  // Re-render from a timer only when it would not eat text being typed.
  const soft = () => { if (!/TEXTAREA|INPUT/.test((document.activeElement || {}).tagName)) render(); };
  function go(tab) { S.tab = tab; S.sub = null; S.thread = null; closeSheet(); render(true); }

  function toast(text, undo) {
    const el = $('#toast'); $('span', el).textContent = text; undoFn = undo || null;
    $('button', el).hidden = !undo; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.classList.remove('show'); undoFn = null; }, undo ? HOLD : 3000);
  }
  function sheet(html) { const s = $('#sheet'); s.innerHTML = '<span class="handle"></span>' + html; s.scrollTop = 0; s.classList.add('show'); s.inert = false; $('#scrim').classList.add('show'); }
  function closeSheet() { const s = $('#sheet'); s.classList.remove('show'); s.inert = true; $('#scrim').classList.remove('show'); }
  const opt = (attr, b, small, ic) => `<button class="opt" ${attr}>${ic ? `<span class="face bot">${V.ico(ic, 19)}</span>` : ''}<span class="grow"><b>${b}</b>${small ? `<small>${small}</small>` : ''}</span>${V.ico('next', 18)}</button>`;
  const top = (t, sub) => `<div class="row-between"><div class="grow"><h2 class="title">${t}</h2>${sub ? `<p class="lead">${esc(sub)}</p>` : ''}</div><button class="round press" data-act="close" aria-label="Закрити">${V.ico('close')}</button></div>`;

  // take the card out of the queue with an exit animation; returns a way to put it back
  function leave(card, after) {
    closeSheet();
    if (leaving || !S.queue.includes(card)) return;
    leaving = true;
    const el = $(`[data-card="${card.id}"]`), i = S.queue.indexOf(card);
    const done = () => { leaving = false; drop(S.queue, card); after(() => { S.queue.splice(Math.min(i, S.queue.length), 0, card); }); render(); };
    if (el && S.tab === 'brief' && !S.sub) { el.classList.remove('enter'); el.classList.add('exit'); setTimeout(done, 200); } else done();
  }
  const drop = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };
  const step = (h, st, text, ms, then) => setTimeout(() => { if (!S.handed.includes(h)) return; h.status = st; h.log.push([now(), text]); soft(); if (then) then(); }, ms);

  // the message really "goes" only after the five seconds in which it can be taken back
  function give(card, who, sop) {
    const p = V.people[who];
    leave(card, (back) => {
      const h = { id: card.id, who, task: card.task, sop, card, status: 'hold', log: [[now(), 'Піде за 5 секунд, ще можна скасувати']] };
      S.handed.unshift(h);
      toast(p.on ? `Передаю ${p.dat} з інструкцією` : `${who} отримає о 16:00, на початку зміни`, () => { drop(S.handed, h); back(); render(); });
      if (!p.on) { step(h, 'queued', 'Чекає зміни, піде о 16:00', HOLD); return; }
      step(h, 'sent', `Надіслано в ${p.via}`, HOLD);
      step(h, 'read', 'Прочитано', HOLD + 1500);
      step(h, 'taken', 'Взято', HOLD + 3000);
      if (card.id === 'lease') step(h, 'ask', 'Питання: «Індексація 3% на рік чи прив’язка до інфляції?»', HOLD + 4500);
      else step(h, 'done', 'Готово: ' + sop.done, HOLD + 9000);
    });
  }
  function toAgent(card, id) {
    leave(card, (back) => {
      const name = V.agentName(id), h = { id: card.id, who: id, agent: true, task: card.task, card, status: 'work', log: [[now(), 'Агент готує чернетку']] };
      S.handed.unshift(h);
      toast(`${name} готує чернетку`, () => { drop(S.handed, h); drop(S.approvals, S.approvals.find((a) => a.id === 'ag' + h.id)); back(); render(); });
      step(h, 'review', 'Чернетка готова, чекає вас', HOLD + 600, () => {
        const draft = card.id === 'compare' ? 'А: 7.900 €, сервіс 24 год, гарантія 2 роки.\nБ: 6.400 €, сервіс 72 год, гарантія 1 рік.\nВ: оренда 210 €/міс, сервіс включено.\nДешевше за 3 роки: Б. Найшвидший сервіс: А.' : `Чернетка до справи «${card.title}». У макеті текст умовний: справжній агент не підключений.`;
        S.approvals.unshift({ id: 'ag' + h.id, hid: h.id, from: name, src: 'агент', due: 'щойно', what: card.task, draft, why: 'Агент нічого не надсилає сам.' });
        soft(); toast(`${name}: чернетка на погодженні`);
      });
    });
  }
  // first free gap today, never inside a break or a calendar event
  function slot(len) {
    const busy = S.day.filter((d) => !d.done).sort((a, b) => a.t - b.t);
    for (let t = 825; t <= 1260; t += 15) if (!busy.some((d) => t < d.t + d.d && d.t < t + len)) return t;
    return null;
  }
  function self(card) {
    const t = slot(45);
    if (t === null) { toast('Сьогодні вільного вікна немає, лишив у черзі'); closeSheet(); return; }
    leave(card, (back) => { const d = { t, d: 45, x: card.task, own: true, priv: card.priv, card }; S.day.push(d); toast(`У вашому дні · ${V.hm(t)}`, () => { drop(S.day, d); back(); render(); }); });
  }
  function auto(card) { leave(card, (back) => { const r = { id: 'r' + card.id, name: card.task, text: 'новий рецепт · спершу на погодження', on: true }; V.recipes.unshift(r); S.stats.auto++; toast('Стало рецептом, вимкнути можна в підключеннях', () => { drop(V.recipes, r); S.stats.auto--; back(); render(); }); }); }
  const later = (card) => leave(card, (back) => toast('Повернеться завтра зранку', () => { back(); render(); }));
  const remove = (card, why) => leave(card, (back) => { S.stats.drop++; toast(`Прибрано: ${why}`, () => { S.stats.drop--; back(); render(); }); });

  // ---- sheets
  function sopSheet(card, who) {
    sheetCard = card; const p = V.people[who], s = card.sop || V.sop('Доручення від керівника.', [card.title + '.'], 'щось незрозуміло', 'коротке підтвердження в чаті');
    sheet(`${top(`Інструкція для ${who === 'Марко' ? 'Марка' : who === 'Олена' ? 'Олени' : 'Ірини'}`, card.task)}
      <label class="fld">Навіщо<input id="s-why" value="${esc(s.why)}"></label>
      <label class="fld">Кроки, кожен з нового рядка<textarea id="s-steps" rows="${Math.max(2, s.steps.length + 1)}">${esc(s.steps.join('\n'))}</textarea></label>
      <label class="fld">Писати мені, якщо<input id="s-ask" value="${esc(s.ask)}"></label>
      <label class="fld">Готово, коли<input id="s-done" value="${esc(s.done)}"></label>
      <p class="date">${p.via} · ${p.shift}${p.on ? '' : '. До зміни не турбую'}</p>
      <button class="btn primary wide press" data-send="${esc(who)}">${V.ico('handed', 20)}<span>${p.on ? 'Надіслати' : 'Надіслати о 16:00'}</span></button>`);
  }
  function whoSheet(card) {
    sheetCard = card;
    sheet(top('Кому віддати?', card.title) + `<div class="opts">${Object.entries(V.people).map(([n, p]) => opt(`data-who="${n}"`, n, `${p.role} · ${p.shift}`, 'people')).join('')}</div><p class="date">Далі побачите інструкцію цілком. Без вас нічого не піде.</p>`);
  }
  function autoSheet(card) {
    sheetCard = card;
    sheet(top('Агенту чи рецептом?', card.title) + `<div class="opts">${V.agents.filter((a) => a.on).map((a) => opt(`data-agent="${esc(a.id)}"`, esc(a.name), 'зробить чернетку, ви погодите', 'agent')).join('')}${opt('data-opt="auto"', 'Зробити рецептом', 'якщо справа повторюється', 'auto')}</div>`);
  }
  function helpSheet() {
    const li = (ic, b, t) => `<li><span class="face bot">${V.ico(ic, 20)}</span><span><b>${b}</b>${t}</span></li>`;
    sheet(top('Як це працює') + `<ol class="steps">${li('plus', 'Додайте', 'Пишіть усе, що на голові, одним текстом.')}${li('brief', 'Вирішіть', 'Велика кнопка виконує пораду. Круглі під нею дають інший варіант.')}${li('handed', 'Відпустіть', 'У «Передано» видно, де справа. У «Погодити» чекає ваше «так».')}</ol><p class="date">Це макет: люди й агенти імітовані, нічого не надсилається.</p><button class="btn primary wide press" data-act="close">Почати</button>`);
  }
  const reasons = (title, attr, list) => sheet(top(title) + `<div class="opts">${list.map((x) => opt(`${attr}="${esc(x)}"`, esc(x))).join('')}</div>`);

  // ---- capture: the visitor's own words
  const cap = $('#capture'), ta = $('#captext');
  const preview = () => { const c = V.parse(ta.value); $('.pills', cap).innerHTML = c.map((x) => `<span class="pill">${esc(x.title.slice(0, 44))}</span>`).join(''); const b = $('[data-act=stop]', cap); b.disabled = !c.length; b.textContent = c.length ? `Розібрати ${c.length} ${W.plural(c.length, 'справу', 'справи', 'справ')}` : 'Розібрати'; };
  ta.addEventListener('input', preview);
  function openCapture() { closeSheet(); cap.inert = false; cap.classList.add('show'); preview(); }
  function closeCapture() { cap.classList.remove('show'); cap.inert = true; ta.blur(); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset, card = S.queue[0], th = S.handed.find((h) => h.id === S.thread);
    if (d.tab) return go(d.tab);
    if (d.open) { S.thread = d.open; return render(true); }
    if (d.filter) { S.filter = d.filter; return render(); }
    if (d.bell !== undefined) { const x = S.day[d.bell]; x.bell = !x.bell; render(); return toast(x.bell ? `Нагадаю о ${V.hm(x.t - 15)}` : 'Нагадування вимкнено'); }
    if (d.done !== undefined) { const x = S.day[d.done]; x.done = !x.done; return render(); }
    if (d.sw) { const [k, id] = d.sw.split(':'), x = V[k].find((a) => a.id === id); x.on = !x.on; return render(); }
    if (d.eve) {
      const [k, i] = d.eve.split(':'), x = S.day[+i]; S.day.splice(+i, 1);
      if (k === 'drop') S.stats.drop++;
      if (k === 'give') { S.queue.unshift(x.card || { id: 'd' + Date.now(), chips: [], title: x.x, meta: 'З вашого дня', amount: '', kind: 'person', who: 'Олена', task: x.x, suggest: 'Олена на зміні й веде операційні справи.' }); go('brief'); return toast('Повернув у розбір'); }
      render(); return toast(k === 'drop' ? 'Прибрано' : 'Перенесено на завтра', () => { S.day.push(x); if (k === 'drop') S.stats.drop--; render(); });
    }
    if (d.who) return sopSheet(sheetCard, d.who);
    if (d.agent) return toAgent(sheetCard, d.agent);
    if (d.send) { const v = (id) => $('#s-' + id).value.trim(); return give(sheetCard, d.send, V.sop(v('why'), v('steps').split('\n').map((x) => x.trim()).filter(Boolean), v('ask'), v('done') || 'підтвердження в чаті')); }
    if (d.why) return remove(sheetCard, d.why.toLowerCase());
    if (d.reason) { const a = S.approvals.find((x) => x.id === S.no); closeSheet(); if (!a) return; drop(S.approvals, a); const h = S.handed.find((x) => x.id === a.hid); if (h) { h.status = 'no'; h.log.push([now(), 'Відхилено: ' + d.reason]); } render(); return toast(`Відхилено. ${a.src === 'агент' ? 'Чернетку не надіслано' : 'Марко бачить причину'}`); }
    if (d.opt) return auto(sheetCard);
    if (d.front) { const c = S.queue.find((x) => x.id === d.front); if (!c || leaving) return; drop(S.queue, c); S.queue.unshift(c); return render(true); }
    if (d.ok) {
      const a = S.approvals.find((x) => x.id === d.ok), i = S.approvals.indexOf(a), area = $('#draft-' + a.id); if (area) a.draft = area.value;
      drop(S.approvals, a); const h = S.handed.find((x) => x.id === a.hid); if (h) { h.status = 'done'; h.log.push([now(), 'Ви погодили чернетку']); } render();
      return toast(`Погоджено${a.sum ? ' · ' + a.sum : ''}`, () => { S.approvals.splice(i, 0, a); if (h) { h.status = 'review'; h.log.pop(); } render(); });
    }
    if (d.no) { S.no = d.no; const a = S.approvals.find((x) => x.id === d.no); return reasons('Чому відхиляєте?', 'data-reason', a.src === 'агент' ? ['Відповім особисто', 'Не той тон', 'Неправильні дані'] : ['Забагато, тримаємо 4.000 €', 'Спершу звіт за листопад', 'Обговорімо голосом']); }
    switch (d.act) {
      case 'give': sopSheet(card, card.who); break;
      case 'agent': { const a = V.agents.find((x) => x.id === card.who && x.on) || V.agents.find((x) => x.on); if (a) toAgent(card, a.id); else toast('Увімкніть агента в підключеннях'); break; }
      case 'auto': auto(card); break;
      case 'self': self(card); break;
      case 'later': later(card); break;
      case 'pickwho': whoSheet(card); break;
      case 'pickauto': autoSheet(card); break;
      case 'pickdrop': sheetCard = card; reasons('Чому прибираємо?', 'data-why', ['Уже неактуально', 'Не варте часу', 'Дублює іншу справу']); break;
      case 'help': helpSheet(); break;
      case 'close': closeSheet(); break;
      case 'capture': openCapture(); break;
      case 'example': ta.value = 'Замовити подарунки команді до п’ятниці, бюджет 800 євро. Нагадати Ірині про квартальний звіт. Порівняти умови двох банків. Поговорити з кухарем про зарплату. Забрати доньку зі школи. Щопонеділка перевіряти склад'; preview(); break;
      case 'cancel': closeCapture(); break;
      case 'stop': { const c = V.parse(ta.value); closeCapture(); ta.value = ''; S.queue.unshift(...c); go('brief'); toast(`Розібрано ${c.length} ${W.plural(c.length, 'справу', 'справи', 'справ')}`); break; }
      case 'connect': S.from = S.tab; S.sub = 'connect'; render(true); break;
      case 'evening': S.tab = 'day'; S.sub = 'evening'; render(true); break;
      case 'back': S.sub = null; S.thread = null; render(true); break;
      case 'batch': sheet(top('Погодити 4 запити') + `<div class="opts">${V.small.map(([a, b, c]) => `<div class="opt"><span class="grow"><b>${a}</b><small>${b}</small></span><span class="mono">${c}</span></div>`).join('')}</div><button class="btn primary wide press" data-act="batchok">Погодити всі 4 · 612,40 €</button>`); break;
      case 'batchok': closeSheet(); S.batch = false; render(); toast('Погоджено 4 запити · 612,40 €', () => { S.batch = true; render(); }); break;
      case 'answer': case 'answer2': th.log.push([now(), d.act === 'answer' ? 'Ви: фіксовані 3%' : 'Ви: обговорімо голосом']); th.status = 'taken'; render(); step(th, 'done', 'Готово: ' + th.sop.done, 3000); break;
      case 'remind': th.log.push([now(), 'Ви нагадали']); th.status = 'sent'; render(); step(th, 'read', 'Прочитано', 2000); step(th, 'taken', 'Взято', 3500); toast('Нагадано від вашого імені'); break;
      case 'reclaim': { drop(S.handed, th); S.queue.unshift(th.card || { id: th.id, chips: [], title: th.task, meta: `Забрали, було: ${th.who}`, amount: '', kind: 'person', who: 'Олена', task: th.task, sop: th.sop, suggest: 'Олена зараз на зміні.' }); go('brief'); toast('Справа знову у вас'); break; }
      case 'repeat': th.repeat = false; V.recipes.unshift({ id: 'r' + th.id, name: th.task, text: 'щопонеділка · ' + th.who, on: true }); S.stats.auto++; render(); toast('Тепер це рецепт'); break;
    }
  });
  document.addEventListener('submit', (e) => { e.preventDefault(); const i = e.target.elements.n, n = i && i.value.trim(); if (!n) return; V.agents.push({ id: 'own' + Date.now(), name: n, on: true, can: 'ваш агент, додано як приклад' }); i.blur(); render(); toast(`${n} тепер серед виконавців`); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); closeCapture(); } });
  $('#scrim').addEventListener('click', closeSheet);
  $('#toast button').addEventListener('click', (e) => { e.stopPropagation(); $('#toast').classList.remove('show'); const f = undoFn; undoFn = null; if (f) f(); });
  document.querySelectorAll('[data-ico]').forEach((el) => { el.innerHTML = V.ico(el.dataset.ico); });
  closeSheet(); closeCapture();
  // the deck frames single screens: proto.html?s=approve | thread | capture | day | handed
  const at = new URLSearchParams(location.search).get('s');
  if (at === 'thread') { S.tab = 'handed'; S.thread = 'bank'; } else if (['day', 'handed', 'approve'].includes(at)) S.tab = at;
  render(true);
  if (at === 'capture') { openCapture(); $('[data-act=example]').click(); }
  // a short tour once per visitor, never inside the framed demo
  let seen = window.self !== window.top || !!at;
  try { seen = seen || localStorage.getItem('vilno-help') === '1'; localStorage.setItem('vilno-help', '1'); } catch (e) { /* private mode: the tour simply shows again */ }
  if (!seen) helpSheet();
})();
