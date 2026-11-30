// Вільно — screens as HTML strings. State lives in proto.js.
V.views = (S) => {
  const esc = V.esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = V.hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ST = { hold: ['5 с', ''], queued: ['чекає зміни', ''], sent: ['надіслано', ''], read: ['прочитано', 'read'], taken: ['взято', 'read'], ask: ['питання', 'ask'], silent: ['не відкрито', 'ask'], work: ['працює', 'read'], review: ['на погодженні', 'ask'], done: ['готово', 'done'], no: ['відхилено', ''] };
  const shut = (h) => h.status === 'done' || h.status === 'no';
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const agentName = V.agentName = (id) => (V.agents.find((a) => a.id === id) || { name: id }).name;
  const head = `<div class="row-between"><span class="date">Понеділок, 30 листопада</span><button class="avatar" data-act="connect" aria-label="Підключення й рецепти">АК</button></div>`;
  const mic = `<button class="mic press" data-act="capture"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/></svg></i>Вивантажити, що на голові</button>`;

  const sopHTML = V.sopHTML = (s) => `<dl class="sop"><dt>Навіщо</dt><dd>${esc(s.why)}</dd><dt>Кроки</dt><dd><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></dd><dt>Пишіть мені, якщо</dt><dd>${esc(s.ask)}</dd><dt>Готово, коли</dt><dd>${esc(s.done)}</dd></dl>`;

  const primary = (c) => ({
    person: `<button class="btn primary press" data-act="give">Віддати ${esc((V.people[c.who] || {}).dat || '')}</button>`,
    agent: `<button class="btn primary press" data-act="agent">Агенту: ${esc(agentName(c.who))}</button>`,
    auto: `<button class="btn primary press" data-act="auto">Зробити рецептом</button>`,
    people: `<button class="btn primary press" data-act="self">У мій день</button>`,
    own: `<button class="btn primary press" data-act="self">У мій день</button>`,
  }[c.kind]);
  const second = (c) => (c.kind === 'people' || c.kind === 'own' ? `<button class="btn press" data-act="later">Пізніше</button>` : `<button class="btn press" data-act="self">Собі</button>`);

  const card = (c) => `<article class="card enter" data-card="${c.id}">
      ${c.chips.length ? `<div class="chips">${c.chips.map(([t, k]) => `<span class="chip ${k}">${esc(t)}</span>`).join('')}</div>` : ''}
      <h2 class="title">${esc(c.title)}</h2>
      <div class="meta"><span>${esc(c.meta)}</span>${c.amount ? `<span class="mono">${esc(c.amount)}</span>` : ''}</div>
      <div class="suggest"><b>Пропоную:</b> ${esc(c.suggest)}</div>
      <div class="actions">${primary(c)}${second(c)}<button class="btn press" data-act="more" aria-label="Інші варіанти">···</button></div>
    </article>`;

  function brief() {
    const q = S.queue, moving = S.handed.filter((h) => !shut(h)).length;
    const rest = S.day.filter((d) => d.own && !d.done).length;
    if (!q.length) return `${head}<div class="empty"><p class="brief">Усе розібрано.</p><p class="date">${moving} ${plural(moving, 'справа рухається', 'справи рухаються', 'справ рухаються')} без вас. Скажіть, що ще висить, і я розкладу.</p></div>${mic}<button class="btn wide press" data-tab="day">Відкрити мій день</button>`;
    return `${head}
      <p class="brief">${q.length} ${plural(q.length, 'рішення чекає', 'рішення чекають', 'рішень чекають')} на вас. <span>${moving} ${plural(moving, 'справа рухається', 'справи рухаються', 'справ рухаються')} без вас.</span></p>
      ${mic}
      <div class="row-between"><span class="label">Вирішити зараз</span><span class="date">1 з ${q.length}</span></div>
      ${card(q[0])}
      ${q.slice(1, 3).map((c) => `<div class="mini"><span class="grow"><b>${esc(c.title)}</b><small>${esc(c.meta)}</small></span></div>`).join('')}
      <button class="mini" data-tab="day"><span class="grow"><b>Мій день</b><small>${rest} ${plural(rest, 'ваша справа', 'ваші справи', 'ваших справ')}, календар і перерви</small></span><span aria-hidden="true">›</span></button>`;
  }

  function day() {
    const f = S.filter, rows = S.day.filter((d) => f === 'all' || d.rest || (f === 'priv') === !!d.priv).sort((a, b) => a.t - b.t);
    const own = S.day.filter((d) => d.own), left = own.filter((d) => !d.done);
    const seg = (k, t) => `<button class="seg" data-filter="${k}" aria-pressed="${f === k}">${t}</button>`;
    return `<div class="row-between"><h1 class="h1">Мій день</h1><button class="avatar" data-act="connect" aria-label="Підключення й рецепти">АК</button></div>
      <div class="segs">${seg('all', 'Усе')}${seg('work', 'Робота')}${seg('priv', 'Особисте')}</div>
      <div class="tlday">${rows.map((d) => `<div class="slot ${d.cal ? 'cal' : d.rest ? 'rest' : 'own'}${d.done ? ' isdone' : ''}">
        <span class="t">${hm(d.t)}</span><div class="grow"><b>${esc(d.x)}</b><small>${d.cal ? 'з Google Календаря' : d.rest ? 'сюди справ не ставлю' : d.d + ' хв' + (d.priv ? ' · бачите лише ви' : '')}${d.bell ? ' · нагадаю за 15 хв' : ''}</small></div>
        ${d.rest ? '' : `<button class="ico" data-bell="${S.day.indexOf(d)}" aria-pressed="${!!d.bell}" aria-label="Нагадати про «${esc(d.x)}»"><svg width="18" height="18" viewBox="0 0 24 24" fill="${d.bell ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg></button>`}
        ${d.own ? `<button class="ico" data-done="${S.day.indexOf(d)}" aria-pressed="${!!d.done}" aria-label="Зроблено: ${esc(d.x)}"><span class="box">${d.done ? '✓' : ''}</span></button>` : ''}</div>`).join('')}</div>
      ${left.length > 3 ? `<div class="note">Собі сьогодні ${left.length} справи. Зазвичай реально три. <button class="lnk" data-act="evening">Розібрати зайве</button></div>` : ''}
      ${mic}
      <button class="btn wide press" data-act="evening">Підсумок дня</button>`;
  }

  function evening() {
    const done = S.day.filter((d) => d.own && d.done), left = S.day.filter((d) => d.own && !d.done), closed = S.handed.filter((h) => h.status === 'done').length;
    const c = (n, t) => `<div><span class="mono big">${n}</span><small>${t}</small></div>`;
    return `<button class="back" data-act="back">‹ Мій день</button><h1 class="h1">Що сьогодні вдалося</h1>
      <div class="counts">${c(done.length, 'зробили ви')}${c(closed, 'закрили люди й агенти')}${c(S.stats.auto + S.stats.drop, 'автоматизовано й прибрано')}</div>
      ${done.map((d) => `<div class="mini"><span class="grow"><b>✓ ${esc(d.x)}</b></span></div>`).join('')}
      ${left.length ? `<span class="label">Не встигли, і це нормально</span>` : '<p class="date">Відкритих справ на сьогодні немає.</p>'}
      ${left.map((d) => `<div class="card flat"><b>${esc(d.x)}</b><div class="actions three"><button class="btn press" data-eve="tomorrow:${S.day.indexOf(d)}">На завтра</button>${d.priv || (d.card && d.card.kind === 'people') ? '' : `<button class="btn press" data-eve="give:${S.day.indexOf(d)}">Віддати</button>`}<button class="btn press" data-eve="drop:${S.day.indexOf(d)}">Прибрати</button></div></div>`).join('')}
      <p class="date" style="text-align:center">Лише рахунки. Години не вигадую.</p>`;
  }

  function handed() {
    if (S.thread) return thread(S.handed.find((h) => h.id === S.thread));
    const row = (h) => `<button class="mini" data-open="${h.id}"><span class="grow"><b>${esc(h.task)}</b><small>${esc(h.agent ? agentName(h.who) + ' · агент' : h.who)} · ${esc(h.log[h.log.length - 1][1]).slice(0, 46)}</small></span><span class="status ${ST[h.status][1]}">${ST[h.status][0]}</span></button>`;
    const grp = (t, a) => (a.length ? `<span class="label">${t}</span>${a.map(row).join('')}` : '');
    const need = S.handed.filter((h) => h.status === 'silent' || h.status === 'ask');
    const go = S.handed.filter((h) => !need.includes(h) && !shut(h));
    return `<h1 class="h1">Передано</h1><p class="date" style="margin:0">Люди й агенти в одному списку. Статус справ, а не людей.</p>
      ${grp('Потрібні ви', need)}${grp('Рухається', go)}${grp('Закрито', S.handed.filter(shut))}`;
  }

  function thread(h) {
    const p = V.people[h.who];
    const act = {
      ask: `<div class="actions half"><button class="btn primary press" data-act="answer">Фіксовані 3%</button><button class="btn press" data-act="answer2">Обговорімо</button></div>`,
      silent: `<div class="actions half"><button class="btn primary press" data-act="remind">Нагадати від мене</button><button class="btn press" data-act="reclaim">Забрати назад</button></div>`,
      queued: `<div class="actions half"><button class="btn primary press" data-act="reclaim">Забрати назад</button><button class="btn press" data-act="back">Хай чекає 16:00</button></div>`,
      review: `<button class="btn primary wide press" data-tab="approve">Переглянути чернетку</button>`,
    }[h.status] || '';
    return `<button class="back" data-act="back">‹ Передано</button>
      <h1 class="h1" style="font-size:26px;line-height:1.2">${esc(h.task)}</h1>
      <div class="row-between"><span>${esc(h.agent ? agentName(h.who) + ' · агент' : h.who + (p ? ' · ' + p.role : ''))}</span><span class="status ${ST[h.status][1]}">${ST[h.status][0]}</span></div>
      <div class="timeline">${h.log.map(([t, x]) => `<div class="tl"><span class="t">${t}</span><span class="dot ${/^Питання|не відкрито/.test(x) ? 'ask' : ''}"></span><span>${esc(x)}</span></div>`).join('')}
        ${!shut(h) ? `<div class="tl"><span class="t">—</span><span class="dot todo"></span><span style="color:var(--muted)">Готово, коли ${esc(h.agent ? 'ви погодили чернетку' : h.sop.done)}</span></div>` : ''}</div>
      ${act}
      ${h.status === 'done' && h.repeat ? `<div class="note">Ця справа повторюється. <button class="lnk" data-act="repeat">Зробити рецептом</button></div>` : ''}
      ${h.sop ? `<details class="card flat"><summary><b>Інструкція, яку отримала людина</b></summary>${sopHTML(h.sop)}</details>` : ''}
      <p class="date" style="text-align:center">${h.agent ? 'Агент готує лише чернетку.' : 'Поза зміною повідомлень немає. Оцінок людей теж.'}</p>`;
  }

  function approve() {
    const a = S.approvals, one = (x) => `<article class="card enter" data-card="${x.id}">
        <div class="row-between"><span class="chip ${x.src === 'агент' ? 'accent' : ''}">${x.src}</span><span class="date">${esc(x.due)}</span></div>
        <div class="fields"><div class="full"><div class="k">Хто</div><div class="v">${esc(x.from)}</div></div><div class="full"><div class="k">Що</div><div style="font-size:15px;padding-top:2px">${esc(x.what)}</div></div>
        ${x.sum ? `<div class="full sum"><span class="k">Сума</span><span class="mono">${x.sum}</span></div>` : ''}</div>
        ${x.risk ? `<div class="risk">▲ ${esc(x.risk)}</div>` : ''}
        ${x.draft ? `<textarea class="draft" id="draft-${x.id}" aria-label="Чернетка агента, можна правити" rows="5">${esc(x.draft)}</textarea>` : ''}
        ${x.why ? `<p class="date" style="margin:0"><b>Чому вам:</b> ${esc(x.why)}</p>` : ''}
        <div class="actions half"><button class="btn primary press" data-ok="${x.id}">Погодити</button><button class="btn press" data-no="${x.id}">Відхилити…</button></div></article>`;
    return `<h1 class="h1">Погодити</h1>${a.length ? a.map(one).join('') : '<div class="note">Важливого на погодження немає.</div>'}
      ${S.batch ? `<div class="card flat"><div class="row-between"><b style="font-size:14px">Дрібне · 4 запити</b><span class="mono">612,40 €</span></div><small class="date">кожен до 300 € · спершу список, потім підтвердження</small><button class="btn wide press" data-act="batch">Переглянути й погодити</button></div>` : ''}
      <div class="note"><b>Заступниця на 2–9 грудня:</b> Олена погоджує до 1.000,00 €. Ви бачите кожне її рішення в журналі.</div>`;
  }

  function connect() {
    const sw = (kind, x, sub) => `<div class="mini"><span class="grow"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span><button class="sw" role="switch" aria-checked="${x.on}" data-sw="${kind}:${x.id}" aria-label="${esc(x.name)}"><i></i></button></div>`;
    return `<button class="back" data-act="back">‹ Назад</button><h1 class="h1">Підключення й рецепти</h1>
      <p class="date" style="margin:0">У макеті перемикачі показують задум. Справжніх підключень тут немає.</p>
      <span class="label">Агенти: лише чернетки, далі ваше погодження</span>${V.agents.map((a) => sw('agents', a, a.can)).join('')}
      <div class="note">Gemini Tasks, ChatGPT Dots, Claude Duet: у документації (листопад 2026) способу доручити їм справу зі стороннього застосунку ми не знайшли. Зате вони самі викликають конектори. План: зробити Вільно таким конектором через MCP. У ЄС перші два для приватних тарифів поки недоступні.</div>
      <form class="add" data-form="agent"><input id="newagent" name="n" maxlength="40" placeholder="Назва вашого агента" aria-label="Назва вашого агента" autocomplete="off"><button class="btn press">Додати</button></form>
      <span class="label">Програми: мінімум прав</span>${V.apps.map((a) => sw('apps', a, a.right)).join('')}
      <span class="label">Рецепти для ресторану</span>${V.recipes.map((r) => sw('recipes', r, r.text)).join('')}
      <div class="note"><b>Здоров’я і звички</b> (дієта, спорт, медитація): пізніший етап. Лише для вас, окремо від роботи, з явною згодою, без доступу команди.</div>`;
  }
  return { brief, day, evening, handed, approve, connect, plural };
};
