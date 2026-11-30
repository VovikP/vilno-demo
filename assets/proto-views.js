// Вільно — screens as HTML strings. State lives in proto-app.js.
V.views = (S) => {
  const I = V.ico;
  const esc = V.esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = V.hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ST = { hold: ['за 5 секунд', ''], queued: ['чекає зміни', ''], sent: ['надіслано', ''], read: ['прочитано', 'read'], taken: ['у роботі', 'read'], ask: ['питання до вас', 'ask'], silent: ['не відкрито', 'ask'], work: ['готує чернетку', 'read'], review: ['чекає вашого «так»', 'ask'], done: ['готово', 'done'], no: ['відхилено', ''] };
  const shut = (h) => h.status === 'done' || h.status === 'no';
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const agentName = V.agentName = (id) => (V.agents.find((a) => a.id === id) || { name: id }).name;
  const face = (who, agent) => `<span class="face${agent ? ' bot' : ''}" aria-hidden="true">${agent ? I('agent', 19) : esc(who.charAt(0))}</span>`;
  const status = (h) => `<span class="status ${ST[h.status][1]}">${ST[h.status][0]}</span>`;
  const head = (title, sub, big) => `<header class="head${big ? ' big' : ''}"><div class="row-between"><span class="over">${big ? 'Понеділок, 30 листопада' : 'Вільно'}</span><button class="round press" data-act="connect" aria-label="Налаштування">${I('tune')}</button></div><h1 class="h1">${title}</h1><p class="lead">${sub}</p></header>`;
  const back = (t) => `<button class="back press" data-act="back">${I('back', 18)}${t}</button>`;
  const grp = (t, inner) => `<section class="group"><h2 class="label">${t}</h2><div class="list">${inner}</div></section>`;

  const sopHTML = V.sopHTML = (s) => `<dl class="sop"><dt>Навіщо</dt><dd>${esc(s.why)}</dd><dt>Кроки</dt><dd><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></dd><dt>Пишіть, якщо</dt><dd>${esc(s.ask)}</dd><dt>Готово, коли</dt><dd>${esc(s.done)}</dd></dl>`;

  const ADV = { person: (c) => [`Віддати ${(V.people[c.who] || {}).dat || ''}`, 'give'], agent: (c) => [`Віддати агенту ${agentName(c.who)}`, 'agent'], auto: () => ['Зробити рецептом', 'auto'], people: () => ['Поставити на середу', 'wed'], own: () => ['Поставити в мій день', 'self'], approve: (c) => [c.many ? 'Погодити всі чотири' : 'Погодити', 'ok'] };
  const advice = V.advice = (c) => (c.kind === 'people' && c.id !== 'chef' ? ['Поставити в мій день', 'self'] : ADV[c.kind](c));
  const proof = (p, doc) => `<div class="proof"><div class="row-between"><h3>${esc(p.title)}</h3>${doc ? `<button class="docpill press" data-act="doc">${I('doc', 18)}Документ</button>` : ''}</div><dl>${p.rows.map(([k, v, w]) => `<div class="${w || ''}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`;
  const card = (c) => {
    const [text, a] = advice(c);
    return `<article class="card enter" data-card="${esc(c.id)}">
      <p class="kicker"><span>${esc(c.tag || c.meta || 'Справа')}</span>${c.due ? `<b>${esc(c.due)}</b>` : ''}</p>
      <h2 class="title">${esc(c.title)}</h2>
      ${c.amount ? `<p class="sum">${esc(c.amount)}${c.per ? `<small>${esc(c.per)}</small>` : ''}</p>` : ''}
      ${c.proof ? proof(c.proof, c.doc) : ''}
      ${c.draft ? `<label class="fld">Чернетка, можна правити<textarea class="draft" data-draft="${esc(c.id)}" rows="5">${esc(c.draft)}</textarea></label>` : ''}
      <p class="suggest"><b>Порада.</b> ${esc(c.suggest)}</p>
      <div class="deck"><button class="btn primary press" data-act="${a}">${esc(text)}</button><button class="btn line press" data-act="other">Інакше</button><button class="btn line press" data-act="later">Пізніше</button></div>
    </article>`;
  };

  function brief() {
    const q = S.queue, moving = S.handed.filter((h) => !shut(h)).length;
    const mv = moving ? `${moving} ${plural(moving, 'справа рухається', 'справи рухаються', 'справ рухаються')} без вас` : 'Нічого не висить на інших';
    const late = S.later.length ? `<button class="mini solo" data-act="wake"><span class="face bot" aria-hidden="true">${I('later', 19)}</span><span class="grow"><b>Завтра зранку: ${S.later.length}</b><small>Натисніть, щоб повернути зараз</small></span>${I('undo', 18)}</button>` : '';
    if (!q.length) return `<div class="free"><div class="row-between"><span class="over">Понеділок, 30 листопада</span><button class="round press" data-act="connect" aria-label="Налаштування">${I('tune')}</button></div><div class="free-t"><h1>Вільно.</h1><p>${S.later.length ? 'На сьогодні все.' : 'Усе вирішено.'} ${mv}.</p><button class="btn bone press" data-act="capture">Сказати, що ще на голові</button>${S.later.length ? `<button class="btn ghost press" data-act="wake">Повернути відкладене: ${S.later.length}</button>` : ''}</div></div>`;
    return `${head(`${q.length} ${plural(q.length, 'рішення', 'рішення', 'рішень')}`, `${mv}.`, true)}
      <div class="now">${card(q[0])}</div>
      ${q.length > 1 || late ? `<div class="next">${q.length > 1 ? grp('Далі', q.slice(1).map((c) => `<button class="mini" data-front="${esc(c.id)}"><span class="grow"><b>${esc(c.title)}</b><small>${esc(c.tag || c.meta)}${c.due ? ', ' + esc(c.due) : ''}</small></span>${c.amount ? `<span class="mono">${esc(c.amount)}</span>` : ''}${I('next', 18)}</button>`).join('')) : ''}${late}</div>` : ''}`;
  }

  function day() {
    const f = S.filter, rows = S.day.filter((d) => f === 'all' || d.rest || (f === 'priv') === !!d.priv).sort((a, b) => a.t - b.t);
    const left = S.day.filter((d) => d.own && !d.done);
    const seg = (k, t) => `<button class="seg" data-filter="${k}" aria-pressed="${f === k}">${t}</button>`;
    return `${head('Мій день', left.length ? `${left.length} ${plural(left.length, 'справа лишилась', 'справи лишились', 'справ лишилось')} за вами.` : 'Ваші справи зроблено.')}
      <div class="segs" role="group" aria-label="Що показати">${seg('all', 'Усе')}${seg('work', 'Робота')}${seg('priv', 'Особисте')}</div>
      <div class="tlday">${rows.map((d) => `<div class="slot ${d.cal ? 'cal' : d.rest ? 'rest' : 'own'}${d.done ? ' isdone' : ''}">
        <span class="t">${hm(d.t)}<small>${hm(d.t + d.d)}</small></span><div class="grow"><b>${esc(d.x)}</b><small>${d.cal ? 'з календаря' : d.rest ? 'сюди справ не ставлю' : 'ваша справа'}${d.priv ? ', бачите лише ви' : ''}${d.bell ? ', нагадаю за 15 хв' : ''}</small></div>
        ${d.rest ? '' : `<button class="ico bell" data-bell="${S.day.indexOf(d)}" aria-pressed="${!!d.bell}" aria-label="Нагадати про «${esc(d.x)}»">${I('bell', 20)}</button>`}
        ${d.own ? `<button class="ico" data-done="${S.day.indexOf(d)}" aria-pressed="${!!d.done}" aria-label="Зроблено: ${esc(d.x)}"><span class="box">${d.done ? I('check', 16) : ''}</span></button>` : ''}</div>`).join('')}</div>
      ${left.length > 3 ? `<div class="note">Собі сьогодні ${left.length} ${plural(left.length, 'справа', 'справи', 'справ')}. Зазвичай реально три. <button class="lnk" data-act="evening">Розібрати зайве</button></div>` : ''}
      <button class="btn line wide press" data-act="evening">Підсумок дня</button>`;
  }

  function evening() {
    const done = S.day.filter((d) => d.own && d.done), left = S.day.filter((d) => d.own && !d.done), closed = S.handed.filter((h) => h.status === 'done').length;
    const c = (n, t) => `<div><span class="big">${n}</span><small>${t}</small></div>`;
    const b = (k, d, t) => `<button class="btn line press" data-eve="${k}:${S.day.indexOf(d)}">${t}</button>`;
    return `${back('Мій день')}<h1 class="h1">Що сьогодні вдалося</h1>
      <div class="counts">${c(done.length, 'зробили ви')}${c(closed, 'закрили люди й агенти')}${c(S.stats.auto + S.stats.drop, 'автомат або прибрано')}</div>
      ${done.length ? grp('Зроблено', done.map((d) => `<div class="mini"><span class="grow"><b>${esc(d.x)}</b></span>${I('check', 18)}</div>`).join('')) : ''}
      ${left.length ? '<h2 class="label">Не встигли, і це нормально</h2>' : '<p class="date">Відкритих справ на сьогодні немає.</p>'}
      ${left.map((d) => `<div class="card flat"><b>${esc(d.x)}</b><div class="trio">${b('tomorrow', d, 'Завтра')}${d.priv || (d.card && d.card.kind === 'people') ? '' : b('give', d, 'Віддати')}${b('drop', d, 'Прибрати')}</div></div>`).join('')}`;
  }

  function handed() {
    if (S.thread) return thread(S.handed.find((h) => h.id === S.thread));
    const row = (h) => `<button class="mini" data-open="${esc(h.id)}">${face(h.who, h.agent)}<span class="grow"><b>${esc(h.task)}</b><small>${esc(h.agent ? agentName(h.who) + ', агент' : h.who)}</small></span>${status(h)}</button>`;
    const g = (t, a) => (a.length ? grp(t, a.map(row).join('')) : '');
    const need = S.handed.filter((h) => ['silent', 'ask', 'review'].includes(h.status)), go = S.handed.filter((h) => !need.includes(h) && !shut(h));
    return `${head('Передано', need.length ? `${need.length} ${plural(need.length, 'справа чекає', 'справи чекають', 'справ чекають')} на вас.` : 'Усе рухається без вас.')}
      ${S.handed.length ? '' : '<p class="date">Тут буде все, що ви віддали людям або агентам.</p>'}
      ${g('Потрібні ви', need)}${g('Рухається', go)}${g('Закрито', S.handed.filter(shut))}`;
  }

  function thread(h) {
    const p = V.people[h.who];
    const pair = (a, t, b, u) => `<div class="pair"><button class="btn primary press" data-act="${a}">${t}</button><button class="btn line press" data-act="${b}">${u}</button></div>`;
    const reply = `<form class="add" data-form="reply"><input name="n" maxlength="160" placeholder="Ваша відповідь" aria-label="Ваша відповідь" autocomplete="off"><button class="btn primary press">Надіслати</button></form>`;
    const act = { ask: (h.card && h.card.id === 'lease' && !h.manual ? pair('answer', 'Фіксовані 3%', 'answer2', 'Обговорімо') : '') + reply, silent: pair('remind', 'Нагадати', 'reclaim', 'Забрати'), queued: pair('back', 'Хай чекає', 'reclaim', 'Забрати'), review: '<button class="btn primary wide press" data-act="review">Відкрити чернетку</button>' }[h.status] || '';
    return `${back('Передано')}
      <h1 class="h1 sub">${esc(h.task)}</h1>
      <div class="who">${face(h.who, h.agent)}<span class="grow"><b>${esc(h.agent ? agentName(h.who) : h.who)}</b><small>${h.agent ? 'агент, готує лише чернетку' : p ? p.role : ''}</small></span>${status(h)}</div>
      <div class="timeline">${h.log.map(([t, x]) => `<div class="tl"><span class="dot ${/^Питання|не відкрито/.test(x) ? 'ask' : ''}"></span><span>${esc(x)}</span><span class="t">${t}</span></div>`).join('')}
        ${!shut(h) ? `<div class="tl"><span class="dot todo"></span><span class="dim">Готово, коли ${esc(h.agent ? 'ви погодили чернетку' : h.sop.done)}</span></div>` : ''}</div>
      ${act}
      ${h.status === 'done' && h.repeat ? '<div class="note">Ця справа повторюється. <button class="lnk" data-act="repeat">Зробити рецептом</button></div>' : ''}
      ${h.sop && !['hold', 'queued'].includes(h.status) ? `<button class="docbtn press" data-act="peer">${I('eye', 20)}<span class="grow">Подивитися очима людини</span>${I('next', 18)}</button>` : ''}
      ${h.sop ? `<details class="card flat"><summary><b>Інструкція</b>${I('next', 18)}</summary>${sopHTML(h.sop)}</details>` : ''}`;
  }

  // what the other person gets; tapping here moves the owner's thread for real
  function peer() {
    const h = S.handed.find((x) => x.id === S.thread), p = V.people[h.who], me = h.log.filter(([, x]) => /^(Взято|Питання|Ви:|Готово)/.test(x));
    return `${back('До керівника')}<p class="date">Так це бачить ${esc(h.who)}. Натисніть за людину, і статус у вас зміниться.</p>
      <div class="chat"><div class="chat-h"><span class="face" aria-hidden="true">В</span><span class="grow"><b>Вільно</b><small>${p ? p.via : ''}, від керівника</small></span></div>
        <div class="bub"><b class="title">${esc(h.task)}</b>${sopHTML(h.sop)}</div>
        ${me.map(([t, x]) => `<div class="bub ${/^Ви:/.test(x) ? '' : 'me'}">${esc(x.replace(/^Ви: /, 'Керівник: '))}<small>${t}</small></div>`).join('')}
        ${h.status === 'done' ? '<p class="date mid">Справу закрито.</p>' : h.asking ? '<form class="add" data-form="ask"><input name="n" maxlength="160" placeholder="Що неясно?" aria-label="Питання до керівника" autocomplete="off"><button class="btn primary press">Надіслати</button></form>' : `<div class="trio">${h.status === 'taken' ? '' : '<button class="btn primary press" data-peer="taken">Беру</button>'}<button class="btn line press" data-peer="ask">Питання</button><button class="btn ${h.status === 'taken' ? 'primary' : 'line'} press" data-peer="done">Готово</button></div>`}
      </div>`;
  }

  function connect() {
    const sw = (kind, x, sub) => `<div class="mini"><span class="grow"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span><button class="sw" role="switch" aria-checked="${x.on}" data-sw="${kind}:${esc(x.id)}" aria-label="${esc(x.name)}"><i></i></button></div>`;
    const th = (k, t) => `<button class="seg" data-theme-set="${k}" aria-pressed="${S.theme === k}">${t}</button>`;
    return `${back('Назад')}<h1 class="h1">Налаштування</h1>
      <section class="group"><h2 class="label">Вигляд</h2><div class="segs" role="group" aria-label="Вигляд">${th('light', 'Світлий')}${th('dark', 'Темний')}${th('auto', 'Як у системі')}</div></section>
      ${grp('Програми, мінімум прав', V.apps.map((a) => sw('apps', a, a.right)).join(''))}
      ${grp('Агенти, лише чернетки', V.agents.map((a) => sw('agents', a, a.can)).join(''))}
      <form class="add" data-form="agent"><input id="newagent" name="n" maxlength="40" placeholder="Назва вашого агента" aria-label="Назва вашого агента" autocomplete="off"><button class="btn line press">Додати</button></form>
      ${grp('Рецепти', V.recipes.map((r) => sw('recipes', r, r.text)).join(''))}
      ${grp('Заступники', '<div class="mini"><span class="grow"><b>Олена, 2–9 грудня</b><small>Погоджує до 1.000,00 €. Ви бачите кожне рішення.</small></span></div>')}
      <div class="note"><b>Що справжнє, а що показове.</b> Голос, ваші справи, інструкції й статуси працюють тут. Люди, агенти й підключення імітовані, нічого не надсилається. Розбір іде за простими правилами, без ШІ. Справи зберігаються лише в цьому браузері. Під час диктування звук може обробляти сервіс вашого браузера (Google, Apple або інший).</div>
      <div class="pair"><button class="btn line press" data-act="help">Як це працює</button><button class="btn line press" data-act="reset">Почати спочатку</button></div>`;
  }
  return { brief, day, evening, handed, peer, connect, plural };
};
