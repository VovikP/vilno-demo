// Вільно · Кабінет — clickable prototype. All names and numbers are examples.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = () => new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

  const state = {
    tab: 'brief',
    thread: null,
    queue: [
      { id: 'lease', chips: [['до завтра', 'amber'], ['чекає 2 дні', '']], title: 'Договір оренди для третього закладу', meta: 'Від юриста · 14 сторінок', amount: '3.200,00 € / міс', suggest: 'Олена перевіряє пункт 7 про індексацію, підпис лишається за вами. Так робили з другим закладом.', to: 'Олені', person: 'Олена', task: 'Перевірити пункт 7 договору оренди' },
      { id: 'bank', chips: [['цього тижня', '']], title: 'Відповісти банку про кредитну лінію', meta: 'Лист від банку · 2 питання', amount: '50.000,00 €', suggest: 'Ірина готує цифри за жовтень і чернетку відповіді, ви лише погоджуєте.', to: 'Ірині', person: 'Ірина', task: 'Підготувати відповідь банку' },
      { id: 'chef', chips: [['середа', ''], ['про людину', 'accent']], title: 'Новий шеф-кухар: фінальна розмова', meta: 'Рішення про людину', amount: '', suggest: 'Таке рішення лишається за вами. Можу знайти вільні 30 хвилин у середу.', to: null, person: null, task: null },
    ],
    handed: [
      { id: 'ads', person: 'Марко', task: 'Звіт про рекламу за листопад', status: 'done', log: [['пт', 'Надіслано'], ['пт', 'Взято'], ['пн', 'Готово, файл у чаті']] },
    ],
    approvals: [{ id: 'budget', open: true }],
    batchOpen: true,
  };
  let toastTimer, undoFn;

  const STATUS = { sent: ['надіслано', ''], read: ['прочитано', 'read'], taken: ['взято', 'read'], ask: ['питання', 'ask'], done: ['готово', 'done'] };

  function toast(text, undo) {
    const el = $('#toast');
    $('span', el).textContent = text;
    undoFn = undo || null;
    $('button', el).hidden = !undo;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 4000);
  }

  function sheet(html) {
    $('#sheet').innerHTML = '<span class="handle"></span>' + html;
    $('#sheet').classList.add('show');
    $('#scrim').classList.add('show');
  }
  function closeSheet() { $('#sheet').classList.remove('show'); $('#scrim').classList.remove('show'); }

  function simulate(h) {
    const steps = [['read', 'Прочитано', 2200], ['taken', 'Взято', 4200]];
    if (h.id === 'lease') steps.push(['ask', 'Питання: «Індексація 3% на рік чи прив\'язка до інфляції?»', 6500]);
    steps.forEach(([st, text, ms]) => setTimeout(() => {
      h.status = st; h.log.push([now(), text]);
      if (state.tab !== 'brief') render();
    }, ms));
  }

  function decide(card, how) {
    const el = document.querySelector(`[data-card="${card.id}"]`);
    const finish = () => {
      const i = state.queue.indexOf(card);
      state.queue.splice(i, 1);
      let h = null;
      if (how === 'give') {
        h = { id: card.id, person: card.person, task: card.task, status: 'sent', log: [[now(), 'Надіслано з інструкцією']] };
        state.handed.unshift(h);
        simulate(h);
      }
      render();
      const msg = how === 'give' ? `Передано ${card.to} з інструкцією` : how === 'self' ? 'У вашому дні · 15:00' : how === 'later' ? 'Повернеться завтра зранку' : 'Прибрано';
      toast(msg, () => {
        state.queue.splice(i, 0, card);
        if (h) state.handed.splice(state.handed.indexOf(h), 1);
        render();
      });
    };
    if (el) { el.classList.remove('enter'); el.classList.add('exit'); setTimeout(finish, 200); } else finish();
  }

  const cardHTML = (c, i) => `
    <article class="card ${i === 0 ? 'enter' : ''}" data-card="${c.id}">
      <div class="chips">${c.chips.map(([t, k]) => `<span class="chip ${k}">${esc(t)}</span>`).join('')}</div>
      <h2 class="title">${esc(c.title)}</h2>
      <div class="meta"><span>${esc(c.meta)}</span>${c.amount ? `<span class="mono">${c.amount}</span>` : ''}</div>
      <div class="suggest"><b>Пропоную:</b> ${esc(c.suggest)}</div>
      <div class="actions">
        ${c.to ? `<button class="btn primary press" data-act="give">Віддати ${esc(c.to)}</button>` : `<button class="btn primary press" data-act="self">Знайти час у середу</button>`}
        ${c.to ? `<button class="btn press" data-act="self">Собі</button>` : `<button class="btn press" data-act="later">Пізніше</button>`}
        <button class="btn press" data-act="more" aria-label="Інші варіанти">···</button>
      </div>
    </article>`;

  function viewBrief() {
    const q = state.queue;
    const moving = state.handed.filter((h) => h.status !== 'done').length + 5;
    if (!q.length) return `
      <div class="row-between"><span class="date">Понеділок, 30 листопада</span><button class="avatar" aria-label="Профіль">АК</button></div>
      <div class="empty"><p class="brief">Усе розібрано.</p><p class="date">Скажіть, що ще висить, і я розкладу.</p></div>
      ${micHTML()}`;
    return `
      <div class="row-between"><span class="date">Понеділок, 30 листопада</span><button class="avatar" aria-label="Профіль">АК</button></div>
      <p class="brief">${q.length} ${q.length === 1 ? 'рішення чекає' : q.length < 5 ? 'рішення чекають' : 'рішень чекають'} на вас. <span>${moving} справ рухаються без вас.</span></p>
      ${micHTML()}
      <div class="row-between"><span class="label">Вирішити зараз</span><span class="date">1 з ${q.length}</span></div>
      ${cardHTML(q[0], 0)}
      ${q.slice(1).map((c) => `<div class="mini"><span class="grow"><b>${esc(c.title)}</b><small>${esc(c.meta)}</small></span>${c.amount ? `<span class="mono">${c.amount}</span>` : ''}</div>`).join('')}`;
  }

  const micHTML = () => `<button class="mic press" data-act="capture"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/></svg></i>Надиктувати, що на голові</button>`;

  function viewApprove() {
    const a = state.approvals[0];
    return `
      <h1 class="h1">Погодити</h1>
      ${a && a.open ? `<article class="card enter" data-card="budget">
        <div class="fields">
          <div><div class="k">Хто</div><div class="v">Марко · маркетинг</div></div>
          <div><div class="k">Термін</div><div class="v">вт, 1 грудня</div></div>
          <div class="full"><div class="k">Що</div><div style="font-size:15px;padding-top:2px">Реклама трьох закладів на грудень: Instagram і Google</div></div>
          <div class="full sum"><span class="k">Сума</span><span class="mono">4.800,00 €</span></div>
        </div>
        <div class="risk">▲ На 20% більше, ніж у листопаді (4.000,00 €)</div>
        <div class="actions" style="grid-template-columns:1fr 1fr">
          <button class="btn primary press" data-act="approve">Погодити</button>
          <button class="btn press" data-act="reject">Відхилити з причиною</button>
        </div>
      </article>` : `<div class="note">${a.result === 'rejected' ? 'Відхилено. Марко бачить причину і може подати новий запит.' : 'Погоджено. Марко вже отримав відповідь.'}</div>`}
      ${state.batchOpen ? `<div class="card" style="box-shadow:none">
        <div class="row-between"><b style="font-size:14px">Дрібне · 4 запити</b><span class="mono">612,40 €</span></div>
        <small class="date">кожен до 300 € · продукти, ремонт кавомашини, 2 пости</small>
        <button class="btn wide press" data-act="batch">Переглянути й погодити</button>
      </div>` : ''}
      <div class="note"><b>Заступниця на 2–9 грудня:</b> Олена погоджує до 1.000,00 €. Ви бачите кожне її рішення в журналі.</div>`;
  }

  function viewHanded() {
    if (state.thread) return viewThread(state.handed.find((h) => h.id === state.thread));
    return `
      <h1 class="h1">Передано</h1>
      <p class="date" style="margin:0">Статус справ, а не людей. Без оцінок і обліку часу.</p>
      ${state.handed.map((h) => `<button class="mini" data-open="${h.id}"><span class="grow"><b>${esc(h.task)}</b><small>${esc(h.person)} · ${esc(h.log[h.log.length - 1][1]).slice(0, 40)}</small></span><span class="status ${STATUS[h.status][1]}">${STATUS[h.status][0]}</span></button>`).join('')}`;
  }

  function viewThread(h) {
    const ask = h.status === 'ask';
    return `
      <button class="back" data-act="back">‹ Передано</button>
      <h1 class="h1" style="font-size:26px;line-height:1.2">${esc(h.task)}</h1>
      <div class="row-between"><span>${esc(h.person)}</span><span class="status ${STATUS[h.status][1]}">${STATUS[h.status][0]}</span></div>
      <div class="timeline">
        ${h.log.map(([t, text]) => `<div class="tl"><span class="t">${t}</span><span class="dot ${/^Питання/.test(text) ? 'ask' : ''}"></span><span>${esc(text)}</span></div>`).join('')}
        ${h.status !== 'done' ? `<div class="tl"><span class="t">—</span><span class="dot todo"></span><span style="color:var(--muted)">Готово, коли результат у чаті</span></div>` : ''}
      </div>
      ${ask ? `<div class="actions" style="grid-template-columns:1fr 1fr"><button class="btn primary press" data-act="answer">Фіксовані 3%</button><button class="btn press" data-act="capture">Відповім голосом</button></div>` : ''}
      <p class="date" style="text-align:center">Кожен крок записано в журнал.</p>`;
  }

  function render() {
    const views = { brief: viewBrief, approve: viewApprove, handed: viewHanded };
    $('#screen').innerHTML = views[state.tab]();
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === state.tab ? 'page' : 'false'));
    const pending = (state.approvals[0]?.open ? 1 : 0) + (state.batchOpen ? 1 : 0);
    $('#badge').textContent = pending; $('#badge').hidden = !pending;
  }

  function startCapture() {
    const cap = $('#capture');
    cap.classList.add('show');
    const text = 'Так, треба замовити подарунки команді до свят, бюджет десь вісімсот євро, і нагадати Ірині про квартальний звіт.';
    const said = $('.said', cap), pills = $('.pills', cap);
    said.textContent = ''; pills.innerHTML = '';
    let i = 0;
    const tick = setInterval(() => {
      said.textContent = '«' + text.slice(0, i += 3) + (i < text.length ? '' : '»');
      if (i > 60 && !pills.children.length) pills.innerHTML = '<span class="pill">Подарунки команді · ~800 €</span>';
      if (i >= text.length) { clearInterval(tick); pills.innerHTML += '<span class="pill">Квартальний звіт · Ірина</span>'; }
    }, 40);
    cap.dataset.tick = tick;
  }
  function stopCapture(add) {
    const cap = $('#capture');
    clearInterval(+cap.dataset.tick);
    cap.classList.remove('show');
    if (add) {
      state.queue.push({ id: 'gifts' + Date.now(), chips: [['до 20 грудня', '']], title: 'Подарунки команді до свят', meta: 'З голосового · бюджет ~800 €', amount: '800,00 €', suggest: 'Олена вже замовляла торік, віддам їй з лімітом 800 €.', to: 'Олені', person: 'Олена', task: 'Замовити подарунки команді' });
      state.queue.push({ id: 'report' + Date.now(), chips: [['квартал', '']], title: 'Нагадати про квартальний звіт', meta: 'З голосового', amount: '', suggest: 'Ірина веде звіти. Передам їй з датою минулого кварталу як зразком.', to: 'Ірині', person: 'Ірина', task: 'Квартальний звіт' });
      state.tab = 'brief'; state.thread = null; render();
      toast('Додано 2 справи з голосового');
    }
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.tab) { state.tab = t.dataset.tab; state.thread = null; render(); return; }
    if (t.dataset.open) { state.thread = t.dataset.open; render(); return; }
    if (t.dataset.opt) { closeSheet(); decide(state.queue[0], t.dataset.opt); return; }
    const card = state.queue[0];
    switch (t.dataset.act) {
      case 'give': case 'self': case 'later': decide(card, t.dataset.act); break;
      case 'more':
        sheet(`<div><div class="label">Що робимо з</div><h2 class="title" style="padding-top:4px">${esc(card.title)}</h2></div>
          <div class="opts">
            <button class="opt" data-opt="self"><b>Залишу собі</b><small>у вікно 15:00–16:00 з календаря</small></button>
            ${card.to ? `<button class="opt" data-opt="give"><b>Віддати ${esc(card.to)}</b><small>з інструкцією в Teams або WhatsApp</small></button>` : ''}
            <button class="opt" data-opt="later"><b>Пізніше</b><small>завтра зранку, без нагадувань сьогодні</small></button>
          </div>
          <button class="btn danger wide" data-opt="drop">Прибрати, з причиною</button>`); break;
      case 'capture': startCapture(); break;
      case 'stop': stopCapture(true); break;
      case 'cancel': stopCapture(false); break;
      case 'approve': {
        const el = document.querySelector('[data-card="budget"]');
        el.classList.add('exit');
        setTimeout(() => { state.approvals[0].open = false; state.approvals[0].result = 'approved'; render(); toast('Погоджено · 4.800,00 €', () => { state.approvals[0].open = true; render(); }); }, 200);
        break;
      }
      case 'reject':
        sheet(`<div class="label">Причина для Марка</div>
          <div class="opts"><button class="opt" data-reason><b>Забагато, тримаємо 4.000 €</b></button><button class="opt" data-reason><b>Спершу звіт за листопад</b></button><button class="opt" data-reason><b>Обговорімо голосом</b></button></div>`); break;
      case 'batch':
        sheet(`<div class="label">Погодити 4 запити</div>
          <div class="opts">
            <div class="opt"><b>Продукти на тиждень</b><small>Олена · 196,00 €</small></div>
            <div class="opt"><b>Ремонт кавомашини</b><small>Олена · 240,00 €</small></div>
            <div class="opt"><b>Пост про бранч</b><small>Марко · 96,40 €</small></div>
            <div class="opt"><b>Пост про новорічне меню</b><small>Марко · 80,00 €</small></div>
          </div>
          <button class="btn primary wide press" data-act="batchok">Погодити всі 4 · 612,40 €</button>`); break;
      case 'batchok': closeSheet(); state.batchOpen = false; render(); toast('Погоджено 4 запити · 612,40 €', () => { state.batchOpen = true; render(); }); break;
      case 'answer': {
        const h = state.handed.find((x) => x.id === state.thread);
        h.log.push([now(), 'Ви: фіксовані 3%']); h.status = 'taken'; render();
        setTimeout(() => { h.log.push([now(), 'Готово, договір у чаті']); h.status = 'done'; render(); }, 2500);
        break;
      }
      case 'back': state.thread = null; render(); break;
    }
    if (t.dataset.reason !== undefined) { closeSheet(); state.approvals[0].open = false; state.approvals[0].result = 'rejected'; render(); toast('Відхилено, Марко отримав причину'); }
  });
  $('#scrim').addEventListener('click', closeSheet);
  $('#toast button').addEventListener('click', () => { $('#toast').classList.remove('show'); if (undoFn) undoFn(); });
  render();
})();
