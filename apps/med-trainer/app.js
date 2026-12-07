/* Интерактивная логика курса «Медицинский тренажёр» (4 пары: 2 лекции, тест с 1 попыткой, учебный тренажёр) */
(() => {
  'use strict';

  const D = window.MedTrainerData;
  const STORAGE_SUFFIX = 'med-trainer:v1';

  let currentPair = 1;
  let simTab = 'tasks';
  let patientSearch = '';
  let emrFilter = '';
  let selectedCardPid = 'П-005';
  let showEmrForm = false;
  let showNursingForm = false;

  // Сессия тестирования (в памяти до нажатия «Завершить»)
  let examActive = false;
  let examIndex = 0;
  let examDraft = {};

  function storageKey() {
    const u = window.Classroom?.current?.();
    return u ? (Classroom.prefix(u.id) + STORAGE_SUFFIX) : ('guest:' + STORAGE_SUFFIX);
  }

  function defaultState() {
    return {
      test: { submitted: false, score: null, maxScore: 77, grade: null, finishedAt: null },
      sim: {
        answers: { 1: '', 2: '', 3: '', 4: '', 5: '', 6: '', 7: '', 8: '' },
        checked: false,
        correctCount: 0,
        taskResults: {},
        grade: null,
        emrAdded: [],
        emrFixedP009: null,
        nursingAdded: [],
        ordersPatch: {}
      },
      avgGrade: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(storageKey());
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const def = defaultState();
      return {
        test: Object.assign(def.test, parsed.test || {}),
        sim: Object.assign(def.sim, parsed.sim || {}),
        avgGrade: parsed.avgGrade ?? null
      };
    } catch {
      return defaultState();
    }
  }

  function computeAverage(st) {
    if (st.test.grade != null && st.sim.grade != null) {
      const avg = (Number(st.test.grade) + Number(st.sim.grade)) / 2;
      st.avgGrade = Math.round(avg * 10) / 10;
    } else {
      st.avgGrade = null;
    }
  }

  function saveState(st) {
    computeAverage(st);
    try { localStorage.setItem(storageKey(), JSON.stringify(st)); } catch { /* ignore */ }
    renderGrades(st);
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function patientById(pid) {
    return D.PATIENTS.find(p => p.id === pid);
  }
  function fullName(pid) {
    const p = patientById(pid);
    return p ? `${p.last} ${p.first} ${p.middle}` : pid;
  }

  function getEmrList(st) {
    const base = D.INITIAL_EMR.map(r => {
      if (r.rowId === 9 && st.sim.emrFixedP009 != null) {
        return Object.assign({}, r, { temp: st.sim.emrFixedP009, fixedByUser: true });
      }
      return r;
    });
    return base.concat((st.sim.emrAdded || []).map(r => Object.assign({}, r, { isUser: true })));
  }

  function getNursingList(st) {
    return D.INITIAL_NURSING.concat((st.sim.nursingAdded || []).map(r => Object.assign({}, r, { isUser: true })));
  }

  function getOrdersList(st) {
    return D.INITIAL_ORDERS.map(o => Object.assign({}, o, st.sim.ordersPatch?.[o.id] || {}));
  }

  function calcBmi(h, w) {
    const hm = Number(h) / 100;
    if (!hm || !Number(w)) return '—';
    return (Number(w) / (hm * hm)).toFixed(1);
  }

  function checkEmrRow(r) {
    const t = Number(String(r.temp).replace(',', '.'));
    const p = Number(r.pulse);
    const s = Number(r.sys);
    const d = Number(r.dia);
    const sp = r.spo2 === '' || r.spo2 == null ? 98 : Number(r.spo2);
    if (isNaN(t) || t < 35 || t > 42) return false;
    if (isNaN(p) || p < 40 || p > 180) return false;
    if (isNaN(s) || s < 70 || s > 240) return false;
    if (isNaN(d) || d < 40 || d > 140 || d >= s) return false;
    if (isNaN(sp) || sp < 70 || sp > 100) return false;
    return true;
  }

  function orderStatus(o) {
    if (o.done === 'Да') return { text: 'Выполнено', cls: 'pill-ok' };
    if (o.reason) return { text: 'Не выполнено: ' + o.reason, cls: 'pill-warn' };
    if (o.dueDate < D.SIM_DATE) return { text: 'Просрочено', cls: 'pill-err' };
    return { text: 'Назначено', cls: 'pill-info' };
  }

  function labStatus(l) {
    if (l.result) return { text: 'Результат получен', cls: 'pill-ok' };
    if (l.doneDate) return { text: 'Выполнено, результат ожидается', cls: 'pill-warn' };
    if (l.refDate) return { text: 'Направлено', cls: 'pill-info' };
    return { text: 'Не оформлено', cls: 'pill-err' };
  }

  function daysBetween(start, end) {
    const a = new Date(start + 'T00:00:00');
    const b = new Date((end || D.SIM_DATE) + 'T00:00:00');
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function normId(val) {
    return String(val || '').trim().toUpperCase().replace(/^P/, 'П').replace(/\s+/g, '').replace(/^П(\d)/, 'П-$1');
  }

  function renderGrades(st) {
    const gTest = document.getElementById('g-test');
    const gSim = document.getElementById('g-sim');
    const gAvg = document.getElementById('g-avg');
    if (gTest) gTest.textContent = st.test.grade != null ? String(st.test.grade) : '—';
    if (gSim) gSim.textContent = st.sim.grade != null ? String(st.sim.grade) : '—';
    if (gAvg) {
      if (st.avgGrade != null) {
        gAvg.textContent = String(st.avgGrade).replace('.', ',');
      } else {
        gAvg.textContent = '—';
      }
    }
  }

  /* ====== РЕНДЕР ЛЕКЦИЙ (Пары 1 и 3) ====== */
  function renderLecture(stage, pairNum) {
    const lec = D.LECTURES.find(l => l.pair === pairNum);
    const nextPair = pairNum === 1 ? 2 : 4;
    const nextLabel = pairNum === 1 ? 'Перейти к Паре 2: Онлайн-тестирование →' : 'Перейти к Паре 4: Учебный тренажёр →';
    const slideStart = pairNum === 1 ? 1 : 11;
    stage.innerHTML = `
      <h2>${esc(lec.title)}</h2>
      <p class="panel-lead">${esc(lec.subtitle)}</p>
      <div style="margin-bottom:18px;display:flex;gap:12px;flex-wrap:wrap;">
        <a class="btn-primary" href="presentation.html?slide=${slideStart}" style="text-decoration:none;">📽️ Открыть презентацию в браузере (Пара ${pairNum})</a>
        <a class="btn-secondary" href="Медицинский_тренажер_презентация.pptx" download style="text-decoration:none;">📥 Скачать PowerPoint (.pptx)</a>
      </div>
      <ul class="lecture-list">
        ${lec.topics.map((t, i) => `<li><strong>${i + 1}.</strong> ${esc(t)}</li>`).join('')}
      </ul>
      <div style="margin-top:22px;">
        <button type="button" class="btn-secondary" id="goto-next-pair">${esc(nextLabel)}</button>
      </div>
    `;
    stage.querySelector('#goto-next-pair').onclick = () => switchPair(nextPair);
  }

  /* ====== РЕНДЕР ОНЛАЙН-ТЕСТИРОВАНИЯ (Пара 2 — 1 попытка, без объяснений ошибок) ====== */
  function gradeTestScore(score) {
    if (score >= 70) return 5;
    if (score >= 58) return 4;
    if (score >= 47) return 3;
    return 2;
  }

  function scoreTest(draft) {
    let total = 0;
    for (const q of D.TEST_QUESTIONS) {
      const ans = draft[q.id];
      if (q.type === 'single') {
        if (ans === q.correct) total += 1;
      } else if (q.type === 'multi') {
        const picked = Array.isArray(ans) ? ans.slice().sort((a, b) => a - b) : [];
        const corr = q.correct.slice().sort((a, b) => a - b);
        let diff = 0;
        for (const x of picked) if (!corr.includes(x)) diff++;
        for (const x of corr) if (!picked.includes(x)) diff++;
        if (diff === 0) total += 2;
        else if (diff === 1) total += 1;
      } else if (q.type === 'match') {
        const picked = Array.isArray(ans) ? ans : [];
        for (let i = 0; i < q.correct.length; i++) {
          if (picked[i] === q.correct[i]) total += 1;
        }
      } else if (q.type === 'case3') {
        const picked = Array.isArray(ans) ? ans : [];
        let right = 0, wrong = 0;
        for (const x of picked) {
          if (q.correct.includes(x)) right++;
          else wrong++;
        }
        total += Math.max(0, right - wrong);
      }
    }
    return total;
  }

  function renderTest(stage, st) {
    const isTeacher = window.Classroom?.isTeacher?.(Classroom.current?.());

    if (st.test.submitted) {
      const gradeNames = { 5: 'Отлично', 4: 'Хорошо', 3: 'Удовлетворительно', 2: 'Неудовлетворительно' };
      stage.innerHTML = `
        <div class="exam-result">
          <div class="exam-grade-big">${st.test.grade}</div>
          <h2>Тестирование завершено · Оценка: ${st.test.grade} (${gradeNames[st.test.grade] || ''})</h2>
          <p class="panel-lead" style="margin-bottom:16px;">Набрано баллов: <strong>${st.test.score} из ${st.test.maxScore}</strong>. Повторное прохождение тестирования не предусмотрено.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn-primary" id="go-sim">Перейти к Паре 4: Учебный тренажёр →</button>
            ${isTeacher ? '<button type="button" class="btn-danger" id="reset-test-btn">Сбросить свою попытку (для преподавателя)</button>' : ''}
          </div>
        </div>
      `;
      stage.querySelector('#go-sim').onclick = () => switchPair(4);
      const resetBtn = stage.querySelector('#reset-test-btn');
      if (resetBtn) {
        resetBtn.onclick = () => {
          st.test = defaultState().test;
          examActive = false;
          examIndex = 0;
          examDraft = {};
          saveState(st);
          render();
        };
      }
      return;
    }

    if (!examActive) {
      stage.innerHTML = `
        <h2>Пара 2 · Онлайн-тестирование</h2>
        <p class="panel-lead">Итоговый контроль знаний по материалам лекций. Проходится самостоятельно.</p>
        <div class="exam-intro">
          <strong>Важные правила перед началом:</strong>
          <ul class="exam-rules">
            <li>Всего <strong>38 заданий</strong> (максимум 77 баллов).</li>
            <li>Тестирование можно пройти <strong>только один раз</strong>.</li>
            <li>При неправильном ответе система не показывает подсказок и объяснений — ответ фиксируется, и вы переходите дальше.</li>
            <li>Сразу после последнего вопроса вы увидите итоговый балл и оценку: <strong>5, 4, 3 или 2</strong>.</li>
          </ul>
          <button type="button" class="btn-primary" id="start-exam-btn">Начать тестирование</button>
        </div>
      `;
      stage.querySelector('#start-exam-btn').onclick = () => {
        examActive = true;
        examIndex = 0;
        examDraft = {};
        render();
      };
      return;
    }

    const q = D.TEST_QUESTIONS[examIndex];
    const totalQ = D.TEST_QUESTIONS.length;
    const pct = Math.round(((examIndex + 1) / totalQ) * 100);
    const partNames = {
      'А': 'Часть А · Выберите ОДИН ответ',
      'Б': 'Часть Б · Выберите ВСЕ правильные ответы',
      'В': 'Часть В · Сопоставление',
      'Г': 'Часть Г · Найдите ошибку (выберите ВСЕ верные)',
      'Д': 'Часть Д · Ситуационная задача (выберите 3 верных действия)'
    };

    let bodyHtml = '';
    if (q.type === 'single') {
      const chosen = examDraft[q.id];
      bodyHtml = `<div class="q-options">` + q.options.map((opt, idx) => `
        <label class="q-opt ${chosen === idx ? 'selected' : ''}">
          <input type="radio" name="q-single" value="${idx}" ${chosen === idx ? 'checked' : ''}>
          <span>${esc(opt)}</span>
        </label>
      `).join('') + `</div>`;
    } else if (q.type === 'multi' || q.type === 'case3') {
      const chosen = Array.isArray(examDraft[q.id]) ? examDraft[q.id] : [];
      bodyHtml = `<div class="q-options">` + q.options.map((opt, idx) => `
        <label class="q-opt ${chosen.includes(idx) ? 'selected' : ''}">
          <input type="checkbox" name="q-multi" value="${idx}" ${chosen.includes(idx) ? 'checked' : ''}>
          <span>${esc(opt)}</span>
        </label>
      `).join('') + `</div>`;
    } else if (q.type === 'match') {
      const chosen = Array.isArray(examDraft[q.id]) ? examDraft[q.id] : [];
      bodyHtml = `<div class="match-grid">` + q.left.map((item, i) => `
        <div class="match-row">
          <strong>${i + 1}. ${esc(item)}</strong>
          <select data-match-i="${i}">
            <option value="">— Выберите вариант —</option>
            ${q.right.map((rOpt, rIdx) => `<option value="${rIdx}" ${chosen[i] === rIdx ? 'selected' : ''}>${esc(rOpt)}</option>`).join('')}
          </select>
        </div>
      `).join('') + `</div>`;
    }

    const isLast = examIndex === totalQ - 1;
    stage.innerHTML = `
      <div class="exam-progress-wrap">
        <span>Вопрос ${examIndex + 1} из ${totalQ}</span>
        <span>${pct}%</span>
      </div>
      <div class="exam-bar"><div class="exam-bar-fill" style="width:${pct}%"></div></div>
      <div class="q-card">
        <span class="q-part">${esc(partNames[q.part] || '')}</span>
        <p class="q-text">${q.id}. ${esc(q.q)}</p>
        ${bodyHtml}
      </div>
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <button type="button" class="btn-secondary" id="prev-q" ${examIndex === 0 ? 'disabled' : ''}>← Назад</button>
        <button type="button" class="btn-primary" id="next-q">${isLast ? 'Завершить и получить оценку' : 'Далее →'}</button>
      </div>
    `;

    // Привязка выбора
    if (q.type === 'single') {
      stage.querySelectorAll('input[name="q-single"]').forEach(inp => {
        inp.onchange = () => {
          examDraft[q.id] = Number(inp.value);
          stage.querySelectorAll('.q-opt').forEach(l => l.classList.remove('selected'));
          inp.closest('.q-opt').classList.add('selected');
        };
      });
    } else if (q.type === 'multi' || q.type === 'case3') {
      stage.querySelectorAll('input[name="q-multi"]').forEach(inp => {
        inp.onchange = () => {
          const vals = Array.from(stage.querySelectorAll('input[name="q-multi"]:checked'), i => Number(i.value));
          examDraft[q.id] = vals;
          stage.querySelectorAll('.q-opt').forEach(l => {
            l.classList.toggle('selected', l.querySelector('input').checked);
          });
        };
      });
    } else if (q.type === 'match') {
      stage.querySelectorAll('select[data-match-i]').forEach(sel => {
        sel.onchange = () => {
          const arr = Array.isArray(examDraft[q.id]) ? examDraft[q.id].slice() : [];
          arr[Number(sel.dataset.matchI)] = sel.value === '' ? null : Number(sel.value);
          examDraft[q.id] = arr;
        };
      });
    }

    stage.querySelector('#prev-q').onclick = () => {
      if (examIndex > 0) { examIndex--; render(); }
    };
    stage.querySelector('#next-q').onclick = () => {
      if (!isLast) {
        examIndex++;
        render();
      } else {
        const score = scoreTest(examDraft);
        const grade = gradeTestScore(score);
        st.test = {
          submitted: true,
          score,
          maxScore: 77,
          grade,
          finishedAt: new Date().toISOString()
        };
        examActive = false;
        saveState(st);
        render();
      }
    };
  }

  /* ====== АВТОПРОВЕРКА 8 ЗАДАНИЙ ТРЕНАЖЁРА ====== */
  function evaluateSimTasks(st) {
    const a = st.sim.answers || {};
    const res = {};

    // 1. Соколова -> П-005
    res[1] = normId(a[1]) === 'П-005';

    // 2. Первое обращение П-005 -> 2026-11-09 или 09.11.2026
    const d2 = String(a[2] || '').trim();
    res[2] = /^(0?9\.11\.2026|2026-11-09)$/.test(d2);

    // 3. Аллергия -> цитрус
    res[3] = String(a[3] || '').toLowerCase().includes('цитрус');

    // 4. Добавлена валидная запись в ЭМК + указан её ID
    const validEmr = (st.sim.emrAdded || []).filter(checkEmrRow);
    const id4 = normId(a[4]);
    res[4] = validEmr.length > 0 && validEmr.some(r => normId(r.pid) === id4);

    // 5. Первое назначение П-002 -> Выполнено
    res[5] = String(a[5] || '').trim().toLowerCase() === 'выполнено';

    // 6. Число полученных результатов лаборатории -> 6
    res[6] = String(a[6] || '').trim() === '6';

    // 7. Добавлена сестринская запись с отметкой «Да» + указан её ID
    const validNurs = (st.sim.nursingAdded || []).filter(r => r.done === 'Да' && r.pid && r.proc);
    const id7 = normId(a[7]);
    res[7] = validNurs.length > 0 && validNurs.some(r => normId(r.pid) === id7);

    // 8. Исправлена температура П-009 (35..42) + указан П-009
    const fixedT = st.sim.emrFixedP009 != null ? Number(String(st.sim.emrFixedP009).replace(',', '.')) : NaN;
    res[8] = !isNaN(fixedT) && fixedT >= 35 && fixedT <= 42 && normId(a[8]) === 'П-009';

    const count = Object.values(res).filter(Boolean).length;
    const grade = count >= 7 ? 5 : count === 6 ? 4 : count === 5 ? 3 : 2;
    st.sim.taskResults = res;
    st.sim.correctCount = count;
    st.sim.grade = grade;
    st.sim.checked = true;
    saveState(st);
  }

  /* ====== РЕНДЕР УЧЕБНОГО ТРЕНАЖЁРА (Пара 4) ====== */
  function renderSimulator(stage, st) {
    const tabs = [
      { id: 'tasks', label: '📋 Задания (8)' },
      { id: 'patients', label: '👥 Пациенты' },
      { id: 'emr', label: '🩺 ЭМК' },
      { id: 'card', label: '🪪 Карточка пациента' },
      { id: 'orders', label: '💊 Назначения' },
      { id: 'labs', label: '🧪 Лаборатория' },
      { id: 'nursing', label: '📝 Сестринские записи' },
      { id: 'appointments', label: '📅 Приёмы' },
      { id: 'inpatient', label: '🏥 Стационар' },
      { id: 'reports', label: '📊 Отчёты' }
    ];

    stage.innerHTML = `
      <h2>Пара 4 · Учебный медицинский тренажёр</h2>
      <p class="panel-lead">Переключайтесь между разделами системы ниже, ищите пациентов, вносите записи и заполняйте ответы во вкладке «Задания (8)».</p>
      <div class="sim-tabs" id="sim-tabs">
        ${tabs.map(t => `<button type="button" class="sim-tab ${simTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div id="sim-body"></div>
    `;

    stage.querySelectorAll('.sim-tab').forEach(btn => {
      btn.onclick = () => { simTab = btn.dataset.tab; renderSimulator(stage, st); };
    });

    const body = stage.querySelector('#sim-body');
    if (simTab === 'tasks') renderSimTasks(body, st);
    else if (simTab === 'patients') renderSimPatients(body);
    else if (simTab === 'emr') renderSimEmr(body, st);
    else if (simTab === 'card') renderSimCard(body, st);
    else if (simTab === 'orders') renderSimOrders(body, st);
    else if (simTab === 'labs') renderSimLabs(body);
    else if (simTab === 'nursing') renderSimNursing(body, st);
    else if (simTab === 'appointments') renderSimAppointments(body);
    else if (simTab === 'inpatient') renderSimInpatient(body);
    else if (simTab === 'reports') renderSimReports(body, st);
  }

  function renderSimTasks(body, st) {
    const res = st.sim.taskResults || {};
    body.innerHTML = `
      <p class="sim-tip">
        Выполняйте задания по порядку. Нажимайте кнопку <strong>«Перейти →»</strong>, чтобы быстро открыть нужный раздел, а затем возвращайтесь сюда и вписывайте ответ в жёлтое поле.
      </p>
      ${st.sim.checked ? `
        <div class="sim-tip" style="background:#ECFDF5;border-color:#10B981;color:#065F46;">
          <strong>Результат автопроверки тренажёра:</strong> верно выполнено <strong>${st.sim.correctCount} из 8</strong> · Оценка за тренажёр: <strong>${st.sim.grade}</strong>.
        </div>` : ''}
      <div class="tasks-grid">
        ${D.SIM_TASKS.map(t => {
          const isOk = st.sim.checked && res[t.id];
          const statusBadge = !st.sim.checked
            ? ''
            : isOk
              ? '<span class="pill pill-ok">✓ Верно</span>'
              : '<span class="pill pill-err">✕ Проверьте ответ</span>';
          return `
            <div class="task-card ${isOk ? 'ok' : ''}">
              <div class="task-head">
                <span class="task-num">Задание № ${t.id}</span>
                <div style="display:flex;gap:8px;align-items:center;">
                  ${statusBadge}
                  <button type="button" class="btn-secondary btn-sm js-jump-tab" data-tab="${t.tab}">Перейти → ${esc(t.tabLabel)}</button>
                </div>
              </div>
              <p style="margin:0 0 6px;font-weight:650;">${esc(t.title)}</p>
              <p class="task-hint">${esc(t.hint)}</p>
              <div class="task-input-row">
                <input type="text" data-task-id="${t.id}" value="${esc(st.sim.answers[t.id] || '')}" placeholder="${esc(t.placeholder)}">
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn-primary" id="check-sim-btn">Проверить 8 заданий и выставить оценку</button>
      </div>
    `;

    body.querySelectorAll('.js-jump-tab').forEach(btn => {
      btn.onclick = () => { simTab = btn.dataset.tab; render(); };
    });
    body.querySelectorAll('input[data-task-id]').forEach(inp => {
      inp.oninput = () => {
        st.sim.answers[Number(inp.dataset.taskId)] = inp.value;
        saveState(st);
      };
    });
    body.querySelector('#check-sim-btn').onclick = () => {
      evaluateSimTasks(st);
      render();
    };
  }

  function renderSimPatients(body) {
    const q = patientSearch.trim().toLowerCase();
    const list = D.PATIENTS.filter(p => !q || `${p.id} ${p.last} ${p.first} ${p.middle} ${p.card}`.toLowerCase().includes(q));
    body.innerHTML = `
      <p class="sim-tip">Внимание: в базе бывают однофамильцы (например, Иванова Анна) — всегда различайте пациентов по <strong>ID</strong> и <strong>дате рождения</strong>.</p>
      <div class="sim-toolbar">
        <input type="search" class="sim-search" id="pat-search" value="${esc(patientSearch)}" placeholder="Поиск по фамилии, имени или ID (например: Соколова)...">
        <span class="pill pill-info">Найдено: ${list.length} из ${D.PATIENTS.length}</span>
      </div>
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>ID</th><th>ФИО</th><th>Дата рожд.</th><th>Возраст</th><th>Пол</th><th>№ карты</th><th>Город и адрес</th><th>Телефон</th></tr></thead>
          <tbody>
            ${list.map(p => `<tr>
              <td><strong>${esc(p.id)}</strong></td>
              <td>${esc(p.last)} ${esc(p.first)} ${esc(p.middle)}</td>
              <td>${esc(p.dob)}</td>
              <td>${p.age}</td>
              <td>${esc(p.sex)}</td>
              <td>${esc(p.card)}</td>
              <td>${esc(p.city)}, ${esc(p.addr)}</td>
              <td>${esc(p.phone)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    const inp = body.querySelector('#pat-search');
    inp.oninput = () => { patientSearch = inp.value; renderSimPatients(body); };
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }

  function renderSimEmr(body, st) {
    const all = getEmrList(st);
    const q = emrFilter.trim().toLowerCase();
    const list = all.filter(r => !q || `${r.pid} ${fullName(r.pid)} ${r.allergy} ${r.complaints}`.toLowerCase().includes(q));

    body.innerHTML = `
      <p class="sim-tip">Для Задания № 4 нажмите «+ Добавить запись в ЭМК». Для Задания № 8 найдите красную строку со значком <strong>⚠</strong> и нажмите «Исправить».</p>
      <div class="sim-toolbar">
        <input type="search" class="sim-search" id="emr-search" value="${esc(emrFilter)}" placeholder="Фильтр по ID или фамилии (например: П-005)...">
        <button type="button" class="btn-primary btn-sm" id="toggle-emr-form">${showEmrForm ? 'Скрыть форму' : '+ Добавить запись в ЭМК'}</button>
      </div>
      ${showEmrForm ? `
        <form class="med-form" id="emr-add-form">
          <h3>Новая учебная запись в ЭМК (Задание № 4)</h3>
          <div class="form-grid">
            <label>ID пациента
              <select name="pid" required>
                ${D.PATIENTS.map(p => `<option value="${p.id}">${p.id} — ${p.last} ${p.first}</option>`).join('')}
              </select>
            </label>
            <label>Дата обращения<input type="date" name="date" value="${D.SIM_DATE}" required></label>
            <label>Температура, °C<input type="text" name="temp" placeholder="36.6" required></label>
            <label>Пульс, уд/мин<input type="number" name="pulse" placeholder="72" required></label>
            <label>АД систол.<input type="number" name="sys" placeholder="120" required></label>
            <label>АД диастол.<input type="number" name="dia" placeholder="80" required></label>
            <label>Сатурация SpO₂, %<input type="number" name="spo2" value="98"></label>
            <label>Рост, см<input type="number" name="height" value="168"></label>
            <label>Масса, кг<input type="number" name="weight" value="65"></label>
            <label>Жалобы<input type="text" name="complaints" value="Учебный осмотр"></label>
          </div>
          <p id="emr-form-err" style="color:#B91C1C;font-weight:700;margin:0 0 10px;"></p>
          <button type="submit" class="btn-primary btn-sm">Сохранить запись в ЭМК</button>
        </form>
      ` : ''}
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>ID</th><th>Пациент</th><th>Дата</th><th>Жалобы</th><th>Аллергологический анамнез</th><th>t, °C</th><th>Пульс</th><th>АД</th><th>SpO₂</th><th>ИМТ</th><th>Проверка</th></tr></thead>
          <tbody>
            ${list.map(r => {
              const ok = checkEmrRow(r);
              return `<tr class="${!ok ? 'row-warn' : r.isUser ? 'row-user' : ''}">
                <td><strong>${esc(r.pid)}</strong></td>
                <td>${esc(fullName(r.pid))}</td>
                <td>${esc(r.date)}</td>
                <td>${esc(r.complaints)}</td>
                <td>${esc(r.allergy || '—')}</td>
                <td><strong>${esc(r.temp)}</strong></td>
                <td>${esc(r.pulse)}</td>
                <td>${esc(r.sys)}/${esc(r.dia)}</td>
                <td>${esc(r.spo2)}%</td>
                <td>${calcBmi(r.height, r.weight)}</td>
                <td>${ok
                  ? '<span class="pill pill-ok">ОК</span>'
                  : `<span class="pill pill-err">⚠ Проверьте значения</span>
                     ${r.rowId === 9 ? '<div style="margin-top:6px;"><button type="button" class="btn-secondary btn-sm" id="fix-p009-btn">Исправить t</button></div>' : ''}`}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    const sInp = body.querySelector('#emr-search');
    sInp.oninput = () => { emrFilter = sInp.value; renderSimEmr(body, st); };
    body.querySelector('#toggle-emr-form').onclick = () => { showEmrForm = !showEmrForm; renderSimEmr(body, st); };

    const fixBtn = body.querySelector('#fix-p009-btn');
    if (fixBtn) {
      fixBtn.onclick = () => {
        const val = prompt('Введите корректную температуру для пациента П-009 (например, 36.6):', '36.6');
        if (val == null) return;
        const num = Number(String(val).replace(',', '.'));
        if (isNaN(num) || num < 35 || num > 42) {
          alert('Введите реальное значение температуры от 35 до 42 °C.');
          return;
        }
        st.sim.emrFixedP009 = num;
        saveState(st);
        renderSimEmr(body, st);
      };
    }

    const form = body.querySelector('#emr-add-form');
    if (form) {
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        const rec = {
          pid: fd.get('pid'),
          date: fd.get('date') || D.SIM_DATE,
          complaints: fd.get('complaints') || 'Учебный осмотр',
          allergy: 'Аллергии не отмечает',
          temp: Number(String(fd.get('temp')).replace(',', '.')),
          pulse: Number(fd.get('pulse')),
          sys: Number(fd.get('sys')),
          dia: Number(fd.get('dia')),
          spo2: Number(fd.get('spo2') || 98),
          height: Number(fd.get('height') || 168),
          weight: Number(fd.get('weight') || 65)
        };
        if (!checkEmrRow(rec)) {
          body.querySelector('#emr-form-err').textContent = 'Проверьте значения: температура 35–42 °C, пульс 40–180, АД систол. > диастол.';
          return;
        }
        st.sim.emrAdded.push(rec);
        showEmrForm = false;
        saveState(st);
        renderSimEmr(body, st);
      };
    }
  }

  function renderSimCard(body, st) {
    const p = patientById(selectedCardPid) || D.PATIENTS[0];
    const emrs = getEmrList(st).filter(r => r.pid === p.id);
    const lastEmr = emrs[emrs.length - 1];
    const ords = getOrdersList(st).filter(o => o.pid === p.id);
    const labs = D.INITIAL_LABS.filter(l => l.pid === p.id);
    const apps = D.INITIAL_APPOINTMENTS.filter(a => a.pid === p.id);
    const nurs = getNursingList(st).filter(n => n.pid === p.id);
    const inp = D.INITIAL_INPATIENT.find(i => i.pid === p.id);

    body.innerHTML = `
      <div class="sim-toolbar">
        <label style="font-weight:750;display:flex;align-items:center;gap:10px;">
          Выберите ID пациента:
          <select id="card-pid-sel" style="padding:9px 14px;border-radius:12px;border:2px solid #FDE047;background:#FEFCE8;font-size:15px;font-weight:700;">
            ${D.PATIENTS.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.id} — ${x.last} ${x.first} ${x.middle}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="summary-grid">
        <div class="stat-card">
          <h4>Паспортные данные</h4>
          <div class="stat-line"><span>ФИО</span><strong>${esc(p.last)} ${esc(p.first)} ${esc(p.middle)}</strong></div>
          <div class="stat-line"><span>Дата рождения</span><strong>${esc(p.dob)} (${p.age} лет)</strong></div>
          <div class="stat-line"><span>Пол / Карта</span><strong>${esc(p.sex)} · ${esc(p.card)}</strong></div>
          <div class="stat-line"><span>Адрес</span><strong>${esc(p.city)}, ${esc(p.addr)}</strong></div>
        </div>
        <div class="stat-card">
          <h4>Последняя запись ЭМК</h4>
          ${lastEmr ? `
            <div class="stat-line"><span>Дата</span><strong>${esc(lastEmr.date)}</strong></div>
            <div class="stat-line"><span>Жалобы</span><strong>${esc(lastEmr.complaints)}</strong></div>
            <div class="stat-line"><span>Аллергия</span><strong>${esc(lastEmr.allergy || '—')}</strong></div>
            <div class="stat-line"><span>Показатели</span><strong>t ${esc(lastEmr.temp)} °C · П ${esc(lastEmr.pulse)} · АД ${esc(lastEmr.sys)}/${esc(lastEmr.dia)} · SpO₂ ${esc(lastEmr.spo2)}%</strong></div>
          ` : '<p>Записей нет</p>'}
        </div>
        <div class="stat-card">
          <h4>Сводка по пациенту</h4>
          <div class="stat-line"><span>Записей в ЭМК</span><strong>${emrs.length}</strong></div>
          <div class="stat-line"><span>Назначений / выполнено</span><strong>${ords.length} / ${ords.filter(o => o.done === 'Да').length}</strong></div>
          <div class="stat-line"><span>Исследований / результатов</span><strong>${labs.length} / ${labs.filter(l => l.result).length}</strong></div>
          <div class="stat-line"><span>Приёмов / Сестр. записей</span><strong>${apps.length} / ${nurs.length}</strong></div>
          <div class="stat-line"><span>Стационар</span><strong>${inp ? esc(inp.status + ' (' + inp.ward + ')') : 'не госпитализирован'}</strong></div>
        </div>
      </div>
    `;
    body.querySelector('#card-pid-sel').onchange = e => { selectedCardPid = e.target.value; renderSimCard(body, st); };
  }

  function renderSimOrders(body, st) {
    const list = getOrdersList(st);
    body.innerHTML = `
      <p class="sim-tip">Статус рассчитывается автоматически: «Выполнено», «Не выполнено», «Просрочено» (если плановая дата раньше 16.11.2026) или «Назначено».</p>
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>ID</th><th>Пациент</th><th>Назначение</th><th>План. дата</th><th>Врач</th><th>Статус (авто)</th><th>Действие медсестры</th></tr></thead>
          <tbody>
            ${list.map(o => {
              const s = orderStatus(o);
              return `<tr>
                <td><strong>${esc(o.pid)}</strong></td>
                <td>${esc(fullName(o.pid))}</td>
                <td>${esc(o.title)}</td>
                <td>${esc(o.dueDate)}</td>
                <td>${esc(o.doctor)}</td>
                <td><span class="pill ${s.cls}">${esc(s.text)}</span></td>
                <td>
                  ${o.done !== 'Да' ? `<button type="button" class="btn-secondary btn-sm js-order-done" data-oid="${o.id}">Выполнить</button>` : '—'}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
    body.querySelectorAll('.js-order-done').forEach(btn => {
      btn.onclick = () => {
        const oid = Number(btn.dataset.oid);
        st.sim.ordersPatch[oid] = { done: 'Да', reason: '' };
        saveState(st);
        renderSimOrders(body, st);
      };
    });
  }

  function renderSimLabs(body) {
    body.innerHTML = `
      <p class="sim-tip">Статус направления определяется автоматически по наличию даты направления, даты выполнения и результата.</p>
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>ID</th><th>Пациент</th><th>Тип исследования</th><th>Дата напр.</th><th>Статус (авто)</th><th>Дата вып.</th><th>Результат (условный)</th></tr></thead>
          <tbody>
            ${D.INITIAL_LABS.map(l => {
              const s = labStatus(l);
              return `<tr>
                <td><strong>${esc(l.pid)}</strong></td>
                <td>${esc(fullName(l.pid))}</td>
                <td>${esc(l.type)}</td>
                <td>${esc(l.refDate)}</td>
                <td><span class="pill ${s.cls}">${esc(s.text)}</span></td>
                <td>${esc(l.doneDate || '—')}</td>
                <td>${esc(l.result || '—')}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSimNursing(body, st) {
    const list = getNursingList(st);
    body.innerHTML = `
      <div class="sim-toolbar">
        <p class="sim-tip" style="margin:0;flex:1;">Для Задания № 7 добавьте новую учебную сестринскую запись с отметкой «Да».</p>
        <button type="button" class="btn-primary btn-sm" id="toggle-nurs-form">${showNursingForm ? 'Скрыть форму' : '+ Добавить сестринскую запись'}</button>
      </div>
      ${showNursingForm ? `
        <form class="med-form" id="nurs-add-form">
          <h3>Новая сестринская запись (Задание № 7)</h3>
          <div class="form-grid">
            <label>Дата<input type="date" name="date" value="${D.SIM_DATE}" required></label>
            <label>ID пациента
              <select name="pid" required>
                ${D.PATIENTS.map(p => `<option value="${p.id}">${p.id} — ${p.last} ${p.first}</option>`).join('')}
              </select>
            </label>
            <label>Отделение
              <select name="dept">${D.DIRECTORIES.departments.map(x => `<option>${esc(x)}</option>`).join('')}</select>
            </label>
            <label>Показатели состояния<input type="text" name="vitals" placeholder="t 36,6 °C, АД 120/80" required></label>
            <label>Процедура
              <select name="proc">${D.DIRECTORIES.procedures.map(x => `<option>${esc(x)}</option>`).join('')}</select>
            </label>
            <label>Отметка о выполнении
              <select name="done"><option value="Да">Да</option><option value="Нет">Нет</option></select>
            </label>
            <label>Комментарий<input type="text" name="note" placeholder="Состояние удовлетворительное"></label>
            <label>Сотрудник
              <select name="staff">${D.DIRECTORIES.staff.map(x => `<option>${esc(x)}</option>`).join('')}</select>
            </label>
          </div>
          <button type="submit" class="btn-primary btn-sm">Сохранить сестринскую запись</button>
        </form>
      ` : ''}
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>Дата</th><th>ID</th><th>Пациент</th><th>Отделение</th><th>Показатели</th><th>Процедура</th><th>Выполнено</th><th>Сотрудник</th></tr></thead>
          <tbody>
            ${list.map(r => `<tr class="${r.isUser ? 'row-user' : ''}">
              <td>${esc(r.date)}</td>
              <td><strong>${esc(r.pid)}</strong></td>
              <td>${esc(fullName(r.pid))}</td>
              <td>${esc(r.dept)}</td>
              <td>${esc(r.vitals)}</td>
              <td>${esc(r.proc)}</td>
              <td><span class="pill ${r.done === 'Да' ? 'pill-ok' : 'pill-warn'}">${esc(r.done)}</span></td>
              <td>${esc(r.staff)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    body.querySelector('#toggle-nurs-form').onclick = () => { showNursingForm = !showNursingForm; renderSimNursing(body, st); };
    const form = body.querySelector('#nurs-add-form');
    if (form) {
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        st.sim.nursingAdded.push({
          date: fd.get('date') || D.SIM_DATE,
          pid: fd.get('pid'),
          dept: fd.get('dept'),
          vitals: fd.get('vitals'),
          proc: fd.get('proc'),
          done: fd.get('done'),
          note: fd.get('note') || '',
          staff: fd.get('staff')
        });
        showNursingForm = false;
        saveState(st);
        renderSimNursing(body, st);
      };
    }
  }

  function renderSimAppointments(body) {
    body.innerHTML = `
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>Дата</th><th>Время</th><th>ID</th><th>Пациент</th><th>Специалист</th><th>Кабинет</th><th>Причина</th><th>Статус</th></tr></thead>
          <tbody>
            ${D.INITIAL_APPOINTMENTS.map(a => {
              const cls = a.status === 'Приём окончен' ? 'pill-ok' : a.status === 'Не явился' ? 'pill-err' : a.status === 'Явился' ? 'pill-warn' : 'pill-info';
              return `<tr>
                <td>${esc(a.date)}</td><td>${esc(a.time)}</td>
                <td><strong>${esc(a.pid)}</strong></td><td>${esc(fullName(a.pid))}</td>
                <td>${esc(a.doctor)}</td><td>${esc(a.room)}</td><td>${esc(a.reason)}</td>
                <td><span class="pill ${cls}">${esc(a.status)}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSimInpatient(body) {
    body.innerHTML = `
      <div class="table-scroll">
        <table class="med-table">
          <thead><tr><th>ID</th><th>Пациент</th><th>Отделение</th><th>Палата</th><th>Поступление</th><th>Статус</th><th>Дней (авто)</th><th>Передача смены</th></tr></thead>
          <tbody>
            ${D.INITIAL_INPATIENT.map(i => {
              const cls = i.status === 'В отделении' ? 'pill-info' : i.status === 'Выписан' ? 'pill-ok' : 'pill-warn';
              return `<tr>
                <td><strong>${esc(i.pid)}</strong></td><td>${esc(fullName(i.pid))}</td>
                <td>${esc(i.dept)}</td><td>${esc(i.ward)}</td><td>${esc(i.admit)}</td>
                <td><span class="pill ${cls}">${esc(i.status)}</span></td>
                <td><strong>${daysBetween(i.admit, i.discharge)}</strong></td>
                <td>${esc(i.handover || '—')}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSimReports(body, st) {
    const emrs = getEmrList(st);
    const warnEmr = emrs.filter(r => !checkEmrRow(r)).length;
    const ords = getOrdersList(st);
    const nurs = getNursingList(st);
    body.innerHTML = `
      <div class="summary-grid">
        <div class="stat-card">
          <h4>Пациенты и ЭМК</h4>
          <div class="stat-line"><span>Всего пациентов в базе</span><strong>${D.PATIENTS.length}</strong></div>
          <div class="stat-line"><span>Записей в ЭМК</span><strong>${emrs.length}</strong></div>
          <div class="stat-line"><span>Записей с предупреждением ⚠</span><strong>${warnEmr}</strong></div>
        </div>
        <div class="stat-card">
          <h4>Назначения врача</h4>
          <div class="stat-line"><span>Выполнено</span><strong>${ords.filter(o => o.done === 'Да').length}</strong></div>
          <div class="stat-line"><span>Просрочено</span><strong>${ords.filter(o => orderStatus(o).text === 'Просрочено').length}</strong></div>
          <div class="stat-line"><span>Не выполнено (с причиной)</span><strong>${ords.filter(o => o.reason).length}</strong></div>
        </div>
        <div class="stat-card">
          <h4>Лаборатория и пост</h4>
          <div class="stat-line"><span>Результат получен</span><strong>${D.INITIAL_LABS.filter(l => l.result).length}</strong></div>
          <div class="stat-line"><span>В стационаре (в отделении)</span><strong>${D.INITIAL_INPATIENT.filter(i => i.status === 'В отделении').length}</strong></div>
          <div class="stat-line"><span>Всего сестринских записей</span><strong>${nurs.length}</strong></div>
        </div>
        <div class="stat-card">
          <h4>Успеваемость по курсу</h4>
          <div class="stat-line"><span>Тестирование (Пара 2)</span><strong>${st.test.grade != null ? st.test.grade + ' (' + st.test.score + '/77)' : 'Не пройдено'}</strong></div>
          <div class="stat-line"><span>Тренажёр (Пара 4)</span><strong>${st.sim.grade != null ? st.sim.grade + ' (' + st.sim.correctCount + '/8)' : 'Не проверено'}</strong></div>
          <div class="stat-line"><span>Средняя оценка</span><strong>${st.avgGrade != null ? String(st.avgGrade).replace('.', ',') : '—'}</strong></div>
        </div>
      </div>
    `;
  }

  function switchPair(num) {
    currentPair = Number(num);
    document.querySelectorAll('.pair-btn').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.pair) === currentPair);
    });
    render();
  }

  function render() {
    const st = loadState();
    renderGrades(st);
    const stage = document.getElementById('med-stage');
    if (!stage) return;
    if (currentPair === 1 || currentPair === 3) renderLecture(stage, currentPair);
    else if (currentPair === 2) renderTest(stage, st);
    else renderSimulator(stage, st);
  }

  function boot() {
    document.querySelectorAll('.pair-btn').forEach(btn => {
      btn.onclick = () => switchPair(btn.dataset.pair);
    });
    if (location.hash === '#sim') {
      switchPair(4);
    } else {
      render();
    }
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
