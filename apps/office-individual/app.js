/* Логика курса «Индивидуальный курс. Word, Excel, PowerPoint» с Мудрой совой-айтишником */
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
      owlTimer = setTimeout(() => stage.classList.remove('is-cheer', 'is-explain'), 1800);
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
        if (l) owlSay(`Занятие ${l.num} (${l.slides}): «${l.title}». Открывайте нужные слайды презентации и отмечайте шаги!`, 'normal');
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

        <div class="lc-grid">
          <div class="lc-box">
            <h3>Практика на занятии (отмечайте ✓)</h3>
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
        state.checkedSteps[cb.dataset.step] = cb.checked;
        cb.closest('.step-check')?.classList.toggle('is-checked', cb.checked);
        saveState();
        if (cb.checked) owlSay(pick(COURSE.praiseStep), 'praise');
      });
    });

    document.getElementById('btn-mark-done')?.addEventListener('click', () => {
      const nextVal = !state.doneLessons[String(l.num)];
      state.doneLessons[String(l.num)] = nextVal;
      saveState();
      renderLessonNav();
      renderLessonStage();
      owlSay(nextVal ? pick(COURSE.praiseLesson) : `Сняли отметку с Занятия ${l.num} — можно вернуться к нему в любой момент.`, nextVal ? 'praise' : 'normal');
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
        ? `<div class="explain-box ok">
             <p class="explain-title">✓ Верно! ${q.praise}</p>
             <div class="explain-grid">
               <div class="explain-text"><p><strong>Как делать на практике:</strong> ${q.howToDo}</p></div>
               <div class="explain-demo">${escapeHtml(q.visualDemo)}</div>
             </div>
           </div>`
        : `<div class="explain-box" id="fb-${q.id}" hidden></div>`;

      return `<div class="q-card ${solved ? 'is-solved' : ''}">
        <div class="q-meta">
          <span class="q-num">Вопрос ${idx + 1} из ${quiz.questions.length}</span>
          <span class="q-slide">По презентации: ${q.slide}</span>
        </div>
        <p class="q-prompt">${q.prompt}</p>
        <div class="q-options">${opts}</div>
        ${fb}
      </div>`;
    }).join('');

    const finishHtml = allSolved ? `
      <div class="quiz-finish">
        <h3>Отличный результат! Все ${quiz.questions.length} вопросов решены!</h3>
        <p>Мудрая сова-айтишник ставит высший балл — вы отлично разобрались в этой программе!</p>
        <button type="button" class="btn-nav" id="reset-${quizKey}">Пройти тест заново</button>
      </div>
    ` : '';

    panel.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-head">
          <div>
            <h2>${quiz.title}</h2>
            <p style="margin:6px 0 0;color:var(--muted);font-size:15.5px">${quiz.subtitle}</p>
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
          owlSay(q.praise, 'praise');
          renderQuiz(quizKey);
        } else {
          btn.classList.add('is-wrong');
          const fb = document.getElementById('fb-' + qid);
          if (fb) {
            fb.hidden = false;
            fb.className = 'explain-box';
            fb.innerHTML = `
              <p class="explain-title">🦉 Мудрая сова объясняет — что, как и почему:</p>
              <div class="explain-grid">
                <div class="explain-text">
                  <p><strong>Почему не этот вариант:</strong> ${q.whyWrong}</p>
                  <p><strong>Как сделать правильно:</strong> ${q.howToDo}</p>
                  <p style="color:#92400E;font-weight:700">Попробуйте теперь выбрать правильный ответ выше!</p>
                </div>
                <div class="explain-demo">${escapeHtml(q.visualDemo)}</div>
              </div>
            `;
          }
          owlSay(`Не страшно! ${q.whyWrong} Смотрите подсказку в жёлтой карточке и выбирайте верный вариант!`, 'explain');
        }
      });
    });

    document.getElementById('reset-' + quizKey)?.addEventListener('click', () => {
      quiz.questions.forEach(q => { delete state.quizSolved[q.id]; });
      saveState();
      renderQuiz(quizKey);
      owlSay('Повторение — мать мастерства! Пройдём тест ещё разок на скорость!', 'normal');
    });
  }

  function setupTabsAndButtons() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panels = ['lessons', 'quiz-word', 'quiz-excel', 'quiz-ppt'];
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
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
        if (target === 'quiz-word') owlSay('Проверяем Word! Если ошибётесь — не беда, я тут же покажу, что, как и почему.', 'normal');
        else if (target === 'quiz-excel') owlSay('Тест по Excel: формулы, знак $ и фильтры! Мой ноутбук уже готов подсказывать.', 'normal');
        else if (target === 'quiz-ppt') owlSay('Тест по PowerPoint: дизайн, «Пипетка», «Трансформация» и показ F5. Поехали!', 'normal');
        else owlSay(`Открыто Занятие ${state.activeLesson}. Отмечайте шаги галочкой по мере выполнения!`, 'normal');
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
