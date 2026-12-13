/* Живое приветствие и полоски прогресса на главной странице каталога */
(() => {
  'use strict';

  function initHomeProgress() {
    if (!window.Classroom) return;
    const user = Classroom.current?.();
    if (!user) return;

    // Когда пользователь уже вошёл — кнопки в шапке ведут сразу к курсам
    document.querySelectorAll('.js-smart-jump').forEach(a => { a.setAttribute('href', '#courses'); });
    const heroBtn = document.getElementById('hero-cta-btn');
    if (heroBtn) heroBtn.textContent = 'Перейти к курсам ↓';
    const topBtn = document.getElementById('topbar-cta');
    if (topBtn) topBtn.textContent = 'Мои курсы';

    const greetEl = document.getElementById('hero-greeting');
    if (greetEl) {
      const firstName = String(user.name || '').trim().split(/\s+/)[0] || user.name;
      greetEl.textContent = Classroom.isTeacher(user)
        ? `С возвращением, ${user.name}! 👋`
        : `Привет, ${firstName}! Рады видеть тебя снова 👋`;
      greetEl.hidden = false;
    }

    const prefix = Classroom.prefix(user.id);
    const readJson = (suffix) => {
      try { return JSON.parse(localStorage.getItem(prefix + suffix) || 'null'); }
      catch { return null; }
    };

    const setCardProgress = (courseId, done, total, label) => {
      const card = document.querySelector(`li[data-course="${courseId}"]`);
      if (!card) return;
      const box = card.querySelector('.course-progress');
      if (!box) return;
      const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
      box.hidden = false;
      const fill = box.querySelector('.cp-fill');
      const text = box.querySelector('.cp-text');
      if (fill) fill.style.width = pct + '%';
      if (text) text.textContent = label;
    };

    // 1. Школа открытий
    const edu = readJson('eduquest_platform');
    const profiles = Array.isArray(edu?.profiles) ? edu.profiles : [];
    const eduLessons = profiles.flatMap(p => Object.values(p.lessons || {}));
    const eduPassed = eduLessons.filter(l => l.status === 'done' || l.everDone || l.mandatoryDone).length;
    if (eduPassed > 0) {
      setCardProgress('school-discoveries', Math.min(eduPassed, 36), 36, `Пройдено уроков: ${eduPassed}`);
    }

    // 2. Начальные классы
    const prim = readJson('primary-classes:v1');
    const primDone = prim?.lessons ? Object.values(prim.lessons).filter(l => l?.done).length : 0;
    const primStars = prim?.stars || 0;
    if (primDone > 0 || primStars > 0) {
      setCardProgress('primary-classes', primDone, 6, `Уроков: ${primDone} из 6 · ⭐ ${primStars}`);
    }

    // 3. Компьютерные курсы
    const csKeys = ['word', 'excel', 'powerpoint', 'ai', 'scratch-move', 'scratch-score'];
    let csStarted = 0;
    for (const k of csKeys) {
      const w = readJson('computer-skills:workshop:v1:' + k);
      const q = readJson('computer-skills:progress:v1:' + k);
      if ((w && w.step > 0) || (typeof q === 'number' && q > 0)) csStarted++;
    }
    if (csStarted > 0) {
      setCardProgress('computer-skills', csStarted, csKeys.length, `Тем в работе: ${csStarted} из ${csKeys.length}`);
    }

    // 4. Подготовка к ОГЭ
    const oge = readJson('oge-prep:v1');
    const ogeDone = oge?.modules ? Object.values(oge.modules).filter(m => m?.done).length : 0;
    const ogePts = oge?.points || 0;
    if (ogeDone > 0 || ogePts > 0) {
      setCardProgress('oge-prep', ogeDone, 8, `Модулей: ${ogeDone} из 8 · ${ogePts} б.`);
    }

    // 5. Медицинский тренажёр
    const med = readJson('med-trainer:v1');
    if (med && (med.test?.grade != null || med.sim?.grade != null)) {
      const doneParts = (med.test?.grade != null ? 1 : 0) + (med.sim?.grade != null ? 1 : 0);
      const txt = med.avgGrade != null
        ? `Тест: ${med.test.grade} · Тренажёр: ${med.sim.grade} · Средняя: ${String(med.avgGrade).replace('.', ',')}`
        : (med.test?.grade != null ? `Тестирование сдано · Оценка: ${med.test.grade}` : `Тренажёр проверен · Оценка: ${med.sim.grade}`);
      setCardProgress('med-trainer', doneParts, 2, txt);
    }

    // 6. Индивидуальные занятия
    const ind = readJson('individual-lessons:v1');
    const indDone = ind?.doneLessons ? Object.values(ind.doneLessons).filter(Boolean).length : 0;
    const indQuiz = ind?.quizSolved ? Object.values(ind.quizSolved).filter(Boolean).length : 0;
    if (indDone > 0 || indQuiz > 0) {
      setCardProgress('individual-lessons', indDone, 10, `Занятий: ${indDone} из 10 · Тесты: ${indQuiz} из 12`);
    }

    // 7. Индивидуальный курс. Word, Excel, PowerPoint
    const off = readJson('office-individual:v1');
    const offDone = off?.doneLessons ? Object.values(off.doneLessons).filter(Boolean).length : 0;
    const offQuiz = off?.quizSolved ? Object.values(off.quizSolved).filter(Boolean).length : 0;
    if (offDone > 0 || offQuiz > 0) {
      setCardProgress('office-individual', offDone, 10, `Занятий: ${offDone} из 10 · Тесты: ${offQuiz} из 15`);
    }
  }

  // Интерактивный 3D-наклон орбиты при движении мышки
  const orbitHero = document.getElementById('orbit-hero');
  const orbitStage = document.getElementById('orbit-stage');
  if (orbitHero && orbitStage && window.matchMedia('(pointer: fine)').matches) {
    orbitHero.addEventListener('mousemove', e => {
      const r = orbitHero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -12;
      orbitStage.style.transform = `perspective(700px) rotateY(${x}deg) rotateX(${y}deg)`;
    });
    orbitHero.addEventListener('mouseleave', () => {
      orbitStage.style.transform = '';
    });
  }

  // Запускаем после того как access.js разблокирует страницу
  const obs = new MutationObserver(() => {
    if (!document.documentElement.classList.contains('classroom-pending')) {
      obs.disconnect();
      initHomeProgress();
    }
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (!document.documentElement.classList.contains('classroom-pending')) initHomeProgress();
})();
