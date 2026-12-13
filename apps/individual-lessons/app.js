/* Логика курса «Индивидуальные занятия» для Изольды (только текст, без озвучки) */
(() => {
  'use strict';

  const COURSE = window.IND_COURSE;
  const STORAGE_SUFFIX = 'individual-lessons:v1';

  let state = {
    activeLesson: 1,
    doneLessons: {},      // { "1": true, ... }
    checkedSteps: {},     // { "1_0": true, ... }
    quizSolved: {}        // { "q1_1": true, ... }
  };

  function getStorageKey() {
    try {
      if (window.Classroom && typeof Classroom.current === 'function') {
        const u = Classroom.current();
        if (u && u.id) return Classroom.prefix(u.id) + STORAGE_SUFFIX;
      }
    } catch {}
    return STORAGE_SUFFIX;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = {
          activeLesson: Number(parsed.activeLesson) || 1,
          doneLessons: parsed.doneLessons || {},
          checkedSteps: parsed.checkedSteps || {},
          quizSolved: parsed.quizSolved || {}
        };
      }
    } catch {}
  }

  function saveState() {
    try {
      const key = getStorageKey();
      const doneCount = Object.values(state.doneLessons).filter(Boolean).length;
      const quizCount = Object.values(state.quizSolved).filter(Boolean).length;
      const payload = {
        ...state,
        doneCount,
        totalLessons: COURSE.lessons.length,
        quizCount,
        totalQuiz: 12,
        updatedAt: Date.now()
      };
      localStorage.setItem(key, JSON.stringify(payload));
      if (window.ClassroomCloud && typeof ClassroomCloud.schedulePush === 'function') {
        ClassroomCloud.schedulePush();
      }
    } catch {}
    updateSummary();
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // Тёплая текстовая реакция Совушки (строго без звука!)
  let cheerTimer = null;
  function owlSay(text, praise = false) {
    const bubble = document.getElementById('owl-bubble');
    const stage = document.getElementById('owl-stage');
    if (bubble) {
      bubble.textContent = text;
      bubble.classList.toggle('is-praise', !!praise);
    }
    if (stage && praise) {
      stage.classList.remove('is-cheer');
      void stage.offsetWidth;
      stage.classList.add('is-cheer');
      clearTimeout(cheerTimer);
      cheerTimer = setTimeout(() => stage.classList.remove('is-cheer'), 1700);
    }
  }

  function updateSummary() {
    const el = document.getElementById('progress-summary');
    if (!el) return;
    const done = Object.values(state.doneLessons).filter(Boolean).length;
    const quiz = Object.values(state.quizSolved).filter(Boolean).length;
    el.textContent = `Занятий: ${done} из ${COURSE.lessons.length} · Тесты: ${quiz} из 12`;
  }

  // Визуальные макеты кнопок для тестов
  function renderVisual(type) {
    switch (type) {
      case 'dots':
        return '<div class="vis-dots" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><div class="vis-kbd">9 точек Google</div>';
      case 'undo':
        return '<div class="vis-undo" aria-hidden="true">↶</div><div class="vis-kbd">Ctrl + Z</div>';
      case 'format':
        return '<div class="vis-format" aria-hidden="true"><div class="vis-btn-b">B</div><div class="vis-btn-a">A<i></i></div></div><div class="vis-kbd">Панель текста</div>';
      case 'wrap':
        return '<div class="vis-wrap-pill">✓ Обтекание текстом</div><div class="vis-kbd">Кнопка под фото</div>';
      case 'save':
        return '<div style="font-size:48px;line-height:1" aria-hidden="true">💾</div><div class="vis-kbd">Ctrl + S (Word)</div>';
      case 'share':
        return '<div class="vis-share-pill">Настройки доступа</div><div class="vis-kbd">Роль: Читатель</div>';
      case 'crown':
        return '<div class="vis-crown">👑 Pro</div><div class="vis-kbd">Значок в Canva</div>';
      case 'frame':
        return '<div class="vis-frame" aria-hidden="true"></div><div class="vis-kbd">Элементы → Рамка</div>';
      case 'formats':
        return '<div class="vis-formats"><span class="vis-tag-png">PNG</span><span class="vis-tag-pdf">PDF</span></div><div class="vis-kbd">Скачать из Canva</div>';
      case 'downloads':
        return '<div style="font-size:48px;line-height:1" aria-hidden="true">📁</div><div class="vis-kbd">Папка «Загрузки»</div>';
      case 'f5':
        return '<div class="vis-keycap">F5</div><div class="vis-kbd">PowerPoint</div>';
      case 'esc':
        return '<div class="vis-keycap">Esc</div><div class="vis-kbd">Левый верхний угол</div>';
      default:
        return '';
    }
  }

  function renderLessonNav() {
    const nav = document.getElementById('lesson-nav');
    if (!nav) return;
    nav.innerHTML = COURSE.lessons.map(l => {
      const isCur = state.activeLesson === l.num;
      const isDone = !!state.doneLessons[String(l.num)];
      return `<button type="button" class="ln-btn ${isCur ? 'is-current' : ''} ${isDone ? 'is-done' : ''}" data-lesson="${l.num}">
        ${isDone ? '✓ ' : ''}Занятие ${l.num}
        <small>${l.short}</small>
      </button>`;
    }).join('');

    nav.querySelectorAll('.ln-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeLesson = Number(btn.dataset.lesson);
        saveState();
        renderLessonNav();
        renderLessonStage();
        const l = COURSE.lessons.find(x => x.num === state.activeLesson);
        if (l) {
          owlSay(`Открыли Занятие ${l.num}: «${l.title}». Не торопитесь, Изольда — идём шаг за шагом!`, false);
        }
      });
    });
  }

  function renderLessonStage() {
    const stage = document.getElementById('lesson-stage');
    if (!stage) return;
    const l = COURSE.lessons.find(x => x.num === state.activeLesson) || COURSE.lessons[0];
    const isDone = !!state.doneLessons[String(l.num)];

    const stepsHtml = l.steps.map((txt, idx) => {
      const k = `${l.num}_${idx}`;
      const checked = !!state.checkedSteps[k];
      return `<label class="step-check ${checked ? 'is-checked' : ''}">
        <input type="checkbox" data-step="${k}" ${checked ? 'checked' : ''}>
        <span><strong>Шаг ${idx + 1}.</strong> ${txt}</span>
      </label>`;
    }).join('');

    const hwHtml = l.homework.map(h => `<li>${h}</li>`).join('');
    const linkHtml = l.linkUrl
      ? `<a class="lc-ext-btn ${l.theme === 'canva' ? 'canva' : ''}" href="${l.linkUrl}" target="_blank" rel="noopener noreferrer">${l.linkLabel}</a>`
      : '';

    stage.innerHTML = `
      <article class="lesson-card">
        <div class="lc-head">
          <div>
            <span class="lc-badge ${l.theme}">${l.badge} · Занятие ${l.num} из 10</span>
            <h2>${l.title}</h2>
            <p class="lc-goal">${l.goal}</p>
          </div>
          ${linkHtml}
        </div>

        <div class="lc-grid">
          <div class="lc-box">
            <h3>Задание на занятии (отмечайте галочкой ✓)</h3>
            ${stepsHtml}
          </div>

          <div class="lc-box hw">
            <h3>Домашнее задание №${l.num}</h3>
            <ul class="hw-list">${hwHtml}</ul>
            <div class="lc-tip">${l.tip}</div>
          </div>
        </div>

        <div class="lc-footer">
          <button type="button" class="btn-nav" id="btn-prev-l" ${l.num <= 1 ? 'disabled' : ''}>← Предыдущее</button>
          <button type="button" class="btn-done ${isDone ? 'is-done' : ''}" id="btn-mark-done">
            ${isDone ? '✓ Занятие выполнено!' : 'Отметить занятие выполненным ✓'}
          </button>
          <button type="button" class="btn-nav" id="btn-next-l" ${l.num >= 10 ? 'disabled' : ''}>Следующее →</button>
        </div>
      </article>
    `;

    stage.querySelectorAll('input[data-step]').forEach(cb => {
      cb.addEventListener('change', () => {
        const k = cb.dataset.step;
        state.checkedSteps[k] = cb.checked;
        cb.closest('.step-check')?.classList.toggle('is-checked', cb.checked);
        saveState();
        if (cb.checked) {
          owlSay(pick(COURSE.praiseStep), true);
        }
      });
    });

    const btnDone = document.getElementById('btn-mark-done');
    if (btnDone) {
      btnDone.addEventListener('click', () => {
        const nextVal = !state.doneLessons[String(l.num)];
        state.doneLessons[String(l.num)] = nextVal;
        saveState();
        renderLessonNav();
        renderLessonStage();
        if (nextVal) {
          owlSay(pick(COURSE.praiseLesson), true);
        } else {
          owlSay(`Сняли отметку с Занятия ${l.num}. Можно спокойно вернуться к нему в любой момент, Изольда!`, false);
        }
      });
    }

    document.getElementById('btn-prev-l')?.addEventListener('click', () => {
      if (state.activeLesson > 1) {
        state.activeLesson--;
        saveState();
        renderLessonNav();
        renderLessonStage();
      }
    });
    document.getElementById('btn-next-l')?.addEventListener('click', () => {
      if (state.activeLesson < 10) {
        state.activeLesson++;
        saveState();
        renderLessonNav();
        renderLessonStage();
      }
    });
  }

  function renderQuiz(quizKey) {
    const panel = document.getElementById('panel-' + quizKey);
    const quiz = COURSE.quizzes[quizKey];
    if (!panel || !quiz) return;

    const solvedCount = quiz.questions.filter(q => state.quizSolved[q.id]).length;
    const allSolved = solvedCount === quiz.questions.length;

    const qHtml = quiz.questions.map((q, idx) => {
      const solved = !!state.quizSolved[q.id];
      const opts = q.options.map((opt, oi) => {
        const cls = solved && oi === q.correct ? 'is-correct' : '';
        return `<button type="button" class="q-opt ${cls}" data-qid="${q.id}" data-oi="${oi}" ${solved ? 'disabled' : ''}>
          ${oi + 1}. ${opt}
        </button>`;
      }).join('');

      const fb = solved
        ? `<div class="q-feedback ok">✓ ${q.praise}</div>`
        : `<div class="q-feedback" id="fb-${q.id}" hidden></div>`;

      return `<div class="q-card ${solved ? 'is-solved' : ''}" id="card-${q.id}">
        <div class="q-top">
          <div class="q-visual">${renderVisual(q.visualType)}</div>
          <div>
            <p class="q-title">Вопрос ${idx + 1} из ${quiz.questions.length}</p>
            <p class="q-prompt">${q.prompt}</p>
          </div>
        </div>
        <div class="q-options">${opts}</div>
        ${fb}
      </div>`;
    }).join('');

    const finishHtml = allSolved ? `
      <div class="quiz-finish">
        <h3>Прекрасно, Изольда! Все ${quiz.questions.length} вопросов решены верно!</h3>
        <p>Совушка машет вам крылышками — вы отлично разбираетесь во всех значках и кнопках!</p>
        <button type="button" class="btn-nav" id="reset-${quizKey}">Пройти этот тест ещё раз</button>
      </div>
    ` : '';

    panel.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-head">
          <div>
            <h2>${quiz.title}</h2>
            <p style="margin:6px 0 0;color:var(--muted);font-size:17px">${quiz.subtitle}</p>
          </div>
          <span class="quiz-score">Решено: ${solvedCount} из ${quiz.questions.length}</span>
        </div>
        ${qHtml}
        ${finishHtml}
      </div>
    `;

    panel.querySelectorAll('.q-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.qid;
        const oi = Number(btn.dataset.oi);
        const q = quiz.questions.find(x => x.id === qid);
        if (!q) return;

        if (oi === q.correct) {
          state.quizSolved[qid] = true;
          saveState();
          owlSay(q.praise, true);
          renderQuiz(quizKey);
        } else {
          btn.classList.add('is-wrong');
          const fb = document.getElementById('fb-' + qid);
          if (fb) {
            fb.hidden = false;
            fb.className = 'q-feedback hint';
            fb.textContent = q.hint;
          }
          owlSay(q.hint, false);
        }
      });
    });

    document.getElementById('reset-' + quizKey)?.addEventListener('click', () => {
      quiz.questions.forEach(q => { delete state.quizSolved[q.id]; });
      saveState();
      renderQuiz(quizKey);
      owlSay('Отличная идея повторить, Изольда! Давайте пройдём тест ещё разок спокойно и с удовольствием!', false);
    });
  }

  function setupTabsAndButtons() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabs.forEach(t => {
          const active = t.dataset.tab === target;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        ['lessons', 'quiz1', 'quiz2'].forEach(id => {
          const p = document.getElementById('panel-' + id);
          if (p) p.hidden = id !== target;
        });
        if (target === 'quiz1') {
          owlSay('Давайте проверим значки Google Документов и Word, Изольда! Выбирайте ответ спокойно — я подскажу, если нужно!', false);
        } else if (target === 'quiz2') {
          owlSay('А теперь значки Canva, папки «Загрузки» и PowerPoint! Уверенa, Изольда, вы справитесь на отлично!', false);
        } else {
          owlSay(`Мы на Занятии ${state.activeLesson}. Отмечайте выполненные шаги галочкой, Изольда!`, false);
        }
      });
    });

    document.getElementById('btn-start-lesson')?.addEventListener('click', () => {
      document.getElementById('work-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      owlSay(`Начинаем Занятие ${state.activeLesson}, Изольда! Спокойно читаем первый шаг — всё обязательно получится!`, true);
    });

    const btnKeys = document.getElementById('btn-toggle-keys');
    const drawer = document.getElementById('keys-drawer');
    if (btnKeys && drawer) {
      btnKeys.addEventListener('click', () => {
        const nextHidden = !drawer.hidden;
        drawer.hidden = nextHidden;
        btnKeys.setAttribute('aria-expanded', String(!nextHidden));
      });
    }
  }

  function boot() {
    loadState();
    setupTabsAndButtons();
    renderLessonNav();
    renderLessonStage();
    renderQuiz('quiz1');
    renderQuiz('quiz2');
    updateSummary();
  }

  // Ждём разблокировки страницы через access.js (если включена авторизация)
  const obs = new MutationObserver(() => {
    if (!document.documentElement.classList.contains('classroom-pending')) {
      obs.disconnect();
      boot();
    }
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (!document.documentElement.classList.contains('classroom-pending')) boot();
})();
