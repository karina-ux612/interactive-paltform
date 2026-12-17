/* Логика курса «Индивидуальный курс. Word, Excel, PowerPoint» — кнопки файлов + автопереход в тестах */
(() => {
  'use strict';

  const COURSE = window.OFFICE_COURSE;
  const STORAGE_SUFFIX = 'office-individual:v1';

  let state = {
    activeLesson: 1,
    doneLessons: {},
    checkedSteps: {},
    quizSolved: {}
  };

  // Текущий отображаемый вопрос в каждом тесте (пошаговый режим с автопереходом!)
  const quizCursor = { 'quiz-word': 0, 'quiz-excel': 0, 'quiz-ppt': 0 };
  let autoAdvanceTimer = null;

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
    // Ставим курсор каждого теста на первый нерешённый вопрос
    Object.entries(COURSE.quizzes).forEach(([key, quiz]) => {
      const idx = quiz.questions.findIndex(q => !state.quizSolved[q.id]);
      quizCursor[key] = idx >= 0 ? idx : quiz.questions.length;
    });
  }

  function saveState() {
    try {
      const doneCount = Object.values(state.doneLessons).filter(Boolean).length;
      const quizCount = Object.values(state.quizSolved).filter(Boolean).length;
      localStorage.setItem(getStorageKey(), JSON.stringify({
        ...state,
        doneCount,
        totalLessons: COURSE.lessons.length,
        quizCount,
        totalQuiz: 15,
        updatedAt: Date.now()
      }));
    } catch {}
    updateSummary();
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  let owlTimer = null;
  function owlSay(text, mode = 'normal') {
    const bubble = document.getElementById('owl-bubble');
    const stage = document.getElementById('owl-stage');
    if (bubble) {
      bubble.textContent = text;
      bubble.classList.toggle('is-praise', mode === 'praise');
      bubble.classList.toggle('is-explain', mode === 'explain');
    }
    if (stage) {
      stage.classList.remove('is-cheer', 'is-explain');
      void stage.offsetWidth;
      if (mode === 'praise') stage.classList.add('is-cheer');
      if (mode === 'explain') stage.classList.add('is-explain');
      clearTimeout(owlTimer);
      owlTimer = setTimeout(() => stage.classList.remove('is-cheer', 'is-explain'), 1600);
    }
  }

  function updateSummary() {
    const el = document.getElementById('progress-summary');
    if (!el) return;
    const done = Object.values(state.doneLessons).filter(Boolean).length;
    const quiz = Object.values(state.quizSolved).filter(Boolean).length;
    el.textContent = `Занятий: ${done} из ${COURSE.lessons.length} · Тесты: ${quiz} из 15`;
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
        if (l) owlSay(`Занятие ${l.num} (${l.slides}): нажмите кнопку файла задания — он сразу откроется в нужной программе!`, 'normal');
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
    const fileBoxHtml = l.fileUrl ? `
      <div class="file-launch-bar theme-${l.theme}">
        <div>
          <strong>Файл практики для этого занятия готов!</strong>
          <p>${l.fileHint}</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn-file theme-${l.theme}" href="${l.fileUrl}" download>${l.fileLabel}</a>
          ${l.file2Url ? `<a class="btn-file theme-excel" href="${l.file2Url}" download>${l.file2Label}</a>` : ''}
        </div>
      </div>
    ` : '';

    stage.innerHTML = `
      <article class="lesson-card">
        <div class="lc-head">
          <div>
            <div class="lc-badges">
              <span class="lc-badge ${l.theme}">${l.badge} · Занятие ${l.num} из 10</span>
              <span class="lc-slide-ref">Презентация: ${l.slides}</span>
            </div>
            <h2>${l.title}</h2>
            <p class="lc-goal">${l.goal}</p>
          </div>
        </div>

        ${fileBoxHtml}

        <div class="lc-grid">
          <div class="lc-box">
            <h3>Практическое задание (отмечайте выполненные пункты)</h3>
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
          <button type="button" class="btn-nav ${isDone && l.num < 10 ? 'is-next-ready' : ''}" id="btn-next-l" ${l.num >= 10 ? 'disabled' : ''}>
            ${l.num < 10 ? `Перейти к Занятию ${l.num + 1} →` : 'Финал курса'}
          </button>
        </div>
      </article>
    `;

    // Автоматический зачёт занятия, когда все шаги отмечены!
    stage.querySelectorAll('input[data-step]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.checkedSteps[cb.dataset.step] = cb.checked;
        cb.closest('.step-check')?.classList.toggle('is-checked', cb.checked);
        const allStepsDone = l.steps.every((_, idx) => !!state.checkedSteps[`${l.num}_${idx}`]);
        if (allStepsDone && !state.doneLessons[String(l.num)]) {
          state.doneLessons[String(l.num)] = true;
          saveState();
          renderLessonNav();
          renderLessonStage();
          owlSay(pick(COURSE.praiseLesson), 'praise');
          return;
        }
        saveState();
        if (cb.checked) owlSay(pick(COURSE.praiseStep), 'praise');
      });
    });

    stage.querySelector('.btn-file')?.addEventListener('click', () => {
      owlSay('Файл задания скачивается! Нажмите на него в браузере — он сразу откроется в нужной программе на компьютере.', 'praise');
    });

    document.getElementById('btn-mark-done')?.addEventListener('click', () => {
      const nextVal = !state.doneLessons[String(l.num)];
      state.doneLessons[String(l.num)] = nextVal;
      saveState();
      renderLessonNav();
      renderLessonStage();
      owlSay(nextVal ? pick(COURSE.praiseLesson) : `Сняли отметку с Занятия ${l.num}.`, nextVal ? 'praise' : 'normal');
    });

    document.getElementById('btn-prev-l')?.addEventListener('click', () => {
      if (state.activeLesson > 1) { state.activeLesson--; saveState(); renderLessonNav(); renderLessonStage(); }
    });
    document.getElementById('btn-next-l')?.addEventListener('click', () => {
      if (state.activeLesson < 10) { state.activeLesson++; saveState(); renderLessonNav(); renderLessonStage(); }
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
  }

  // Пошаговый тест (1 вопрос на экране) с автоматическим переключением при верном ответе!
  function renderQuiz(quizKey) {
    const panel = document.getElementById('panel-' + quizKey);
    const quiz = COURSE.quizzes[quizKey];
    if (!panel || !quiz) return;

    const total = quiz.questions.length;
    const solvedCount = quiz.questions.filter(q => state.quizSolved[q.id]).length;
    const curIdx = quizCursor[quizKey] ?? 0;

    // Полоска шагов теста (можно перепрыгнуть на любой вопрос кликом)
    const dotsHtml = quiz.questions.map((q, i) => {
      const isS = !!state.quizSolved[q.id];
      const isC = i === curIdx;
      return `<button type="button" class="q-dot ${isC ? 'is-cur' : ''} ${isS ? 'is-ok' : ''}" data-jump="${i}">${i + 1}</button>`;
    }).join('');

    if (curIdx >= total) {
      panel.innerHTML = `
        <div class="quiz-wrap">
          <div class="quiz-head">
            <div><h2>${quiz.title}</h2></div>
            <span class="quiz-score">Решено: ${solvedCount} из ${total}</span>
          </div>
          <div class="q-dots">${dotsHtml}</div>
          <div class="quiz-finish">
            <h3>Отличный результат! Все ${total} вопросов решены!</h3>
            <p>Мудрая сова ставит зачёт — можно переходить к следующему тесту или вернуться к практике.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
              <button type="button" class="btn-nav" id="reset-${quizKey}">Пройти этот тест ещё раз</button>
              <button type="button" class="btn-primary" id="next-tab-${quizKey}">К следующему разделу →</button>
            </div>
          </div>
        </div>
      `;
      bindQuizDots(panel, quizKey);
      document.getElementById('reset-' + quizKey)?.addEventListener('click', () => {
        quiz.questions.forEach(q => { delete state.quizSolved[q.id]; });
        quizCursor[quizKey] = 0;
        saveState();
        renderQuiz(quizKey);
        owlSay('Пройдём тест ещё разок на скорость!', 'normal');
      });
      document.getElementById('next-tab-' + quizKey)?.addEventListener('click', () => {
        const order = ['quiz-word', 'quiz-excel', 'quiz-ppt', 'lessons'];
        const nextTab = order[(order.indexOf(quizKey) + 1) % order.length];
        document.querySelector(`.tab-btn[data-tab="${nextTab}"]`)?.click();
      });
      return;
    }

    const q = quiz.questions[curIdx];
    const solved = !!state.quizSolved[q.id];
    const opts = q.options.map((opt, oi) => {
      const cls = solved && oi === q.correct ? 'is-correct' : '';
      return `<button type="button" class="q-opt ${cls}" data-oi="${oi}" ${solved ? 'disabled' : ''}>${opt}</button>`;
    }).join('');

    const fb = solved
      ? `<div class="explain-box ok">
           <p class="explain-title">✓ Верно! ${q.praise}</p>
           <div class="explain-grid">
             <div class="explain-text"><p>${q.howToDo}</p></div>
             <div class="explain-demo">${escapeHtml(q.visualDemo)}</div>
           </div>
           <div style="margin-top:12px">
             <button type="button" class="btn-primary" id="btn-q-next">Следующий вопрос →</button>
           </div>
         </div>`
      : `<div class="explain-box" id="fb-${q.id}" hidden></div>`;

    panel.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-head">
          <div>
            <h2>${quiz.title}</h2>
            <p style="margin:4px 0 0;color:var(--muted);font-size:15px">${quiz.subtitle}</p>
          </div>
          <span class="quiz-score">Решено: ${solvedCount} из ${total}</span>
        </div>
        <div class="q-dots">${dotsHtml}</div>
        <div class="q-card ${solved ? 'is-solved' : ''}">
          <div class="q-meta">
            <span class="q-num">Вопрос ${curIdx + 1} из ${total}</span>
            <span class="q-slide">По презентации: ${q.slide}</span>
          </div>
          <p class="q-prompt">${q.prompt}</p>
          <div class="q-options">${opts}</div>
          ${fb}
        </div>
      </div>
    `;

    bindQuizDots(panel, quizKey);

    document.getElementById('btn-q-next')?.addEventListener('click', () => {
      clearTimeout(autoAdvanceTimer);
      quizCursor[quizKey] = curIdx + 1;
      renderQuiz(quizKey);
    });

    panel.querySelectorAll('.q-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const oi = Number(btn.dataset.oi);
        if (oi === q.correct) {
          state.quizSolved[q.id] = true;
          saveState();
          owlSay(q.praise + ' Переключаю на следующий вопрос…', 'praise');
          renderQuiz(quizKey);
          // Плавный автопереход через 1.4 секунды!
          clearTimeout(autoAdvanceTimer);
          autoAdvanceTimer = setTimeout(() => {
            if (quizCursor[quizKey] === curIdx) {
              quizCursor[quizKey] = curIdx + 1;
              renderQuiz(quizKey);
            }
          }, 1400);
        } else {
          btn.classList.add('is-wrong');
          const fb = document.getElementById('fb-' + q.id);
          if (fb) {
            fb.hidden = false;
            fb.className = 'explain-box';
            fb.innerHTML = `
              <p class="explain-title">🦉 Мудрая сова объясняет — что, как и почему:</p>
              <div class="explain-grid">
                <div class="explain-text">
                  <p><strong>Почему не этот вариант:</strong> ${q.whyWrong}</p>
                  <p><strong>Как правильно:</strong> ${q.howToDo}</p>
                </div>
                <div class="explain-demo">${escapeHtml(q.visualDemo)}</div>
              </div>
            `;
          }
          owlSay(`Разбираем: ${q.whyWrong} Выбирайте правильный вариант!`, 'explain');
        }
      });
    });
  }

  function bindQuizDots(panel, quizKey) {
    panel.querySelectorAll('.q-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        clearTimeout(autoAdvanceTimer);
        quizCursor[quizKey] = Number(dot.dataset.jump);
        renderQuiz(quizKey);
      });
    });
  }

  function setupTabsAndButtons() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panels = ['lessons', 'quiz-word', 'quiz-excel', 'quiz-ppt'];
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        clearTimeout(autoAdvanceTimer);
        const target = btn.dataset.tab;
        tabs.forEach(t => {
          const act = t.dataset.tab === target;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        panels.forEach(id => {
          const p = document.getElementById('panel-' + id);
          if (p) p.hidden = id !== target;
        });
        if (target === 'quiz-word') owlSay('Тест по Word: горячие клавиши и рабочие стандарты. При верном ответе переключу дальше сам!', 'normal');
        else if (target === 'quiz-excel') owlSay('Тест по Excel: формулы, F4 ($) и печать. Если ошибётесь — сразу объясню что, как и почему!', 'normal');
        else if (target === 'quiz-ppt') owlSay('Тест по PowerPoint: F5, «Пипетка», «Трансформация» и PDF. Погнали!', 'normal');
        else owlSay(`Занятие ${state.activeLesson}. Открывайте файл практики и отмечайте выполненные пункты!`, 'normal');
      });
    });

    document.getElementById('btn-start')?.addEventListener('click', () => {
      document.getElementById('work-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const btnKeys = document.getElementById('btn-hotkeys');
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
    renderQuiz('quiz-word');
    renderQuiz('quiz-excel');
    renderQuiz('quiz-ppt');
    updateSummary();
  }

  const obs = new MutationObserver(() => {
    if (!document.documentElement.classList.contains('classroom-pending')) {
      obs.disconnect();
      boot();
    }
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (!document.documentElement.classList.contains('classroom-pending')) boot();
})();
