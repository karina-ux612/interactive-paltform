/* Игровой движок блока «Начальные классы» (ФГОС НОО):
   звуковые схемы Азбуки, сборка слогов и слов, персонажи, озвучка, разбор ошибок и закрепление. */
(() => {
  'use strict';

  const DATA = window.PRIMARY_DATA;
  const ROOT = document.getElementById('prim-root');
  const STORAGE_BASE = 'primary-classes:v1';

  function storageKey() {
    return typeof Classroom !== 'undefined' && Classroom.current()
      ? Classroom.dataKey(STORAGE_BASE)
      : STORAGE_BASE;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(storageKey());
      if (raw) return Object.assign({ lessons: {}, stars: 0 }, JSON.parse(raw));
    } catch { /* ignore */ }
    return { lessons: {}, stars: 0 };
  }
  function saveProgress(st) {
    try { localStorage.setItem(storageKey(), JSON.stringify(st)); } catch { /* ignore */ }
  }

  let progress = loadProgress();
  let session = null;

  /* Озвучка с мягкой спокойной интонацией */
  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      speechSynthesis.cancel();
      const clean = String(text).replace(/<[^>]+>/g, '').replace(/[«»"]/g, '').trim();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ru-RU';
      u.rate = 0.88;
      u.pitch = 0.98;
      const voices = (speechSynthesis.getVoices() || []).filter(v => /^ru/i.test(v.lang));
      if (voices.length) u.voice = voices.find(v => /natural|neural|google|svetlana|milena/i.test(v.name)) || voices[0];
      speechSynthesis.speak(u);
    } catch { /* ignore */ }
  }

  /* Красочные SVG-персонажи (Совёнок Буквик, Лисёнок Рыжик, Ёжик Топа) */
  function charSvg(kind, mood = 'happy') {
    const smile = mood === 'cheer'
      ? '<path d="M46 66 Q60 79 74 66" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>'
      : mood === 'think'
        ? '<line x1="50" y1="69" x2="70" y2="69" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>'
        : '<path d="M48 67 Q60 75 72 67" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>';

    if (kind === 'fox') {
      return `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
        <polygon points="24,44 18,12 50,30" fill="#EA580C"/><polygon points="96,44 102,12 70,30" fill="#EA580C"/>
        <polygon points="26,38 23,20 43,32" fill="#FED7AA"/><polygon points="94,38 97,20 77,32" fill="#FED7AA"/>
        <circle cx="60" cy="64" r="42" fill="#F97316"/>
        <ellipse cx="60" cy="78" rx="30" ry="22" fill="#FFF7ED"/>
        <circle cx="44" cy="54" r="7" fill="#1E293B"/><circle cx="76" cy="54" r="7" fill="#1E293B"/>
        <circle cx="46" cy="52" r="2.5" fill="#fff"/><circle cx="78" cy="52" r="2.5" fill="#fff"/>
        <ellipse cx="60" cy="64" rx="6" ry="4.5" fill="#1E293B"/>
        ${smile}
      </svg>`;
    }
    if (kind === 'hedgehog') {
      return `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
        <circle cx="60" cy="58" r="46" fill="#475569"/>
        <circle cx="26" cy="40" r="10" fill="#475569"/><circle cx="94" cy="40" r="10" fill="#475569"/>
        <circle cx="38" cy="24" r="10" fill="#475569"/><circle cx="82" cy="24" r="10" fill="#475569"/>
        <circle cx="60" cy="18" r="11" fill="#475569"/>
        <ellipse cx="60" cy="70" rx="36" ry="30" fill="#FDE68A"/>
        <circle cx="45" cy="60" r="6.5" fill="#1E293B"/><circle cx="75" cy="60" r="6.5" fill="#1E293B"/>
        <circle cx="47" cy="58" r="2.2" fill="#fff"/><circle cx="77" cy="58" r="2.2" fill="#fff"/>
        <circle cx="60" cy="68" r="5" fill="#1E293B"/>
        ${smile}
      </svg>`;
    }
    // owl (Совёнок Буквик)
    return `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <polygon points="28,38 22,14 48,30" fill="#734A2D"/><polygon points="92,38 98,14 72,30" fill="#734A2D"/>
      <ellipse cx="60" cy="66" rx="44" ry="46" fill="#8B5E3C"/>
      <ellipse cx="60" cy="78" rx="30" ry="30" fill="#FDE68A"/>
      <circle cx="43" cy="52" r="15" fill="#fff" stroke="#1E293B" stroke-width="3"/>
      <circle cx="77" cy="52" r="15" fill="#fff" stroke="#1E293B" stroke-width="3"/>
      <line x1="58" y1="52" x2="62" y2="52" stroke="#1E293B" stroke-width="3"/>
      <circle cx="45" cy="52" r="6.5" fill="#1E293B"/><circle cx="75" cy="52" r="6.5" fill="#1E293B"/>
      <circle cx="47" cy="49" r="2.2" fill="#fff"/><circle cx="77" cy="49" r="2.2" fill="#fff"/>
      <polygon points="60,58 53,68 67,68" fill="#F59E0B"/>
      ${mood === 'cheer' ? '<text x="60" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#16A34A">★ УРА!</text>' : ''}
    </svg>`;
  }

  function renderTopBar() {
    const doneCount = DATA.lessons.filter(l => progress.lessons[l.id]?.done).length;
    return `
      <div class="prim-topbar">
        <a class="p-back" href="../../index.html">← Все курсы</a>
        <div class="p-stats">
          <div class="p-pill">Уроков пройдено: <b>${doneCount} / ${DATA.lessons.length}</b></div>
          <div class="p-pill star">⭐ Звёзд: <b>${progress.stars}</b></div>
        </div>
      </div>
    `;
  }

  function renderHub() {
    session = null;
    const cards = DATA.lessons.map(l => {
      const done = Boolean(progress.lessons[l.id]?.done);
      return `
        <article class="lesson-card ${done ? 'done' : ''}">
          <div class="lc-top">
            <span class="lc-num">Урок ${l.num}</span>
            <span class="lc-period ${done ? 'ok' : ''}">${done ? '✓ Пройден' : l.period}</span>
          </div>
          <h3>${l.title}</h3>
          <p>${l.desc}</p>
          <button class="p-btn ${done ? 'green' : ''}" data-open="${l.id}">${done ? 'Повторить урок' : 'Начать урок'} →</button>
        </article>
      `;
    }).join('');

    ROOT.innerHTML = `
      ${renderTopBar()}
      <section class="prim-hero">
        <div>
          <span class="fgos-chip">📘 ФГОС НОО · Звуковой аналитико-синтетический метод</span>
          <h1>Начальные <span>классы</span></h1>
          <p>Учимся читать с нуля по правилам школьной «Азбуки»: строим цветовые звуковые схемы, соединяем слоги-слияния, ставим ударение и читаем первые сказки в игровой форме!</p>
          <div class="legend-row">
            <span class="leg-badge"><i class="sq v"></i> Гласный</span>
            <span class="leg-badge"><i class="sq h"></i> Твёрдый согласный</span>
            <span class="leg-badge"><i class="sq s"></i> Мягкий согласный</span>
          </div>
        </div>
        <div class="hero-owl" id="owl-hi" title="Нажми на Совёнка Буквика!">${charSvg('owl', 'happy')}</div>
      </section>

      <section class="lessons-grid">${cards}</section>

      <section class="pres-section">
        <h2>📽️ Презентации для начальных классов (отдельные файлы)</h2>
        <p>Красочные презентации в стиле учебника «Азбука» по ФГОС — для интерактивной доски на уроке, онлайн-занятий и печати.</p>
        <div class="pres-grid">
          <div class="pres-box">
            <h3>🦉 Учимся читать с нуля: звуки, схемы и слоги-слияния</h3>
            <p>8 слайдов: от звука к букве, цветовые схемы Азбуки, интерактивный тренажёр слияния прямо на слайде.</p>
            <a class="p-btn warm" href="presentation-reading.html" target="_blank" rel="noopener">Открыть презентацию →</a>
          </div>
          <div class="pres-box">
            <h3>🦊 Гласные-командиры, твёрдые/мягкие звуки и ударение</h3>
            <p>8 слайдов: секрет мягких согласных, игра «Позови слово», правила ЖИ–ШИ, ЧА–ЩА, ЧУ–ЩУ и памятка.</p>
            <a class="p-btn warm" href="presentation-letters.html" target="_blank" rel="noopener">Открыть презентацию →</a>
          </div>
        </div>
      </section>
    `;

    document.getElementById('owl-hi').onclick = () => speak('Привет! Я Совёнок Буквик. Выбери урок — и будем учиться читать с удовольствием!');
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

  function renderLesson() {
    const { lesson, pos, task, mastery, feedback } = session;
    const mood = feedback ? (feedback.ok ? 'cheer' : 'think') : 'happy';
    const dots = lesson.tasks.map((_, i) => `<i class="${i < pos ? 'done' : i === pos ? 'cur' : ''}"></i>`).join('');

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

    let taskHtml = '';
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
        return `<button class="opt-card ${task.smallText ? 'small-text' : ''} ${cls}" data-ch="${idx}" ${session.answered ? 'disabled' : ''}>${opt}</button>`;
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
          <h4>${feedback.ok ? '⭐ Молодец! Всё верно!' : '📘 Давай разберём правило из Азбуки (ФГОС)'}</h4>
          ${!feedback.ok && task.rule ? `<div class="rc-rule">${task.rule}</div>` : ''}
          ${!feedback.ok && steps ? `<ol>${steps}</ol>` : ''}
          <div class="rc-sol">${task.explain}</div>
          <button type="button" class="p-btn ${feedback.ok ? 'green' : ''}" id="next-btn">${nextText}</button>
        </div>
      `;
    }

    ROOT.innerHTML = `
      ${renderTopBar()}
      <div class="lesson-wrap">
        <div class="prim-topbar" style="margin-bottom:14px">
          <button type="button" class="p-back" id="exit-lesson">← К урокам</button>
          <div class="step-dots">${dots}</div>
        </div>
        <div class="guide-row">
          <div class="guide-ava">${charSvg(lesson.char, mood)}</div>
          <div class="guide-bubble">
            <span>${task.q}</span>
            <button type="button" class="say-btn" id="say-q" title="Послушать задание">🔊</button>
          </div>
        </div>
        ${masteryHtml}
        <section class="board-card">
          ${taskHtml}
          ${fbHtml}
        </section>
      </div>
    `;

    document.getElementById('exit-lesson').onclick = renderHub;
    document.getElementById('say-q').onclick = () => speak(task.say || task.q);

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
  }

  function handleAnswer(ok, meta) {
    session.answered = true;
    session.feedback = Object.assign({ ok }, meta);
    if (ok) {
      progress.stars += 2;
      if (session.mastery) session.mastery.streak += 1;
      speak('Молодец! Всё верно!');
    } else {
      const base = session.lesson.tasks[session.pos];
      const hasAnalogs = Array.isArray(base.analogs) && base.analogs.length > 0;
      session.mastery = {
        streak: 0,
        target: hasAnalogs ? Math.min(2, base.analogs.length) : 1,
        idx: session.mastery ? session.mastery.idx + 1 : 0
      };
      speak('Ничего страшного! Давай разберём правило из Азбуки. ' + (session.task.rule || ''));
    }
    saveProgress(progress);
    renderLesson();
  }

  function goNext() {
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
    speak('Ура! Урок пройден! Ты большой молодец!');
    ROOT.innerHTML = `
      ${renderTopBar()}
      <div class="lesson-wrap">
        <section class="board-card" style="text-align:center;padding:36px 24px">
          <div style="width:140px;margin:0 auto 12px">${charSvg(L.char, 'cheer')}</div>
          <span class="fgos-chip">🎉 Урок ${L.num} пройден!</span>
          <h2 style="font-size:32px;margin:12px 0 8px">${L.title}</h2>
          <p style="font-size:18px;color:var(--muted);margin:0 0 22px">Ты отлично поработал(а) и собрал(а) новые звёзды! Всего у тебя уже ⭐ <b>${progress.stars}</b> звёзд.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="p-btn green" id="back-hub">К карте уроков</button>
            <a class="p-btn warm" href="presentation-reading.html" target="_blank" rel="noopener">Открыть презентацию Азбуки →</a>
          </div>
        </section>
      </div>
    `;
    document.getElementById('back-hub').onclick = renderHub;
  }

  renderHub();
})();
