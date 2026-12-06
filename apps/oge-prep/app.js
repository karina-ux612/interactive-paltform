/* Интерактивная платформа «Подготовка к ОГЭ» (9 класс):
   Математика, Обществознание, разбор ошибок по ФИПИ/ФГОС, закрепление на похожих задачах и сохранение прогресса. */
(() => {
  'use strict';

  const DATA = window.OGE_DATA;
  const ROOT = document.getElementById('oge-root');
  const STORAGE_BASE = 'oge-prep:v1';

  function storageKey() {
    return typeof Classroom !== 'undefined' && Classroom.current()
      ? Classroom.dataKey(STORAGE_BASE)
      : STORAGE_BASE;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(storageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return Object.assign({ modules: {}, points: 0, streak: 0, bestStreak: 0 }, parsed);
        }
      }
    } catch { /* ignore */ }
    return { modules: {}, points: 0, streak: 0, bestStreak: 0 };
  }

  function saveProgress(state) {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(state));
    } catch { /* ignore */ }
  }

  let progress = loadProgress();
  let activeTab = 'math';
  let session = null;

  function normAnswer(s) {
    return String(s ?? '').trim().replace(/\s+/g, '').replace(/\./g, ',').replace(/−/g, '-').toLowerCase();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function allModules() {
    return [...DATA.subjects.math.modules, ...DATA.subjects.social.modules];
  }

  function renderHeader() {
    const mods = allModules();
    const doneCount = mods.filter(m => progress.modules[m.id]?.done).length;
    return `
      <div class="oge-topbar">
        <a class="back-link" href="../../index.html">← Все курсы</a>
        <div class="stats-strip">
          <div class="stat-pill ok">Пройдено модулей: <b>${doneCount} / ${mods.length}</b></div>
          <div class="stat-pill">Баллы ОГЭ: <b>${progress.points}</b></div>
          <div class="stat-pill hot">Лучшая серия: <b>${progress.bestStreak}</b></div>
        </div>
      </div>
    `;
  }

  function renderHub() {
    session = null;
    const isSlides = activeTab === 'slides';
    const subj = !isSlides ? DATA.subjects[activeTab] : null;

    let bodyHtml = '';
    if (isSlides) {
      bodyHtml = `
        <div class="pres-cards">
          <div class="pres-card">
            <span class="mod-tag" style="align-self:flex-start">9 класс · Математика · 8 слайдов</span>
            <h3>📐 ОГЭ по математике: формулы, ловушки и стратегия на «5»</h3>
            <p>Интерактивная презентация отдельным файлом: структура экзамена и шкала баллов, дроби и степени, квадратные уравнения, геометрия треугольников и площадей, вероятность и графики.</p>
            <a class="oge-btn" href="presentation-math.html" target="_blank" rel="noopener">Открыть презентацию по математике →</a>
          </div>
          <div class="pres-card">
            <span class="mod-tag" style="align-self:flex-start;background:rgba(225,29,72,.2);color:#FECDD3;border-color:rgba(251,113,133,.4)">9 класс · Обществознание · 8 слайдов</span>
            <h3>⚖️ ОГЭ по обществознанию: 6 блоков ФИПИ и Конституция РФ</h3>
            <p>Интерактивная презентация отдельным файлом: сферы общества, экономика и налоги, разделение властей РФ, права гражданина, юридическая ответственность и алгоритмы ответов.</p>
            <a class="oge-btn" href="presentation-social.html" target="_blank" rel="noopener">Открыть презентацию по обществознанию →</a>
          </div>
        </div>
      `;
    } else {
      const cards = subj.modules.map(m => {
        const st = progress.modules[m.id] || {};
        const solved = st.solved || 0;
        const pct = st.done ? 100 : Math.min(95, Math.round((solved / m.tasks.length) * 100));
        return `
          <article class="mod-card ${subj.id}">
            <div class="mod-head">
              <span class="mod-tag">${m.tag}</span>
              <span class="mod-status ${st.done ? 'done' : ''}">${st.done ? '✓ Освоено' : (solved ? 'В процессе' : 'Не начато')}</span>
            </div>
            <h3>${m.title}</h3>
            <p>${m.desc}</p>
            <div class="mod-prog"><i style="width:${pct}%"></i></div>
            <button class="oge-btn" data-start="${subj.id}:${m.id}">${st.done ? 'Повторить модуль' : 'Начать тренировку'} →</button>
          </article>
        `;
      }).join('');
      bodyHtml = `<div class="modules-grid">${cards}</div>`;
    }

    ROOT.innerHTML = `
      ${renderHeader()}
      <section class="oge-hero">
        <span class="oge-hero-badge">● 9 класс · Экзаменационная подготовка ФИПИ</span>
        <h1>Подготовка к <span>ОГЭ</span></h1>
        <p>Интерактивные тренажёры по математике и обществознанию с разбором ошибок по правилам ФИПИ/ФГОС, автоматическим закреплением сложных тем на похожих заданиях и учебными презентациями.</p>
      </section>

      <nav class="course-tabs" aria-label="Предметы ОГЭ">
        <button class="ctab ${activeTab === 'math' ? 'active' : ''}" data-subj="math">📐 Математика ОГЭ</button>
        <button class="ctab ${activeTab === 'social' ? 'active' : ''}" data-subj="social">⚖️ Обществознание ОГЭ</button>
        <button class="ctab ${activeTab === 'slides' ? 'active' : ''}" data-subj="slides">📽️ Презентации (9 класс)</button>
      </nav>

      ${bodyHtml}

      ${!isSlides ? `
        <section class="pres-strip">
          <h2>📽️ Учебные презентации для 9 класса (отдельные файлы)</h2>
          <p>Удобно открывать на интерактивной доске на уроке, повторять теорию перед пробником или распечатать в PDF.</p>
          <div class="pres-cards">
            <div class="pres-card">
              <h3>📐 Математика ОГЭ: формулы и стратегия на «5»</h3>
              <p>8 слайдов с ключевыми формулами ФИПИ, ловушками и мини-проверками.</p>
              <a class="oge-btn secondary" href="presentation-math.html" target="_blank" rel="noopener">Открыть презентацию →</a>
            </div>
            <div class="pres-card">
              <h3>⚖️ Обществознание ОГЭ: 6 блоков ФИПИ и Конституция</h3>
              <p>8 слайдов по экономике, политике, праву и духовной сфере.</p>
              <a class="oge-btn secondary" href="presentation-social.html" target="_blank" rel="noopener">Открыть презентацию →</a>
            </div>
          </div>
        </section>
      ` : ''}
    `;

    ROOT.querySelectorAll('.ctab').forEach(btn => {
      btn.onclick = () => { activeTab = btn.dataset.subj; renderHub(); };
    });
    ROOT.querySelectorAll('[data-start]').forEach(btn => {
      btn.onclick = () => {
        const [sid, mid] = btn.dataset.start.split(':');
        startModule(sid, mid);
      };
    });
  }

  function startModule(subjId, modId) {
    const subj = DATA.subjects[subjId];
    const mod = subj.modules.find(m => m.id === modId);
    if (!mod) return;
    session = {
      subj,
      mod,
      pos: 0,
      errors: 0,
      firstTryOk: 0,
      mastery: null, // { streak, target, analogIdx }
      currentTask: null,
      answered: false,
      feedback: null
    };
    loadCurrentTask(null);
    renderTrainer();
  }

  function loadCurrentTask(overrideTask) {
    const base = session.mod.tasks[session.pos];
    session.currentTask = overrideTask ? Object.assign({}, base, overrideTask) : base;
    session.answered = false;
    session.feedback = null;
    session.matchState = null;
  }

  function renderTrainer() {
    const { subj, mod, pos, currentTask, mastery, feedback } = session;
    const dots = mod.tasks.map((_, i) => `<i class="${i < pos ? 'done' : i === pos ? 'cur' : ''}"></i>`).join('');

    let masteryHtml = '';
    if (mastery) {
      const mDots = Array.from({ length: mastery.target }, (_, i) => `<span class="${i < mastery.streak ? 'ok' : ''}"></span>`).join('');
      const left = Math.max(1, mastery.target - mastery.streak);
      masteryHtml = `
        <div class="mastery-bar">
          <span>🎯 Режим закрепления правила: решите ещё <b>${left}</b> ${left === 1 ? 'похожее задание' : 'похожих задания'} подряд без ошибок</span>
          <span class="mastery-dots">${mDots}</span>
        </div>
      `;
    }

    let interactiveHtml = '';
    if (currentTask.type === 'choice') {
      const letters = ['А', 'Б', 'В', 'Г'];
      interactiveHtml = `<div class="choice-list">` + currentTask.options.map((opt, idx) => {
        let cls = '';
        if (feedback) {
          if (idx === currentTask.a) cls = 'right';
          else if (idx === feedback.picked) cls = 'wrong';
        }
        return `<button class="choice-btn ${cls}" data-choice="${idx}" ${session.answered ? 'disabled' : ''}>
          <span class="idx">${letters[idx] || (idx + 1)}</span>
          <span>${opt}</span>
        </button>`;
      }).join('') + `</div>`;
    } else if (currentTask.type === 'input') {
      interactiveHtml = `
        <form class="blank-box" id="blank-form">
          <input class="blank-input" id="blank-val" type="text" placeholder="Введите ответ (например: 6 или 0,3)" autocomplete="off" ${session.answered ? 'disabled' : ''} value="${feedback?.entered ? feedback.entered.replace(/"/g, '&quot;') : ''}">
          <button class="oge-btn" type="submit" ${session.answered ? 'disabled' : ''}>Проверить ответ</button>
        </form>
      `;
    } else if (currentTask.type === 'match') {
      if (!session.matchState) {
        session.matchState = {
          left: currentTask.pairs.map((p, i) => ({ i, t: p[0], done: false })),
          right: shuffle(currentTask.pairs.map((p, i) => ({ i, t: p[1], done: false }))),
          selL: null,
          hadError: false
        };
      }
      const ms = session.matchState;
      interactiveHtml = `
        <div class="match-grid">
          <div class="match-col">
            ${ms.left.map((it, idx) => `<button class="match-item ${it.done ? 'done' : ms.selL === idx ? 'sel' : ''}" data-ml="${idx}" ${it.done ? 'disabled' : ''}>${it.t}</button>`).join('')}
          </div>
          <div class="match-col">
            ${ms.right.map((it, idx) => `<button class="match-item ${it.done ? 'done' : ''}" data-mr="${idx}" ${it.done ? 'disabled' : ''}>${it.t}</button>`).join('')}
          </div>
        </div>
      `;
    }

    let feedbackHtml = '';
    if (feedback) {
      const stepsHtml = (currentTask.steps || []).map(st => `<li>${st}</li>`).join('');
      const nextLabel = feedback.ok
        ? (mastery && mastery.streak < mastery.target ? 'Решить похожее задание →' : (pos < mod.tasks.length - 1 ? 'Следующее задание →' : 'Завершить модуль →'))
        : 'Понятно! Закреплю на похожем задании →';

      feedbackHtml = `
        <div class="explain-box ${feedback.ok ? 'ok-box' : ''}">
          <h4>${feedback.ok ? '✓ Верно! Отличная работа' : '📘 Разбор ошибки по правилам ФИПИ / ФГОС'}</h4>
          ${!feedback.ok && currentTask.rule ? `<div class="explain-rule"><b>Правило:</b> ${currentTask.rule}</div>` : ''}
          ${!feedback.ok && stepsHtml ? `<ol class="explain-steps">${stepsHtml}</ol>` : ''}
          <div class="explain-sol">${currentTask.explain}</div>
          <button class="oge-btn ${feedback.ok ? 'ok' : ''}" id="next-step-btn">${nextLabel}</button>
        </div>
      `;
    }

    ROOT.innerHTML = `
      ${renderHeader()}
      <div class="trainer-wrap">
        <div class="trainer-head">
          <button class="back-link" id="exit-mod">← К модулям (${subj.title})</button>
          <div class="trainer-dots">${dots}</div>
        </div>
        ${masteryHtml}
        <section class="task-card">
          <div class="task-meta">
            <span class="task-badge">${currentTask.fipi || mod.tag}</span>
            <span class="mod-status">Задание ${pos + 1} из ${mod.tasks.length}</span>
          </div>
          <h2 class="task-q">${currentTask.q}</h2>
          ${interactiveHtml}
          ${feedbackHtml}
        </section>
      </div>
    `;

    document.getElementById('exit-mod').onclick = renderHub;

    if (currentTask.type === 'choice' && !session.answered) {
      ROOT.querySelectorAll('[data-choice]').forEach(btn => {
        btn.onclick = () => handleResult(Number(btn.dataset.choice) === currentTask.a, { picked: Number(btn.dataset.choice) });
      });
    } else if (currentTask.type === 'input' && !session.answered) {
      const form = document.getElementById('blank-form');
      const inp = document.getElementById('blank-val');
      inp.focus();
      form.onsubmit = e => {
        e.preventDefault();
        const val = inp.value.trim();
        if (!val) return;
        handleResult(normAnswer(val) === normAnswer(currentTask.answer), { entered: val });
      };
    } else if (currentTask.type === 'match' && !session.answered) {
      const ms = session.matchState;
      ROOT.querySelectorAll('[data-ml]').forEach(btn => {
        btn.onclick = () => { ms.selL = Number(btn.dataset.ml); renderTrainer(); };
      });
      ROOT.querySelectorAll('[data-mr]').forEach(btn => {
        btn.onclick = () => {
          if (ms.selL === null) return;
          const rIdx = Number(btn.dataset.mr);
          if (ms.left[ms.selL].i === ms.right[rIdx].i) {
            ms.left[ms.selL].done = true;
            ms.right[rIdx].done = true;
            ms.selL = null;
            if (ms.left.every(x => x.done)) {
              handleResult(!ms.hadError, {});
            } else {
              renderTrainer();
            }
          } else {
            ms.hadError = true;
            btn.classList.add('sel');
            setTimeout(() => btn.classList.remove('sel'), 400);
            handleResult(false, {});
          }
        };
      });
    }

    const nextBtn = document.getElementById('next-step-btn');
    if (nextBtn) {
      nextBtn.onclick = advanceAfterFeedback;
    }
  }

  function handleResult(isOk, meta) {
    session.answered = true;
    session.feedback = Object.assign({ ok: isOk }, meta);

    if (isOk) {
      progress.points += 10;
      progress.streak += 1;
      progress.bestStreak = Math.max(progress.bestStreak, progress.streak);
      if (!session.mastery) {
        session.firstTryOk += 1;
      } else {
        session.mastery.streak += 1;
      }
    } else {
      session.errors += 1;
      progress.streak = 0;
      const base = session.mod.tasks[session.pos];
      const hasAnalogs = Array.isArray(base.analogs) && base.analogs.length > 0;
      session.mastery = {
        streak: 0,
        target: hasAnalogs ? Math.min(2, base.analogs.length) : 1,
        analogIdx: session.mastery ? (session.mastery.analogIdx + 1) : 0
      };
    }
    saveProgress(progress);
    renderTrainer();
  }

  function advanceAfterFeedback() {
    const base = session.mod.tasks[session.pos];
    if (session.mastery && session.mastery.streak < session.mastery.target) {
      if (Array.isArray(base.analogs) && base.analogs.length) {
        const nextAnalog = base.analogs[session.mastery.analogIdx % base.analogs.length];
        session.mastery.analogIdx += 1;
        loadCurrentTask(nextAnalog);
      } else {
        loadCurrentTask(null);
      }
      renderTrainer();
      return;
    }

    // Текущее задание (или закрепление) освоено!
    session.mastery = null;
    const modSt = progress.modules[session.mod.id] = progress.modules[session.mod.id] || { solved: 0, done: false };
    modSt.solved = Math.max(modSt.solved, session.pos + 1);

    if (session.pos < session.mod.tasks.length - 1) {
      session.pos += 1;
      loadCurrentTask(null);
      saveProgress(progress);
      renderTrainer();
    } else {
      modSt.done = true;
      modSt.finishedAt = Date.now();
      saveProgress(progress);
      renderSummary();
    }
  }

  function renderSummary() {
    const { mod, subj, errors } = session;
    ROOT.innerHTML = `
      ${renderHeader()}
      <div class="trainer-wrap">
        <section class="task-card summary-card">
          <span class="oge-hero-badge">✓ Модуль завершён</span>
          <h2 style="font-size:32px;margin:16px 0 8px">${mod.title}</h2>
          <div class="summary-score">+${mod.tasks.length * 10} баллов</div>
          <p style="color:var(--muted);max-width:48ch;margin:0 auto 24px">
            ${errors === 0
              ? 'Идеальный результат! Все задания решены с первой попытки без единой ошибки.'
              : 'Все сложные правила разобраны по ФИПИ и успешно закреплены на похожих заданиях!'}
          </p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <button class="oge-btn" id="back-to-hub">Вернуться к модулям (${subj.title})</button>
            <a class="oge-btn secondary" href="${subj.id === 'math' ? 'presentation-math.html' : 'presentation-social.html'}" target="_blank" rel="noopener">Открыть презентацию по предмету →</a>
          </div>
        </section>
      </div>
    `;
    document.getElementById('back-to-hub').onclick = renderHub;
  }

  renderHub();
})();
