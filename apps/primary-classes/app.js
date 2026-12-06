/* Игровой движок блока «Начальные классы» (ФГОС НОО):
   бледно-розовый фон с кружочками, книжные иллюстрации, сначала презентации -> потом практика,
   отключаемый нейросетевой голос Брайана (MP3), цветовые схемы Азбуки и закрепление правил. */
(() => {
  'use strict';

  const DATA = window.PRIMARY_DATA;
  const ROOT = document.getElementById('prim-root');
  const STORAGE_BASE = 'primary-classes:v1';

  const LESSON_IMAGES = {
    'p-01-sounds': 'img/slide_sounds.jpg',
    'p-02-vowels': 'img/slide_vowels.jpg',
    'p-03-fusion': 'img/slide_train.jpg',
    'p-04-soft': 'img/slide_animals.jpg',
    'p-05-words': 'img/slide_forest.jpg',
    'p-06-sentences': 'img/slide_story.jpg'
  };

  function charImg(kind) {
    return kind === 'fox' ? 'img/hero_fox.jpg' : 'img/hero_owl.jpg';
  }

  function storageKey() {
    return typeof Classroom !== 'undefined' && Classroom.current()
      ? Classroom.dataKey(STORAGE_BASE)
      : STORAGE_BASE;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(storageKey());
      if (raw) return Object.assign({ lessons: {}, stars: 0, sound: false }, JSON.parse(raw));
    } catch { /* ignore */ }
    return { lessons: {}, stars: 0, sound: false };
  }
  function saveProgress(st) {
    try { localStorage.setItem(storageKey(), JSON.stringify(st)); } catch { /* ignore */ }
  }

  let progress = loadProgress();
  let session = null;

  function speak(text, force) {
    if (!window.PrimaryVoice) return;
    if (!force && !progress.sound) return;
    window.PrimaryVoice.say(text);
  }
  function stopVoice() {
    window.PrimaryVoice?.stop();
  }

  function renderTopBar() {
    const doneCount = DATA.lessons.filter(l => progress.lessons[l.id]?.done).length;
    return `
      <div class="prim-topbar">
        <a class="p-back" href="../../index.html">← Все курсы</a>
        <div class="p-stats">
          <button type="button" class="p-pill" id="toggle-sound" style="cursor:pointer" title="Включить или выключить автоозвучку подсказок">
            ${progress.sound ? '🔊 Автоозвучка: ВКЛ' : '🔇 Озвучка: только по кнопке 🔊'}
          </button>
          <div class="p-pill">Уроков пройдено: <b>${doneCount} / ${DATA.lessons.length}</b></div>
          <div class="p-pill star">⭐ Звёзд: <b>${progress.stars}</b></div>
        </div>
      </div>
    `;
  }

  function bindTopBar() {
    const btn = document.getElementById('toggle-sound');
    if (btn) {
      btn.onclick = () => {
        progress.sound = !progress.sound;
        if (!progress.sound) stopVoice();
        saveProgress(progress);
        if (session) renderLesson(); else renderHub();
      };
    }
  }

  function renderHub() {
    stopVoice();
    session = null;
    const greeting = 'Привет! Я Совёнок Буквик! Сначала посмотри яркую презентацию с учителем, а потом переходи к весёлым игровым заданиям!';

    const cards = DATA.lessons.map(l => {
      const done = Boolean(progress.lessons[l.id]?.done);
      const img = LESSON_IMAGES[l.id] || 'img/slide_sounds.jpg';
      return `
        <article class="lesson-card ${done ? 'done' : ''}">
          <img class="lesson-thumb" src="${img}" alt="${l.title}">
          <div class="lesson-body">
            <div class="lc-top">
              <span class="lc-num">Урок ${l.num}</span>
              <span class="lc-period ${done ? 'ok' : ''}">${done ? '✓ Пройден' : l.period}</span>
            </div>
            <h3>${l.title}</h3>
            <p>${l.desc}</p>
            <button type="button" class="p-btn ${done ? 'green' : 'pink'}" data-open="${l.id}">${done ? 'Поиграть ещё раз' : 'Начать игру'} →</button>
          </div>
        </article>
      `;
    }).join('');

    ROOT.innerHTML = `
      ${renderTopBar()}
      <section class="prim-hero">
        <div class="hero-art-wrap" id="owl-hi" title="Нажми на Совёнка Буквика!">
          <img src="img/hero_owl.jpg" alt="Совёнок Буквик">
          <span class="hero-say-tag">👋 Нажми на меня!</span>
        </div>
        <div>
          <span class="fgos-chip">📘 ФГОС НОО · Учимся читать с нуля</span>
          <h1>Начальные <span>классы</span></h1>
          <div class="hero-speech">
            <span>«Привет! Я Совёнок Буквик! Сначала посмотри презентацию, а потом поиграем в задания и соберём звёзды!»</span>
            <button type="button" class="say-btn" id="hero-say-btn" title="Послушать приветствие">🔊</button>
          </div>
          <div class="legend-row">
            <span class="leg-badge"><i class="sq v"></i> Гласный</span>
            <span class="leg-badge"><i class="sq h"></i> Твёрдый согласный</span>
            <span class="leg-badge"><i class="sq s"></i> Мягкий согласный</span>
          </div>
        </div>
      </section>

      <div class="sec-head">
        <span class="step-num">Шаг 1</span>
        <h2>Презентации для изучения темы с учителем</h2>
      </div>
      <section class="pres-grid">
        <article class="pres-card">
          <img class="pres-thumb" src="img/slide_train.jpg" alt="Презентация 1">
          <div class="pres-body">
            <h3>🦉 Презентация 1: Звуки, цветовые схемы и слоги-слияния</h3>
            <p>6 иллюстрированных слайдов по ФГОС: от звука к букве, красные домики гласных, Паровозик слогов и секрет слов КОТ и КИТ (без автоозвучки — удобно вести урок вживую).</p>
            <a class="p-btn pink" href="presentation-reading.html" target="_blank" rel="noopener">Открыть презентацию 1 →</a>
          </div>
        </article>
        <article class="pres-card blue">
          <img class="pres-thumb" src="img/slide_animals.jpg" alt="Презентация 2">
          <div class="pres-body">
            <h3>🦊 Презентация 2: Гласные-командиры, ударение и сказки</h3>
            <p>5 иллюстрированных слайдов: команда твёрдости и мягкости, игра «Позови слово», золотые правила ЖИ–ШИ, ЧА–ЩА, ЧУ–ЩУ и чтение первых историй.</p>
            <a class="p-btn" href="presentation-letters.html" target="_blank" rel="noopener">Открыть презентацию 2 →</a>
          </div>
        </article>
      </section>

      <div class="sec-head">
        <span class="step-num blue">Шаг 2</span>
        <h2>Игровые практические задания</h2>
      </div>
      <section class="lessons-grid">${cards}</section>
    `;

    bindTopBar();
    document.getElementById('owl-hi').onclick = () => speak(greeting, true);
    document.getElementById('hero-say-btn').onclick = () => speak(greeting, true);
    ROOT.querySelectorAll('[data-open]').forEach(btn => {
      btn.onclick = () => startLesson(btn.dataset.open);
    });
  }

  function startLesson(id) {
    const lesson = DATA.lessons.find(l => l.id === id);
    if (!lesson) return;
    session = {
      lesson,
      pos: 0,
      mastery: null,
      task: null,
      answered: false,
      feedback: null,
      schemeState: null,
      buildState: null
    };
    loadTask(null);
    renderLesson();
  }

  function loadTask(override) {
    const base = session.lesson.tasks[session.pos];
    session.task = override ? Object.assign({}, base, override) : base;
    session.answered = false;
    session.feedback = null;
    session.schemeState = session.task.type === 'scheme'
      ? { vals: session.task.letters.map(() => ''), active: 0 }
      : null;
    session.buildState = session.task.type === 'build'
      ? { picked: [], pool: session.task.pool.map((t, i) => ({ i, t, used: false })) }
      : null;
  }

  function optionVisual(opt) {
    const s = String(opt || '').trim();
    const imgMap = {
      'Звуки': 'img/opt_sounds.jpg',
      'Буквы': 'img/opt_letters.jpg',
      'Картинки': 'img/opt_pictures.svg',
      'Хлопки': 'img/opt_clap.jpg',
      'Гласный': 'img/slide_vowels.jpg',
      'Согласный': 'img/slide_train.jpg',
      'Мурзик': 'img/opt_cat.jpg',
      'Соня': 'img/slide_story.jpg',
      'Рыжик': 'img/hero_fox.jpg',
      'Тёплое молоко': 'img/opt_milk.svg',
      'Зелёную траву': 'img/slide_forest.jpg'
    };
    if (imgMap[s]) return `<img class="opt-pic" src="${imgMap[s]}" alt="">`;

    if (/^1 слог/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 100 60" width="90" height="54"><path d="M22 42 Q50 10 78 42" fill="none" stroke="#EC4899" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="46" r="7" fill="#2563EB"/></svg></div>`;
    }
    if (/^2 слог/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 110 60" width="98" height="54"><path d="M12 42 Q32 14 50 42 M60 42 Q80 14 98 42" fill="none" stroke="#EC4899" stroke-width="5.5" stroke-linecap="round"/><circle cx="31" cy="46" r="6" fill="#2563EB"/><circle cx="79" cy="46" r="6" fill="#2563EB"/></svg></div>`;
    }
    if (/^3 слог/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 120 60" width="106" height="54"><path d="M8 42 Q22 16 36 42 M46 42 Q60 16 74 42 M84 42 Q98 16 112 42" fill="none" stroke="#EC4899" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="46" r="5" fill="#2563EB"/><circle cx="60" cy="46" r="5" fill="#2563EB"/><circle cx="98" cy="46" r="5" fill="#2563EB"/></svg></div>`;
    }
    if (/красн/i.test(s)) {
      return `<div class="opt-svg-box"><span class="sq v" style="width:52px;height:52px;border-radius:14px"></span></div>`;
    }
    if (/син/i.test(s)) {
      return `<div class="opt-svg-box"><span class="sq h" style="width:52px;height:52px;border-radius:14px"></span></div>`;
    }
    if (/зел[её]н/i.test(s)) {
      return `<div class="opt-svg-box"><span class="sq s" style="width:52px;height:52px;border-radius:14px"></span></div>`;
    }
    if (/1-й слог/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 110 60" width="98" height="54"><rect x="12" y="24" width="38" height="24" rx="8" fill="#EF4444"/><line x1="29" y1="18" x2="38" y2="8" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/><rect x="60" y="24" width="38" height="24" rx="8" fill="#CBD5E1"/></svg></div>`;
    }
    if (/2-й слог/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 110 60" width="98" height="54"><rect x="12" y="24" width="38" height="24" rx="8" fill="#CBD5E1"/><rect x="60" y="24" width="38" height="24" rx="8" fill="#EF4444"/><line x1="77" y1="18" x2="86" y2="8" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/></svg></div>`;
    }
    if (/снег/i.test(s)) {
      return `<div class="opt-svg-box"><svg viewBox="0 0 80 80" width="64" height="64"><g stroke="#38BDF8" stroke-width="5" stroke-linecap="round"><line x1="40" y1="12" x2="40" y2="68"/><line x1="12" y1="40" x2="68" y2="40"/><line x1="20" y1="20" x2="60" y2="60"/><line x1="60" y1="20" x2="20" y2="60"/></g></svg></div>`;
    }
    if (/^[А-ЯЁ]$/.test(s)) {
      return `<div class="opt-svg-box" style="background:linear-gradient(135deg,#FFF7E6,#EFF6FF);border-color:#93C5FD"><span style="font-size:42px;font-weight:900;color:#2563EB">${s}</span></div>`;
    }
    return '';
  }

  function renderLesson() {
    const { lesson, pos, task, mastery, feedback } = session;
    const dots = lesson.tasks.map((_, i) => `<i class="${i < pos ? 'done' : i === pos ? 'cur' : ''}"></i>`).join('');
    const illu = LESSON_IMAGES[lesson.id] || 'img/slide_sounds.jpg';

    let masteryHtml = '';
    if (mastery) {
      const left = Math.max(1, mastery.target - mastery.streak);
      masteryHtml = `
        <div class="mastery-banner">
          <span>🎯 Закрепляем правило из учебника: реши ещё <b>${left}</b> ${left === 1 ? 'похожее задание' : 'похожих задания'} без ошибок!</span>
          <span>Верно подряд: ${mastery.streak} из ${mastery.target}</span>
        </div>
      `;
    }

    let taskHtml = `<img class="task-illu" src="${illu}" alt="">`;
    if (task.word && task.type !== 'scheme') {
      taskHtml += `<div class="word-display">${task.word}</div>`;
    }

    if (task.type === 'choice') {
      taskHtml += `<div class="opt-grid">` + task.options.map((opt, idx) => {
        let cls = '';
        if (feedback) {
          if (idx === task.a) cls = 'right';
          else if (idx === feedback.picked) cls = 'wrong';
        }
        const vis = optionVisual(opt);
        const labelHtml = /^[А-ЯЁ]$/.test(String(opt).trim()) ? '' : `<span>${opt}</span>`;
        return `<button type="button" class="opt-card ${task.smallText ? 'small-text' : ''} ${cls}" data-ch="${idx}" ${session.answered ? 'disabled' : ''}>${vis}${labelHtml}</button>`;
      }).join('') + `</div>`;
    } else if (task.type === 'scheme') {
      const st = session.schemeState;
      const slots = task.letters.map((ch, idx) => {
        const v = st.vals[idx];
        const act = !session.answered && st.active === idx ? 'active' : '';
        return `<div class="scheme-slot">
          <button type="button" class="slot-sq ${v} ${act}" data-slot="${idx}" ${session.answered ? 'disabled' : ''}>${v === 'v' ? '●' : ''}</button>
          <span class="slot-letter">${ch}</span>
        </div>`;
      }).join('');
      taskHtml += `
        <div class="scheme-slots">${slots}</div>
        ${!session.answered ? `
          <div class="color-palette">
            <button type="button" class="pal-btn v" data-pal="v">🔴 Гласный</button>
            <button type="button" class="pal-btn h" data-pal="h">🔵 Твёрдый согласный</button>
            <button type="button" class="pal-btn s" data-pal="s">🟢 Мягкий согласный</button>
          </div>
          <div style="text-align:center">
            <button type="button" class="p-btn green" id="check-scheme" ${st.vals.some(x => !x) ? 'disabled' : ''}>Проверить схему ✓</button>
          </div>
        ` : ''}
      `;
    } else if (task.type === 'build') {
      const bs = session.buildState;
      const tray = bs.picked.length
        ? bs.picked.map((p, idx) => `<button type="button" class="build-piece" data-unpick="${idx}" ${session.answered ? 'disabled' : ''}>${p.t}</button>`).join('')
        : '<span style="color:var(--muted);font-weight:700">Нажимай на карточки ниже по порядку…</span>';
      const pool = bs.pool.map((p, idx) => `<button type="button" class="build-piece" data-pick="${idx}" ${p.used || session.answered ? 'disabled style="opacity:.35"' : ''}>${p.t}</button>`).join('');
      taskHtml += `
        <div class="build-tray">${tray}</div>
        <div class="build-pool">${pool}</div>
        ${!session.answered ? `
          <div style="text-align:center;margin-top:18px">
            <button type="button" class="p-btn green" id="check-build" ${bs.picked.length !== task.target.length ? 'disabled' : ''}>Проверить ✓</button>
          </div>
        ` : ''}
      `;
    }

    let fbHtml = '';
    if (feedback) {
      const steps = (task.steps || []).map(s => `<li>${s}</li>`).join('');
      const nextText = feedback.ok
        ? (mastery && mastery.streak < mastery.target ? 'Решить похожее задание →' : (pos < lesson.tasks.length - 1 ? 'Следующее задание →' : 'Завершить урок 🎉'))
        : 'Понятно! Попробую на похожем задании →';
      fbHtml = `
        <div class="rule-card ${feedback.ok ? 'ok' : ''}">
          <h4>${feedback.ok ? '⭐ Молодец! Всё верно!' : '📘 Давай разберёмся вместе!'}</h4>
          ${!feedback.ok && task.rule ? `<div class="rc-rule">${task.rule}</div>` : ''}
          ${!feedback.ok && steps ? `<ol>${steps}</ol>` : ''}
          <div class="rc-sol">${task.explain}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <button type="button" class="p-btn ${feedback.ok ? 'green' : 'pink'}" id="next-btn">${nextText}</button>
            ${!feedback.ok && task.sayExplain ? `<button type="button" class="p-btn" id="say-exp">🔊 Послушать объяснение</button>` : ''}
          </div>
        </div>
      `;
    }

    ROOT.innerHTML = `
      ${renderTopBar()}
      <div class="lesson-wrap">
        <div class="prim-topbar" style="margin-bottom:14px">
          <button type="button" class="p-back" id="exit-lesson">← К урокам и презентациям</button>
          <div class="step-dots">${dots}</div>
        </div>
        <div class="guide-row">
          <div class="guide-ava"><img src="${charImg(lesson.char)}" alt="Герой"></div>
          <div class="guide-bubble">
            <span>${task.q}</span>
            <button type="button" class="say-btn" id="say-q" title="Послушать задание (голос Брайана)">🔊</button>
          </div>
        </div>
        ${masteryHtml}
        <section class="board-card">
          ${taskHtml}
          ${fbHtml}
        </section>
      </div>
    `;

    bindTopBar();
    document.getElementById('exit-lesson').onclick = renderHub;
    document.getElementById('say-q').onclick = () => speak(task.say || task.q, true);

    if (task.type === 'choice' && !session.answered) {
      ROOT.querySelectorAll('[data-ch]').forEach(btn => {
        btn.onclick = () => handleAnswer(Number(btn.dataset.ch) === task.a, { picked: Number(btn.dataset.ch) });
      });
    } else if (task.type === 'scheme' && !session.answered) {
      const st = session.schemeState;
      ROOT.querySelectorAll('[data-slot]').forEach(btn => {
        btn.onclick = () => { st.active = Number(btn.dataset.slot); renderLesson(); };
      });
      ROOT.querySelectorAll('[data-pal]').forEach(btn => {
        btn.onclick = () => {
          st.vals[st.active] = btn.dataset.pal;
          const nextEmpty = st.vals.findIndex(x => !x);
          if (nextEmpty >= 0) st.active = nextEmpty;
          renderLesson();
        };
      });
      const chk = document.getElementById('check-scheme');
      if (chk) chk.onclick = () => handleAnswer(st.vals.join(',') === task.answer.join(','), {});
    } else if (task.type === 'build' && !session.answered) {
      const bs = session.buildState;
      ROOT.querySelectorAll('[data-pick]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.pick);
          if (bs.pool[idx].used) return;
          bs.pool[idx].used = true;
          bs.picked.push(bs.pool[idx]);
          renderLesson();
        };
      });
      ROOT.querySelectorAll('[data-unpick]').forEach(btn => {
        btn.onclick = () => {
          const pIdx = Number(btn.dataset.unpick);
          const item = bs.picked.splice(pIdx, 1)[0];
          if (item) bs.pool[item.i].used = false;
          renderLesson();
        };
      });
      const chk = document.getElementById('check-build');
      if (chk) chk.onclick = () => handleAnswer(bs.picked.map(x => x.t).join('|') === task.target.join('|'), {});
    }

    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) nextBtn.onclick = goNext;
    const sayExp = document.getElementById('say-exp');
    if (sayExp) sayExp.onclick = () => speak(task.sayExplain, true);
  }

  function handleAnswer(ok, meta) {
    session.answered = true;
    session.feedback = Object.assign({ ok }, meta);
    if (ok) {
      progress.stars += 2;
      if (session.mastery) session.mastery.streak += 1;
      speak('Молодец! Всё верно!', false);
    } else {
      const base = session.lesson.tasks[session.pos];
      const hasAnalogs = Array.isArray(base.analogs) && base.analogs.length > 0;
      session.mastery = {
        streak: 0,
        target: hasAnalogs ? Math.min(2, base.analogs.length) : 1,
        idx: session.mastery ? session.mastery.idx + 1 : 0
      };
      speak(session.task.sayExplain || session.task.rule || '', false);
    }
    saveProgress(progress);
    renderLesson();
  }

  function goNext() {
    stopVoice();
    const base = session.lesson.tasks[session.pos];
    if (session.mastery && session.mastery.streak < session.mastery.target) {
      if (Array.isArray(base.analogs) && base.analogs.length) {
        const an = base.analogs[session.mastery.idx % base.analogs.length];
        session.mastery.idx += 1;
        loadTask(an);
      } else {
        loadTask(null);
      }
      renderLesson();
      return;
    }

    session.mastery = null;
    if (session.pos < session.lesson.tasks.length - 1) {
      session.pos += 1;
      loadTask(null);
      renderLesson();
    } else {
      progress.lessons[session.lesson.id] = { done: true, when: Date.now() };
      saveProgress(progress);
      renderComplete();
    }
  }

  function renderComplete() {
    const L = session.lesson;
    speak('Ура! Урок пройден! Ты большой молодец!', false);
    ROOT.innerHTML = `
      ${renderTopBar()}
      <div class="lesson-wrap">
        <section class="board-card" style="text-align:center;padding:36px 24px">
          <div class="hero-art-wrap" style="width:170px;height:170px;margin-bottom:14px"><img src="${charImg(L.char)}" alt="Герой"></div>
          <span class="fgos-chip">🎉 Урок ${L.num} пройден!</span>
          <h2 style="font-size:32px;margin:12px 0 8px">${L.title}</h2>
          <p style="font-size:18px;color:var(--muted);margin:0 0 22px">Ты отлично поработал(а) и собрал(а) новые звёзды! Всего у тебя уже ⭐ <b>${progress.stars}</b> звёзд.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="p-btn green" id="back-hub">К урокам и презентациям</button>
          </div>
        </section>
      </div>
    `;
    bindTopBar();
    document.getElementById('back-hub').onclick = renderHub;
  }

  renderHub();
})();
