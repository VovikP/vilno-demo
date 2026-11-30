// Вільно — screens as HTML strings. State lives in proto-app.js.
V.views = (S) => {
  const I = V.ico;
  const esc = V.esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = V.hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ST = { hold: ['за 5 секунд', ''], queued: ['чекає зміни', ''], sent: ['надіслано', ''], read: ['прочитано', ''], taken: ['у роботі', ''], ask: ['питає вас', 'hot'], silent: ['не відкрито', 'hot'], work: ['готує чернетку', ''], review: ['чекає на вас', 'hot'], done: ['зроблено', 'off'], no: ['відхилено', 'off'] };
  const shut = (h) => h.status === 'done' || h.status === 'no';
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const agentName = V.agentName = (id) => (V.agents.find((a) => a.id === id) || { name: id }).name;
  // the action: engraved words on glass, a disc of light that answers the finger
  const go = V.go = (t, attr, ic) => `<button class="go" ${attr}><span>${t}</span><i>${I(ic || 'arrow', 24)}</i></button>`;
  const way = (ic, t, a) => `<button class="way" data-act="${a}">${I(ic, 21)}${t}</button>`;
  const back = (t) => `<button class="back" data-act="back">${I('back', 20)}${t}</button>`;
  const photo = (n) => `<div class="photo ${n}" style="background-image:url(assets/mt/${n}.jpg)" aria-hidden="true"></div>`;
  const tools = `<span class="tools"><button class="orb" data-act="lang" aria-label="Мова"><span class="flagnow">${VL.core.LANGS.map((l) => VL.core.flag(l, 26)).join('')}</span></button><button class="orb" data-act="connect" aria-label="Налаштування">${I('tune')}</button></span>`;
  const head = (n, title, sub) => `<header class="head">${photo(n)}<div class="top"><span>Понеділок, 30 листопада</span>${tools}</div><h1>${title}</h1><p>${sub}</p></header>`;
  const grp = (t, inner) => `<section class="group"><h2>${t}</h2>${inner}</section>`;
  const sopHTML = V.sopHTML = (s) => `<dl class="sop"><dt>Навіщо</dt><dd>${esc(s.why)}</dd><dt>Кроки</dt><dd><ol>${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></dd><dt>Пишіть, якщо</dt><dd>${esc(s.ask)}</dd><dt>Готово, коли</dt><dd>${esc(s.done)}</dd></dl>`;

  const ADV = { person: (c) => [`Довірити ${(V.people[c.who] || {}).dat || ''}`, 'give'], agent: (c) => [`Доручити ${agentName(c.who)}`, 'agent'], auto: () => ['Зробити рецептом', 'auto'], people: () => ['Поставити на середу', 'wed'], own: () => ['Поставити в мій день', 'self'], approve: (c) => [c.many ? 'Погодити всі' : 'Погодити', 'ok'] };
  const advice = V.advice = (c) => (c.kind === 'people' && c.id !== 'chef' ? ['Поставити в мій день', 'self'] : ADV[c.kind](c));
  const PH = ['shpytsi', 'green', 'ridge', 'forest', 'slopes'];
  const pic = V.pic = (c) => c.photo || PH[[...String(c.id)].reduce((a, x) => a + x.charCodeAt(0), 0) % 5];
  const facts = (f) => `<dl class="facts n${f.length}">${f.map(([b, s, hot]) => `<div${hot ? ' class="hot"' : ''}><dt>${esc(s)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;

  // the day as an arc of points: lit ones are decided, the bright one is now
  const arc = () => { const n = Math.min(S.total, 13), d = Math.max(0, n - S.queue.length); if (n < 2) return ''; return `<div class="arc" role="img" aria-label="Вирішено ${d} з ${n}">${Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.17 + .66 * (i / (n - 1))); return `<i class="${i < d ? 'on' : i === d ? 'now' : ''}" style="left:${(118 + Math.cos(a) * 128).toFixed(1)}px;top:${(130 + Math.sin(a) * 122).toFixed(1)}px"></i>`; }).join('')}</div>`; };
  const scene = (c) => {
    const [text, a] = advice(c), left = S.queue.length, f = c.facts || [c.amount ? [c.amount, 'сума', 1] : 0].filter(Boolean);
    return `<article class="scene s-${pic(c)}${c.big ? ' mid' : ''}" data-card="${esc(c.id)}">${photo(pic(c))}
      <div class="top"><span>Понеділок</span>${tools}</div>
      <div class="say">${arc()}<p class="kick">${esc(c.tag || 'Справа')}${c.due ? ', ' + esc(c.due) : ''}</p>${c.big ? `<p class="num">${esc(c.big[0])}</p><p class="cap">${esc(c.big[1])}</p>` : ''}
        <h1>${esc(c.say || c.title)}</h1><p class="line">${esc(c.suggest)}</p>
        ${c.draft ? `<textarea class="draft" data-draft="${esc(c.id)}" rows="4" aria-label="Чернетка, можна правити">${esc(c.draft)}</textarea>` : f.length ? facts(f) : ''}
        ${go(esc(text), `data-act="${a}"`)}
        <div class="ways">${way('eye', 'Чому так', 'why')}${way('people', 'Інакше', 'other')}${way('later', 'Пізніше', 'later')}</div></div></article>`;
  };

  function brief() {
    const q = S.queue, moving = S.handed.filter((h) => !shut(h)).length;
    const mv = moving ? `${moving} ${plural(moving, 'справа рухається', 'справи рухаються', 'справ рухаються')} без вас.` : 'Решта рухається сама.';
    if (!q.length) return `<article class="scene free">${photo('dawn')}<div class="top"><span>Понеділок, 30 листопада</span>${tools}</div><div class="say"><h1 data-i="free">Вільно</h1><p class="line">${S.later.length ? 'На сьогодні все.' : 'Усе, що вимагало вас, вирішено.'} ${mv}</p>${go('Сказати ще щось', 'data-act="capture"', 'mic')}${S.later.length ? `<button class="btn" data-act="wake">Повернути відкладене: ${S.later.length}</button>` : ''}</div></article>`;
    const rest = q.slice(1).map((c) => `<button class="row c-${pic(c)}" data-front="${esc(c.id)}"><span class="thumb" style="background-image:url(assets/mt/${pic(c)}.jpg)"></span><span class="grow"><b>${esc(c.say || c.title)}</b><small>${esc(c.tag || c.meta)}${c.due ? ', ' + esc(c.due) : ''}</small></span></button>`).join('');
    const late = S.later.length ? grp('Завтра зранку', `<button class="row" data-act="wake"><span class="thumb lit">${I('undo', 20)}</span><span class="grow"><b>Відкладено: ${S.later.length}</b><small>Натисніть, щоб повернути зараз</small></span></button>`) : '';
    return scene(q[0]) + (rest || late ? `<div class="after">${rest ? grp('Далі', rest) : ''}${late}</div>` : '');
  }

  function day() {
    const f = S.filter, rows = S.day.filter((d) => f === 'all' || d.rest || (f === 'priv') === !!d.priv).sort((a, b) => a.t - b.t);
    const left = S.day.filter((d) => d.own && !d.done), seg = (k, t) => `<button class="seg" data-filter="${k}" aria-pressed="${f === k}">${t}</button>`;
    return `${head('ridge', 'Ваш день', left.length ? `${left.length} ${plural(left.length, 'справа лишилась', 'справи лишились', 'справ лишилось')} за вами.` : 'Ваші справи зроблено.')}
      <div class="body"><div class="segs" role="group" aria-label="Що показати">${seg('all', 'Усе')}${seg('work', 'Робота')}${seg('priv', 'Особисте')}</div>
      <div class="hours">${rows.map((d) => { const i = S.day.indexOf(d); return `<div class="slot ${d.cal ? (d.priv ? 'c-forest' : 'c-ridge') : d.rest ? 'rest' : 'own c-green'}${d.done ? ' isdone' : ''}"><span class="t">${hm(d.t)}</span><div class="grow"><b>${esc(d.x)}</b><small>${d.cal ? 'з календаря' : d.rest ? 'сюди справ не ставлю' : 'ваша справа'}${d.priv ? ', бачите лише ви' : ''}${d.bell ? ', нагадаю за 15 хв' : ''}</small></div>${d.rest ? '' : `<button class="tap" data-bell="${i}" aria-pressed="${!!d.bell}" aria-label="Нагадати про «${esc(d.x)}»">${I('bell', 21)}</button>`}${d.own ? `<button class="tap" data-done="${i}" aria-pressed="${!!d.done}" aria-label="Зроблено: ${esc(d.x)}"><span class="disc">${I('check', 17)}</span></button>` : ''}</div>`; }).join('')}</div>
      ${left.length > 3 ? `<p class="note">Собі сьогодні ${left.length} ${plural(left.length, 'справа', 'справи', 'справ')}. Зазвичай реально три. <button class="lnk" data-act="evening">Розібрати зайве</button></p>` : ''}
      <button class="btn" data-act="evening">${I('moon', 20)}Підсумок дня</button></div>`;
  }

  function evening() {
    const done = S.day.filter((d) => d.own && d.done), left = S.day.filter((d) => d.own && !d.done), closed = S.handed.filter((h) => h.status === 'done').length;
    const b = (k, d, t) => `<button class="btn" data-eve="${k}:${S.day.indexOf(d)}">${t}</button>`;
    return `<div class="body plain">${back('День')}<h1 class="h">Що сьогодні вдалося</h1>${facts([[String(done.length), 'зробили ви', 1], [String(closed), 'закрили інші'], [String(S.stats.auto + S.stats.drop), 'автомат, прибрано']])}
      ${done.length ? grp('Зроблено', done.map((d) => `<div class="row"><span class="thumb lit">${I('check', 20)}</span><span class="grow"><b>${esc(d.x)}</b></span></div>`).join('')) : ''}
      ${left.length ? grp('Не встигли, і це нормально', left.map((d) => `<div class="block"><b class="s">${esc(d.x)}</b><div class="trio">${b('tomorrow', d, 'Завтра')}${d.priv || (d.card && d.card.kind === 'people') ? '' : b('give', d, 'Віддати')}${b('drop', d, 'Прибрати')}</div></div>`).join('')) : '<p class="note">Відкритих справ на сьогодні немає.</p>'}</div>`;
  }

  function handed() {
    if (S.thread) return thread(S.handed.find((h) => h.id === S.thread));
    const row = (h) => `<button class="row ${shut(h) ? 'dim c-slopes' : ['silent', 'ask', 'review'].includes(h.status) ? 'c-green' : 'c-shpytsi'}" data-open="${esc(h.id)}"><span class="grow"><b>${esc(h.task)}</b><small>${esc(h.agent ? agentName(h.who) + ', агент' : h.who)}</small></span><span class="st ${ST[h.status][1]}">${ST[h.status][0]}</span></button>`;
    const g = (t, a) => (a.length ? grp(t, a.map(row).join('')) : '');
    const need = S.handed.filter((h) => ['silent', 'ask', 'review'].includes(h.status)), move = S.handed.filter((h) => !need.includes(h) && !shut(h));
    return `${head('slopes', 'Передано', need.length ? `${need.length} ${plural(need.length, 'справа чекає', 'справи чекають', 'справ чекають')} на вас.` : 'Усе рухається без вас.')}
      <div class="body">${S.handed.length ? '' : '<p class="note">Тут буде все, що ви віддали людям або агентам.</p>'}${g('Потрібні ви', need)}${g('Рухається', move)}${g('Закрито', S.handed.filter(shut))}</div>`;
  }

  function thread(h) {
    const p = V.people[h.who], form = `<form class="ask" data-form="reply"><input name="n" maxlength="160" placeholder="Ваша відповідь" aria-label="Ваша відповідь" autocomplete="off"><button class="orb lit" aria-label="Надіслати">${I('send')}</button></form>`;
    const act = { ask: (h.card && h.card.id === 'lease' && !h.manual ? go('Фіксовані 3%', 'data-act="answer"', 'check') + '<button class="btn" data-act="answer2">Обговорімо голосом</button>' : '') + form, silent: go('Нагадати', 'data-act="remind"', 'bell') + '<button class="btn" data-act="reclaim">Забрати назад</button>', queued: '<button class="btn" data-act="reclaim">Забрати назад</button>', review: go('Прочитати чернетку', 'data-act="review"') }[h.status] || '';
    return `<div class="body plain">${back('Передано')}<h1 class="h">${esc(h.task)}</h1><p class="who">${esc(h.agent ? agentName(h.who) + ', агент' : h.who + (p ? ', ' + p.role : ''))}<span class="st ${ST[h.status][1]}">${ST[h.status][0]}</span></p>
      <div class="line-t">${h.log.map(([t, x]) => `<div class="${/^Питання|не відкрито/.test(x) ? 'hot' : ''}"><span class="t">${t}</span><span>${esc(x)}</span></div>`).join('')}${!shut(h) ? `<div class="dim"><span class="t"></span><span>Готово, коли ${esc(h.agent ? 'ви погодили чернетку' : h.sop.done)}</span></div>` : ''}</div>
      ${act}${h.status === 'done' && h.repeat ? go('Зробити рецептом', 'data-act="repeat"', 'auto') : ''}
      ${h.sop && !['hold', 'queued'].includes(h.status) ? `<button class="btn" data-act="peer">${I('eye', 20)}Подивитися очима людини</button>` : ''}
      ${h.sop ? `<details class="block"><summary>Інструкція${I('next', 20)}</summary>${sopHTML(h.sop)}</details>` : ''}</div>`;
  }

  // what the other person gets; tapping here moves the owner's thread for real
  function peer() {
    const h = S.handed.find((x) => x.id === S.thread), p = V.people[h.who], me = h.log.filter(([, x]) => /^(Взято|Питання|Ви:|Готово)/.test(x));
    return `<div class="body plain">${back('До керівника')}<p class="note">Так це бачить ${esc(h.who)}. Натисніть за людину, і статус у вас зміниться.</p><div class="chat"><p class="from">Вільно${p ? ', ' + p.via : ''}</p><div class="bub"><b class="s">${esc(h.task)}</b>${sopHTML(h.sop)}</div>
      ${me.map(([t, x]) => `<div class="bub ${/^Ви:/.test(x) ? '' : 'me'}">${esc(x.replace(/^Ви: /, 'Керівник: '))}<small>${t}</small></div>`).join('')}
      ${h.status === 'done' ? '<p class="from">Справу закрито.</p>' : h.asking ? `<form class="ask" data-form="ask"><input name="n" maxlength="160" placeholder="Що неясно?" aria-label="Питання до керівника" autocomplete="off"><button class="orb lit" aria-label="Надіслати">${I('send')}</button></form>` : `${h.status === 'taken' ? go('Готово', 'data-peer="done"', 'check') : go('Беру', 'data-peer="taken"', 'check')}<div class="trio"><button class="btn" data-peer="ask">Є питання</button>${h.status === 'taken' ? '' : '<button class="btn" data-peer="done">Готово</button>'}</div>`}</div></div>`;
  }

  function connect() {
    const sw = (kind, x, sub) => `<div class="row"><span class="grow"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span><button class="sw" role="switch" aria-checked="${x.on}" data-sw="${kind}:${esc(x.id)}" aria-label="${esc(x.name)}"><i></i></button></div>`;
    const th = (k, t) => `<button class="seg" data-theme-set="${k}" aria-pressed="${S.theme === k}">${t}</button>`;
    return `<div class="body plain">${back('Назад')}<h1 class="h">Налаштування</h1>${grp('Мова', `<div class="segs langs" role="group" aria-label="Мова">${VL.core.LANGS.map((l) => `<button class="seg" data-lang="${l}" lang="${l}" aria-pressed="${VL.core.lang === l}">${VL.core.flag(l, 22)}${VL.core.NAME[l]}</button>`).join('')}</div>`)}${grp('Світло', `<div class="segs" role="group" aria-label="Світло">${th('dark', 'Сутінки')}${th('light', 'Ранок')}${th('auto', 'Як у системі')}</div>`)}
      ${grp('Програми, мінімум прав', V.apps.map((a) => sw('apps', a, a.right)).join(''))}${grp('Агенти, лише чернетки', V.agents.map((a) => sw('agents', a, a.can)).join(''))}
      <form class="ask" data-form="agent"><input id="newagent" name="n" maxlength="40" placeholder="Назва вашого агента" aria-label="Назва вашого агента" autocomplete="off"><button class="orb lit" aria-label="Додати агента">${I('plus')}</button></form>
      ${grp('Рецепти', V.recipes.map((r) => sw('recipes', r, r.text)).join(''))}${grp('Заступники', '<div class="row"><span class="grow"><b>Олена, 2–9 грудня</b><small>Погоджує до 1.000,00 €. Ви бачите кожне рішення.</small></span></div>')}
      <p class="note"><b>Що справжнє.</b> Голос, ваші справи, інструкції й статуси працюють тут і зберігаються лише в цьому браузері. Люди, агенти, імена, суми й підключення вигадані, нічого не надсилається. Розбір іде за простими правилами, без ШІ. Під час диктування звук може обробляти сервіс вашого браузера.</p>
      <p class="note"><b>Фото.</b> Гора Шпиці, Чорногора: <a href="https://commons.wikimedia.org/wiki/File:Містичні_піки.jpg" target="_blank" rel="noopener">Ryzhkov Oleksandr</a> і <a href="https://commons.wikimedia.org/wiki/File:Гора_Шпиці,_Карпати.jpg" target="_blank" rel="noopener">Roksolana Baran</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uk" target="_blank" rel="noopener">CC BY-SA 4.0</a>, обрізано й тоновано, похідні під тією самою ліцензією. Інші Карпати: Unsplash.</p>
      <div class="trio"><button class="btn" data-act="help">Як це працює</button><button class="btn" data-act="reset">Спочатку</button></div></div>`;
  }
  return { brief, day, evening, handed, peer, connect, plural };
};
