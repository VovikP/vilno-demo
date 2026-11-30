// Вільно — screens as HTML strings. State lives in proto-app.js.
V.views = (S) => {
  const I = V.ico;
  const esc = V.esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = V.hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ST = { hold: ['5 с', ''], queued: ['чекає зміни', ''], sent: ['надіслано', ''], read: ['прочитано', 'read'], taken: ['взято', 'read'], ask: ['питання', 'ask'], silent: ['не відкрито', 'ask'], work: ['працює', 'read'], review: ['на погодженні', 'ask'], done: ['готово', 'done'], no: ['відхилено', ''] };
  const shut = (h) => h.status === 'done' || h.status === 'no';
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const agentName = V.agentName = (id) => (V.agents.find((a) => a.id === id) || { name: id }).name;
  const face = (who, agent) => `<span class="face${agent ? ' bot' : ''}" aria-hidden="true">${agent ? I('agent', 19) : esc(who.charAt(0))}</span>`;
  const status = (h) => `<span class="status ${ST[h.status][1]}">${ST[h.status][0]}</span>`;
  const head = (title, sub, help) => `<header class="head"><div class="grow"><h1 class="h1">${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div>
    ${help ? `<button class="round press" data-act="help" aria-label="Як це працює">${I('help')}</button>` : ''}<button class="round press" data-act="connect" aria-label="Підключення й рецепти">${I('tune')}</button></header>`;
  const back = (t) => `<button class="back press" data-act="back">${I('back', 18)}${t}</button>`;

  const sopHTML = V.sopHTML = (s) => `<dl class="sop"><dt>Навіщо</dt><dd>${esc(s.why)}</dd><dt>Кроки</dt><dd><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></dd><dt>Пишіть мені, якщо</dt><dd>${esc(s.ask)}</dd><dt>Готово, коли</dt><dd>${esc(s.done)}</dd></dl>`;

  // the suggested move is the one big button; every other move is a labelled icon under it
  const ADV = { person: ['people', (c) => `Віддати ${(V.people[c.who] || {}).dat || ''}`, 'give'], agent: ['agent', (c) => `Віддати агенту ${agentName(c.who)}`, 'agent'], auto: ['auto', () => 'Зробити рецептом', 'auto'], people: ['me', () => 'Поставити в мій день', 'self'], own: ['me', () => 'Поставити в мій день', 'self'] };
  const act = (ic, t, a) => `<button class="act press" data-act="${a}"><span>${I(ic)}</span>${t}</button>`;
  const card = (c) => {
    const [ic, text, a] = ADV[c.kind], mine = c.kind === 'people' || c.kind === 'own';
    return `<div class="stack n${Math.min(S.queue.length, 3)}"><article class="card enter" data-card="${c.id}">
      ${c.chips.length ? `<div class="chips">${c.chips.map(([t, k]) => `<span class="chip ${k}">${esc(t)}</span>`).join('')}</div>` : ''}
      <h2 class="title">${esc(c.title)}</h2>
      <div class="meta"><span>${esc(c.meta)}</span>${c.amount ? `<span class="mono">${esc(c.amount)}</span>` : ''}</div>
      <div class="suggest">${c.kind === 'person' && c.who ? face(c.who) : `<span class="face bot" aria-hidden="true">${I(ic, 19)}</span>`}<p><b>Порада.</b> ${esc(c.suggest)}</p></div>
      <button class="btn primary wide press" data-act="${a}">${I(ic, 20)}<span>${esc(text(c))}</span></button>
      <div class="acts" aria-label="Інший варіант">${mine ? '' : act('me', 'Собі', 'self')}${c.kind === 'people' ? '' : act('people', 'Людині', 'pickwho') + act('agent', 'Агенту', 'pickauto')}${act('later', 'Пізніше', 'later')}${act('drop', 'Прибрати', 'pickdrop')}</div>
    </article></div>`;
  };

  function brief() {
    const q = S.queue, moving = S.handed.filter((h) => !shut(h)).length;
    const mv = `${moving} ${plural(moving, 'справа рухається', 'справи рухаються', 'справ рухаються')} без вас`;
    if (!q.length) return `${head('Понеділок', '30 листопада', true)}<div class="empty"><span class="bigic">${I('check', 34)}</span><p class="brief">Усе розібрано</p><p class="lead">${mv}. Якщо ще щось висить, додайте, і я розкладу.</p><button class="btn primary press" data-act="capture">${I('plus', 20)}<span>Додати справи</span></button><button class="btn soft press" data-tab="day">Відкрити мій день</button></div>`;
    return `${head(`${q.length} ${plural(q.length, 'рішення', 'рішення', 'рішень')}`, `${mv}`, true)}
      ${card(q[0])}
      ${q.length > 1 ? `<div class="group"><h2 class="label">Далі</h2><div class="list">${q.slice(1, 5).map((c) => `<button class="mini" data-front="${c.id}"><span class="face bot" aria-hidden="true">${I(ADV[c.kind][0], 19)}</span><span class="grow"><b>${esc(c.title)}</b><small>${esc(c.meta)}</small></span>${I('next', 18)}</button>`).join('')}</div></div>` : ''}`;
  }

  function day() {
    const f = S.filter, rows = S.day.filter((d) => f === 'all' || d.rest || (f === 'priv') === !!d.priv).sort((a, b) => a.t - b.t);
    const left = S.day.filter((d) => d.own && !d.done);
    const seg = (k, t) => `<button class="seg" data-filter="${k}" aria-pressed="${f === k}">${t}</button>`;
    return `${head('Мій день', `Понеділок, 30 листопада. ${left.length ? `${left.length} ${plural(left.length, 'ваша справа', 'ваші справи', 'ваших справ')}.` : 'Ваші справи зроблено.'}`)}
      <div class="segs" role="group" aria-label="Що показати">${seg('all', 'Усе')}${seg('work', 'Робота')}${seg('priv', 'Особисте')}</div>
      <div class="tlday">${rows.map((d) => `<div class="slot ${d.cal ? 'cal' : d.rest ? 'rest' : 'own'}${d.done ? ' isdone' : ''}">
        <span class="t">${hm(d.t)}</span><div class="grow"><b>${esc(d.x)}</b><small>${d.cal ? 'з календаря' : d.rest ? 'сюди справ не ставлю' : d.d + ' хв' + (d.priv ? ' · бачите лише ви' : '')}${d.bell ? ' · нагадаю за 15 хв' : ''}</small></div>
        ${d.rest ? `<span class="ico still">${I('cup', 20)}</span>` : `<button class="ico bell" data-bell="${S.day.indexOf(d)}" aria-pressed="${!!d.bell}" aria-label="Нагадати про «${esc(d.x)}»">${I('bell', 20)}</button>`}
        ${d.own ? `<button class="ico" data-done="${S.day.indexOf(d)}" aria-pressed="${!!d.done}" aria-label="Зроблено: ${esc(d.x)}"><span class="box">${d.done ? I('check', 16) : ''}</span></button>` : ''}</div>`).join('')}</div>
      ${left.length > 3 ? `<div class="note">Собі сьогодні ${left.length} ${plural(left.length, 'справа', 'справи', 'справ')}. Зазвичай реально три. <button class="lnk" data-act="evening">Розібрати зайве</button></div>` : ''}
      <button class="btn soft wide press" data-act="evening">${I('moon', 20)}<span>Підсумок дня</span></button>`;
  }

  function evening() {
    const done = S.day.filter((d) => d.own && d.done), left = S.day.filter((d) => d.own && !d.done), closed = S.handed.filter((h) => h.status === 'done').length;
    const c = (n, t) => `<div><span class="mono big">${n}</span><small>${t}</small></div>`;
    const b = (k, d, t, ic) => `<button class="act press" data-eve="${k}:${S.day.indexOf(d)}"><span>${I(ic)}</span>${t}</button>`;
    return `${back('Мій день')}<h1 class="h1">Що сьогодні вдалося</h1>
      <div class="counts">${c(done.length, 'зробили ви')}${c(closed, 'закрили люди й агенти')}${c(S.stats.auto + S.stats.drop, 'автомат або прибрано')}</div>
      ${done.length ? `<div class="list">${done.map((d) => `<div class="mini"><span class="face ok" aria-hidden="true">${I('check', 18)}</span><span class="grow"><b>${esc(d.x)}</b></span></div>`).join('')}</div>` : ''}
      ${left.length ? `<h2 class="label">Не встигли, і це нормально</h2>` : '<p class="lead">Відкритих справ на сьогодні немає.</p>'}
      ${left.map((d) => `<div class="card flat"><b>${esc(d.x)}</b><div class="acts">${b('tomorrow', d, 'На завтра', 'later')}${d.priv || (d.card && d.card.kind === 'people') ? '' : b('give', d, 'Віддати', 'people')}${b('drop', d, 'Прибрати', 'drop')}</div></div>`).join('')}
      <p class="date mid">Лише рахунки. Години не вигадую.</p>`;
  }

  function handed() {
    if (S.thread) return thread(S.handed.find((h) => h.id === S.thread));
    const row = (h) => `<button class="mini" data-open="${h.id}">${face(h.who, h.agent)}<span class="grow"><b>${esc(h.task)}</b><small>${esc(h.agent ? agentName(h.who) + ', агент' : h.who)}</small>${status(h)}</span>${I('next', 18)}</button>`;
    const grp = (t, a) => (a.length ? `<div class="group"><h2 class="label">${t}</h2><div class="list">${a.map(row).join('')}</div></div>` : '');
    const need = S.handed.filter((h) => h.status === 'silent' || h.status === 'ask');
    const go = S.handed.filter((h) => !need.includes(h) && !shut(h));
    return `${head('Передано', 'Бачите, де справа зараз. Людей не оцінюємо.')}
      ${S.handed.length ? '' : '<div class="empty"><p class="lead">Тут зʼявиться все, що ви віддали людям або агентам.</p></div>'}
      ${grp('Потрібні ви', need)}${grp('Рухається', go)}${grp('Закрито', S.handed.filter(shut))}`;
  }

  function thread(h) {
    const p = V.people[h.who];
    const two = (a, t, ic, a2, t2, ic2) => `<div class="pair"><button class="btn primary press" data-act="${a}">${I(ic, 20)}<span>${t}</span></button><button class="btn soft press" data-act="${a2}">${I(ic2, 20)}<span>${t2}</span></button></div>`;
    const act2 = {
      ask: two('answer', 'Фіксовані 3%', 'check', 'answer2', 'Обговорімо', 'people'),
      silent: two('remind', 'Нагадати', 'bell', 'reclaim', 'Забрати', 'undo'),
      queued: two('back', 'Хай чекає', 'later', 'reclaim', 'Забрати', 'undo'),
      review: `<button class="btn primary wide press" data-tab="approve">${I('approve', 20)}<span>Переглянути чернетку</span></button>`,
    }[h.status] || '';
    return `${back('Передано')}
      <h1 class="h1 sub">${esc(h.task)}</h1>
      <div class="who">${face(h.who, h.agent)}<span class="grow"><b>${esc(h.agent ? agentName(h.who) : h.who)}</b><small>${h.agent ? 'агент, готує лише чернетку' : p ? p.role : ''}</small></span>${status(h)}</div>
      ${act2}
      <div class="timeline">${h.log.map(([t, x]) => `<div class="tl"><span class="dot ${/^Питання|не відкрито/.test(x) ? 'ask' : ''}"></span><span>${esc(x)}</span><span class="t">${t}</span></div>`).join('')}
        ${!shut(h) ? `<div class="tl"><span class="dot todo"></span><span class="dim">Готово, коли ${esc(h.agent ? 'ви погодили чернетку' : h.sop.done)}</span></div>` : ''}</div>
      ${h.status === 'done' && h.repeat ? `<div class="note">Ця справа повторюється. <button class="lnk" data-act="repeat">Зробити рецептом</button></div>` : ''}
      ${h.sop ? `<details class="card flat"><summary><b>Інструкція для людини</b>${I('next', 18)}</summary>${sopHTML(h.sop)}</details>` : ''}
      <p class="date mid">${h.agent ? 'Без вашого погодження нічого не надсилається.' : 'Поза зміною повідомлень немає.'}</p>`;
  }

  function approve() {
    const a = S.approvals, one = (x) => `<article class="card enter" data-card="${x.id}">
        <div class="who">${face(x.from, x.src === 'агент')}<span class="grow"><b>${esc(x.from)}</b><small>${x.src === 'агент' ? 'чернетка агента' : 'просить погодити'} · ${esc(x.due)}</small></span></div>
        <p class="what">${esc(x.what)}</p>
        ${x.sum ? `<div class="sum mono">${x.sum}</div>` : ''}
        ${x.risk ? `<div class="risk">${I('warn', 18)}<span>${esc(x.risk)}</span></div>` : ''}
        ${x.draft ? `<textarea class="draft" id="draft-${x.id}" aria-label="Чернетка агента, можна правити" rows="5">${esc(x.draft)}</textarea>` : ''}
        ${x.why ? `<p class="date"><b>Чому вам:</b> ${esc(x.why)}</p>` : ''}
        <div class="pair"><button class="btn primary press" data-ok="${x.id}">${I('check', 20)}<span>Погодити</span></button><button class="btn soft press" data-no="${x.id}">${I('close', 20)}<span>Відхилити</span></button></div></article>`;
    const n = a.length + (S.batch ? 1 : 0);
    return `${head('Погодити', n ? 'Люди й агенти просять ваше «так».' : '')}
      ${n ? '' : `<div class="empty"><span class="bigic">${I('check', 34)}</span><p class="brief">Усе погоджено</p></div>`}${a.map(one).join('')}
      ${S.batch ? `<div class="card"><div class="row-between"><b>Дрібне, 4 запити</b><span class="mono">612,40 €</span></div><p class="date">Кожен до 300 €. Спершу побачите список.</p><button class="btn soft wide press" data-act="batch">Переглянути</button></div>` : ''}
      <div class="note"><b>Заступниця на 2–9 грудня:</b> Олена погоджує до 1.000,00 €. Ви бачите кожне її рішення.</div>`;
  }

  function connect() {
    const sw = (kind, x, sub) => `<div class="mini"><span class="grow"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span><button class="sw" role="switch" aria-checked="${x.on}" data-sw="${kind}:${x.id}" aria-label="${esc(x.name)}"><i></i></button></div>`;
    const grp = (t, inner) => `<div class="group"><h2 class="label">${t}</h2><div class="list">${inner}</div></div>`;
    return `${back('Назад')}<h1 class="h1">Підключення й рецепти</h1>
      <p class="lead">У макеті перемикачі показують задум. Справжніх підключень тут немає.</p>
      ${grp('Агенти: лише чернетки', V.agents.map((a) => sw('agents', a, a.can)).join(''))}
      <form class="add" data-form="agent"><input id="newagent" name="n" maxlength="40" placeholder="Назва вашого агента" aria-label="Назва вашого агента" autocomplete="off"><button class="btn soft press">Додати</button></form>
      <div class="note">Gemini Tasks, ChatGPT Dots, Claude Duet: у документації (листопад 2026) способу доручити їм справу зі стороннього застосунку ми не знайшли. Зате вони самі викликають конектори. План: зробити Вільно таким конектором через MCP. У ЄС перші два для приватних тарифів поки недоступні.</div>
      ${grp('Програми: мінімум прав', V.apps.map((a) => sw('apps', a, a.right)).join(''))}
      ${grp('Рецепти для ресторану', V.recipes.map((r) => sw('recipes', r, r.text)).join(''))}
      <div class="note"><b>Здоров’я і звички</b> (дієта, спорт, медитація): пізніший етап. Лише для вас, окремо від роботи, з явною згодою, без доступу команди.</div>`;
  }
  return { brief, day, evening, handed, approve, connect, plural };
};
