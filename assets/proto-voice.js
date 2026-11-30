// Вільно — dictation through the browser's own speech service. Starts only on a tap.
V.voice = (() => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  const WHY = { 'not-allowed': 'Доступ до мікрофона закрито. Дозвольте його в налаштуваннях браузера або пишіть.', 'service-not-allowed': 'Браузер не дозволяє розпізнавання. Диктуйте мікрофоном на клавіатурі.', 'no-speech': 'Нічого не чути. Спробуйте ще раз.', 'audio-capture': 'Мікрофон не знайдено.', network: 'Розпізнавання потребує інтернету.', 'language-not-supported': 'Цей браузер не розпізнає українську. Пишіть або диктуйте з клавіатури.' };
  function start(on) {
    if (!R || rec) return;
    const r = rec = new R(); let said = '';
    r.lang = window.VL ? VL.core.voice() : 'uk-UA'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      let live = ''; said = '';
      for (const x of e.results) { if (x.isFinal) said += x[0].transcript.trim() + '. '; else live += x[0].transcript; }
      on.text(said + live);
    };
    r.onerror = (e) => { if (e.error !== 'aborted') on.fail(WHY[e.error] || 'Не вдалося почути. Спробуйте ще раз або пишіть.'); };
    r.onend = () => { if (rec === r) rec = null; on.end(); };
    try { r.start(); } catch (e) { rec = null; on.fail('Мікрофон зараз недоступний.'); on.end(); }
  }
  return { ok: !!R, start, stop: () => { if (rec) rec.stop(); }, get live() { return !!rec; } };
})();
