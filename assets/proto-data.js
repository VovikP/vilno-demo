// Вільно — example data and the local text parser. Every name, sum and event is invented.
window.V = (() => {
  const people = {
    'Олена': { role: 'операційна директорка', dat: 'Олені', shift: 'на зміні до 16:00', on: true, via: 'Teams' },
    'Ірина': { role: 'фінанси', dat: 'Ірині', shift: 'на зміні до 17:00', on: true, via: 'Teams' },
    'Марко': { role: 'маркетинг', dat: 'Марку', shift: 'зміна з 16:00', on: false, via: 'WhatsApp' },
  };
  // Agents never act on their own: each returns a draft that lands in approvals.
  const agents = [
    { id: 'claude', name: 'Claude', on: true, can: 'тексти, порівняння документів' },
    { id: 'chatgpt', name: 'ChatGPT', on: true, can: 'пошук, таблиці' },
    { id: 'gemini', name: 'Gemini', on: false, can: 'пошта й документи Google' },
  ];
  const apps = [
    { id: 'gcal', name: 'Google Календар', right: 'лише читати', on: true },
    { id: 'outlook', name: 'Outlook', right: 'лише читати', on: false },
    { id: 'teams', name: 'Teams', right: 'надсилати інструкції', on: true },
    { id: 'wa', name: 'WhatsApp Business', right: 'надсилати інструкції', on: true },
    { id: 'mail', name: 'Пошта', right: 'лише те, що переслали', on: false },
    { id: 'pos', name: 'Каса', right: 'лише читати', on: false },
  ];
  const recipes = [
    { id: 'open', name: 'Відкриття зміни', text: 'щодня 08:00 · чек-лист черговому', on: true },
    { id: 'review', name: 'Відповідь на відгук', text: 'новий відгук → чернетка агента → ваше погодження', on: true },
    { id: 'order', name: 'Замовлення продуктів', text: 'щочетверга · Олена, до 300 €', on: false },
    { id: 'newbie', name: 'Новий працівник', text: 'перший день: доступи, інструктаж, наставник', on: false },
  ];
  const sop = (why, steps, ask, done) => ({ why, steps, ask, done });

  // `proof` is what the decision rests on: rows the owner can check before agreeing.
  const queue = [
    { id: 'lease', photo: 'shpytsi', say: 'Оренда може зростати без межі', facts: [['3.200,00 €', 'на місяць'], ['5 років', 'строк'], ['без межі', 'індексація', 1]], tag: 'Від юриста', due: 'до завтра', title: 'Договір оренди для третього закладу', amount: '3.200,00 €', per: 'на місяць',
      kind: 'person', who: 'Олена', suggest: 'Олена звірить пункт 7 із другим договором. Підпис ваш.', task: 'Перевірити пункт 7 договору оренди',
      proof: { title: 'Що не так із пунктом 7', rows: [['Другий заклад', '3% на рік, фіксовано'], ['Цей договір', 'інфляція, мінімум 3%', 'warn'], ['5 років без індексації', '192.000,00 €']] },
      doc: { name: 'Договір оренди', meta: 'приклад, 14 сторінок, показано 3 пункти', parts: [['6', 'Строк', 'Договір діє п’ять років від дня передачі приміщення. Сторони можуть продовжити його письмово.'], ['7', 'Індексація', 'Плата щороку зростає на індекс споживчих цін, але не менш як на 3%. Верхньої межі сторони не встановлюють.', true], ['8', 'Гарантійний платіж', 'Орендар сплачує гарантійний платіж у розмірі трьох місячних плат до передачі ключів.']] },
      sop: sop('Підписуємо оренду третього закладу, 3.200 € на місяць на 5 років.', ['Звірте пункт 7 з договором другого закладу.', 'Позначте розбіжності.', 'Оновіть файл.'], 'індексація вища за 3% або строк довший за 5 років', 'виправлений договір у чаті') },
    { id: 'budget', photo: 'green', say: 'Марко просить більше', big: ['+800 €', 'до листопада'], facts: [['4.800,00 €', 'разом', 1], ['1.600,00 €', 'на заклад']], tag: 'Марко, маркетинг', due: 'вт, 1 грудня', title: 'Реклама трьох закладів на грудень', amount: '4.800,00 €', kind: 'approve', src: 'людина', suggest: 'Реклама трьох закладів на грудень, на 20% дорожче, ніж у листопаді.', task: 'Реклама на грудень',
      proof: { title: 'Порівняння', rows: [['Листопад', '4.000,00 €'], ['Грудень', '4.800,00 €', 'warn'], ['Кожному закладу', '1.600,00 €']] }, no: ['Забагато, тримаємо 4.000 €', 'Спершу звіт за листопад', 'Обговорімо голосом'] },
    { id: 'allergen', photo: 'ridge', say: 'Гість написав про алерген у супі', tag: 'Claude, агент', due: 'сьогодні', title: 'Відповідь на відгук про алерген у супі', kind: 'approve', src: 'агент', suggest: 'Відповідь готова. Усе про здоров’я проходить через вас.', task: 'Відповідь на відгук',
      draft: 'Дякуємо, що написали. Перепрошуємо за цей досвід. Сьогодні перевіряємо рецептуру з кухнею й відповімо вам особисто до вечора.', no: ['Відповім особисто', 'Не той тон', 'Неправильні дані'] },
    { id: 'compare', photo: 'slopes', say: 'Три пропозиції на одну кавомашину', facts: [['6.400,00 €', 'найдешевша', 1], ['24 години', 'найшвидший сервіс']], tag: 'Постачальники', due: 'цього тижня', title: 'Порівняти три пропозиції на кавомашину', kind: 'agent', who: 'claude', suggest: 'Claude складе таблицю умов. Купівлю вирішуєте ви.', task: 'Порівняти пропозиції на кавомашину',
      proof: { title: 'Три пропозиції', rows: [['А, сервіс 24 години', '7.900,00 €'], ['Б, сервіс 72 години', '6.400,00 €'], ['В, оренда на місяць', '210,00 €']] } },
    { id: 'chef', photo: 'forest', say: 'Цю розмову не віддам нікому', facts: [['Середа, 15:00', 'вільно', 1], ['30 хвилин', 'до 15:30']], tag: 'Про людину', due: 'середа', title: 'Новий шеф-кухар: фінальна розмова', kind: 'people', suggest: 'Новий шеф-кухар, фінальна зустріч. Рішення про людину завжди ваше.', task: 'Розмова з шеф-кухарем',
      proof: { title: 'Вільний час', rows: [['Середа, 2 грудня', '15:00–15:30']] } },
    { id: 'report', photo: 'slopes', say: 'Четверту п’ятницю ви робите те саме', facts: [['4 рази', 'за листопад', 1], ['щоп’ятниці', 'повторюється']], tag: 'Повторюється', due: 'щоп’ятниці', title: 'Звіт бухгалтерці про виторг', kind: 'auto', suggest: 'Звіт бухгалтерці про виторг. Далі він складатиметься сам, а ви лише погодите.', task: 'Звіт про виторг щоп’ятниці',
      proof: { title: 'Ви робили це вручну', rows: [['Листопад', '6, 13, 20, 27']] } },
    { id: 'batch', photo: 'ridge', say: 'Чотири дрібниці в межах, які дали ви', facts: [['612,40 €', 'разом', 1], ['до 300 €', 'кожна']], tag: 'Дрібне, кожен до 300 €', due: 'сьогодні', title: 'Чотири дрібні витрати', amount: '612,40 €', kind: 'approve', src: 'людина', many: true, suggest: 'Продукти, ремонт кавомашини, два пости. Можна одним рухом.', task: 'Дрібні витрати',
      proof: { title: 'Список', rows: [['Продукти на тиждень, Олена', '196,00 €'], ['Ремонт кавомашини, Олена', '240,00 €'], ['Пост про бранч, Марко', '96,40 €'], ['Пост про новорічне меню, Марко', '80,00 €']] } },
  ];
  const handed = [
    { id: 'bank', who: 'Ірина', task: 'Цифри для банку за жовтень', status: 'silent', log: [['08:10', 'Надіслано в Teams'], ['12:10', 'Чотири години не відкрито, зміна триває']], sop: sop('Банк просить цифри для кредитної лінії.', ['Візьміть жовтень із каси.', 'Заповніть форму банку.'], 'суми не сходяться більш ніж на 1%', 'файл у чаті') },
    { id: 'post', who: 'Марко', task: 'Пост про новорічне меню', status: 'queued', log: [['09:05', 'Чекає зміни, піде о 16:00']], sop: sop('Відкриваємо бронювання на 31 грудня.', ['Фото страв з папки «Зима».', 'Текст до 300 знаків.'], 'немає фото або цін', 'чернетка в чаті') },
    { id: 'fridge', who: 'Олена', task: 'Перевірити холодильник №2', status: 'done', repeat: true, log: [['пн', 'Надіслано'], ['пн', 'Взято'], ['пн', 'Готово, фото в чаті']], sop: sop('Температура плаває другий тиждень.', ['Заміряйте вранці й увечері.', 'Запишіть у таблицю.'], 'вище +6 °C', 'фото термометра') },
  ];
  // Calendar rows are read-only; own rows can be ticked off.
  const day = [
    { t: 540, d: 45, x: 'Нарада керівників', cal: true },
    { t: 630, d: 45, x: 'Інвестор', cal: true },
    { t: 765, d: 15, x: 'Подзвонити мамі', own: true, priv: true },
    { t: 780, d: 45, x: 'Обід', rest: true },
    { t: 960, d: 30, x: 'Перерва', rest: true },
    { t: 1080, d: 60, x: 'Тренування', cal: true, priv: true },
  ];

  // Plain rules, in the browser, nothing sent anywhere. In the product this step belongs to a model.
  const names = [[/(?:^|[^а-яіїєґ’'])олен[аиіуою]|\bolena\b/i, 'Олена'], [/(?:^|[^а-яіїєґ’'])ірин[аиіуою]|\bi[ry]{2}na\b|\birina\b/i, 'Ірина'], [/(?:^|[^а-яіїєґ’'])марк(?:о|у|а|ові|ом)(?![а-яіїєґ])|\bmar[kc]o\b/i, 'Марко']];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function parse(text) {
    return text.split(/[;!?\n]+|\.(?!\d)|,\s+(?=(?:і |й |та |ще |треба |потрібно |нагадат|замовит|подзвонит|написат|підготуват|перевірит|відповіст|зробит|купит|порівнят|попросит|and |also |please |remind |order |call |buy |check |compare |ask |write |und |auch |noch |bitte |außerdem ))|\s+(?:а ще|і ще|та ще|також|and also|and then|und außerdem|und auch|und dann)\s+/i)
      .map((s) => s.trim().replace(/^(і|й|та|ще|а|так|також|треба|потрібно|мені|and|also|please|und|auch|noch|bitte|außerdem|,)\s+/i, '').replace(/^(?:i (?:need|have|want) to|we need to|ich muss|wir müssen)\s+/i, '').replace(/^(треба|потрібно|ще)\s+/i, '').replace(/[\s,:–-]+$/, '').trim())
      .filter((s) => s.length > 3).slice(0, 8).map((s, i) => {
        const n = names.find(([re]) => re.test(s));
        const c = { id: 'u' + Date.now() + i, title: cap(s), tag: 'З ваших слів', meta: 'З вашого тексту', amount: '', task: cap(s), chips: [] };
        const sum = s.match(/(\d[\d .]*)\s*(?:€|євро|euros?\b|eur\b)/i); if (sum) c.amount = sum[1].trim() + ' €';
        const due = s.match(/сьогодні|завтра|до понеділка|до вівторка|до середи|до четверга|до п[’']ятниці|до кінця тижня|\b(?:today|tomorrow|tonight|by (?:monday|tuesday|wednesday|thursday|friday)|by the end of the week|this week)\b|\b(?:heute|morgen(?! früh)|bis (?:montag|dienstag|mittwoch|donnerstag|freitag)|diese woche|bis ende der woche)\b/i);
        if (due) { c.due = due[0]; c.chips.push([due[0], 'amber']); }
        if (/звільн|зарплат|конфлікт|догану|співбесід|підвищ\S+ (?:посад|оклад)|\b(?:fire|salary|payrise|raise|interview|conflict)\b|kündig|gehalt|\blohn|konflikt|abmahn|bewerbungsgespräch|vorstellungsgespräch|beförder/i.test(s)) Object.assign(c, { kind: 'people', suggest: 'Це рішення про людину, тому нікому його не передаю.' });
        else if (/(?:^|[^а-яіїєґ’'])(?:мам(?:а|у|і|и|ою)(?![а-яіїєґ])|тат(?:о|а|у|ові|ом)(?![а-яіїєґ])|дітей|дітьми|дитин|доньк|доньц|син(?:а|у|ові|ом)?(?![а-яіїєґ])|лікар(?:я|ю|і|ем)?(?![а-яіїєґ])|стоматолог|спортзал|тренуван(?!ня (?:команди|персонал|для))|родин|дружин)|\b(?:mom|mum|dad|kids?|son|daughter|doctor|dentist|gym|family|wife|husband|mama|mutter|papa|vater|kind(?:er)?|sohn|tochter|arzt|ärztin|zahnarzt|fitnessstudio|familie|meine frau|mein(?:en)? mann)\b/i.test(s)) Object.assign(c, { kind: 'own', priv: true, suggest: 'Схоже на особисте. Поставлю у ваш день, команда цього не бачить.' });
        else if (/щодня|щотиж|щомісяц|щоп[’']ятниц|щопонеділ|кожн|\b(?:every|daily|weekly|monthly)\b|täglich|wöchentlich|monatlich|\bjede[nrs]?\b|\b(?:mon|diens|donners|frei|sams|sonn)tags\b/i.test(s)) Object.assign(c, { kind: 'auto', suggest: 'Це повторюється. Краще один раз зробити рецептом.' });
        else if (n) Object.assign(c, { kind: 'person', who: n[1], suggest: `Ви назвали виконавця. Підготував коротку інструкцію, перевірте перед відправкою.` });
        else if (/порівня|переклад|перекласти|чернетк|написати|відповісти|підсум|знайти|таблиц|\b(?:compare|translate|draft|write|reply|summari[sz]e|find|spreadsheet)\b|vergleich|übersetz|entwurf|entwerfen|schreib|antwort|zusammenfass|recherch|tabelle/i.test(s)) Object.assign(c, { kind: 'agent', who: 'claude', suggest: 'Це робота для чернетки агента. Результат прийде вам на погодження.' });
        else if (/замов|купи|перевір|прибра|полаго|відвез|забра|\b(?:order|buy|check|clean|fix|deliver)\b|bestell|kauf|prüf|kontrollier|aufräum|reparier|abhol|liefer/i.test(s)) Object.assign(c, { kind: 'person', who: 'Олена', suggest: 'Схоже на операційну справу. Пропоную Олену, але оберіть самі, якщо ні.' });
        else Object.assign(c, { kind: 'own', suggest: 'Не знаю, кому це віддати. Оберіть самі, я не вгадую.' });
        if (c.priv) { c.tag = 'Особисте'; c.chips.push(['особисте', '']); }
        c.sop = sop('Доручення від керівника.', [cap(s) + '.'], 'щось незрозуміло або дорожче, ніж домовлялись', 'коротке підтвердження в чаті');
        return c;
      });
  }
  return { people, agents, apps, recipes, queue, handed, day, parse, sop };
})();
