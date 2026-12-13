(() => {
  Classroom.teacher();
  const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text ?? ''; return n; };
  const school = document.body.dataset.school;
  const roster = document.getElementById('roster'), detail = document.getElementById('account-detail');
  const me = Classroom.teacher().id;
  let selected = Classroom.read().users.find(u => u.role === 'student')?.id || me;
  function schoolLink(id, label) {
    const link = el('a', label);
    const url = new URL(school, location.href);
    url.searchParams.set('panel', 'teacher');
    url.searchParams.set('student', id);
    link.href = url.href;
    return link;
  }
  function progress(id) {
    const prefix = Classroom.prefix(id);
    const data = key => JSON.parse(localStorage.getItem(prefix + key) || 'null');
    const profiles = data('eduquest_platform')?.profiles ?? [];
    const lessons = profiles.flatMap(p => Object.values(p.lessons || {}));
    const passed = lessons.filter(l => l.status === 'done' || l.everDone || l.mandatoryDone).length;
    const topics = Object.entries(practiceTopics).map(([key, topic]) => ({
      title: topic.title, steps: data('computer-skills:workshop:v1:' + key)?.step || 0,
      total: workshops[key].steps.length, answers: data('computer-skills:progress:v1:' + key) || 0,
      questions: topic.questions.length
    }));
    const oge = data('oge-prep:v1');
    const ogeDone = oge?.modules ? Object.values(oge.modules).filter(m => m?.done).length : 0;
    const ogePoints = oge?.points || 0;
    const prim = data('primary-classes:v1');
    const primDone = prim?.lessons ? Object.values(prim.lessons).filter(l => l?.done).length : 0;
    const primStars = prim?.stars || 0;
    const med = data('med-trainer:v1');
    const medTestGrade = med?.test?.grade ?? null;
    const medTestScore = med?.test?.score ?? null;
    const medSimGrade = med?.sim?.grade ?? null;
    const medSimDone = med?.sim?.correctCount ?? 0;
    const medAvg = med?.avgGrade ?? null;
    const ind = data('individual-lessons:v1');
    const indDone = ind?.doneLessons ? Object.values(ind.doneLessons).filter(Boolean).length : 0;
    const indQuiz = ind?.quizSolved ? Object.values(ind.quizSolved).filter(Boolean).length : 0;
    const off = data('office-individual:v1');
    const offDone = off?.doneLessons ? Object.values(off.doneLessons).filter(Boolean).length : 0;
    const offQuiz = off?.quizSolved ? Object.values(off.quizSolved).filter(Boolean).length : 0;
    return { passed, topics, ogeDone, ogePoints, primDone, primStars, medTestGrade, medTestScore, medSimGrade, medSimDone, medAvg, indDone, indQuiz, offDone, offQuiz };
  }
  function table(titles) {
    const table = el('table'), head = table.createTHead().insertRow();
    for (const title of titles) head.append(el('th', title));
    return table;
  }
  function buildCourseCheckboxes(container, selectedIds) {
    const allIds = Classroom.COURSES.map(c => c.id);
    const active = Array.isArray(selectedIds) && selectedIds.length ? selectedIds : allIds;
    for (const c of Classroom.COURSES) {
      const label = el('label'); label.className = 'course-opt';
      const cb = el('input'); cb.type = 'checkbox'; cb.name = 'courses'; cb.value = c.id;
      cb.checked = active.includes(c.id);
      label.append(cb, el('span', c.title + ' (' + c.subtitle + ')'));
      container.append(label);
    }
  }
  function readSelectedCourses(root) {
    return Array.from(root.querySelectorAll('input[name="courses"]:checked'), cb => cb.value);
  }
  function courseLabels(user) {
    const list = Array.isArray(user.courses) && user.courses.length
      ? Classroom.COURSES.filter(c => user.courses.includes(c.id))
      : Classroom.COURSES;
    return list.map(c => c.title).join(', ');
  }

  function manage(user, refreshed) {
    const form = el('form'); form.className = 'fields';
    function field(title, type, value) {
      const label = el('label', title), input = el('input');
      input.type = type; input.value = value; label.append(input); form.append(label);
      return input;
    }
    const name = field('Фамилия и имя (логин)', 'text', user.name);
    name.maxLength = 64; name.required = true;
    let fioCheck = null;
    let coursesBox = null;
    if (!Classroom.isTeacher(user)) {
      coursesBox = el('fieldset'); coursesBox.className = 'course-picker';
      coursesBox.append(el('legend', 'Открытые курсы для ученика'));
      buildCourseCheckboxes(coursesBox, user.courses);
      form.append(coursesBox);
      fioCheck = field('Вход по ФИО (фамилия и имя = логин и пароль)', 'checkbox', '');
      fioCheck.checked = Boolean(user.fioLogin);
    }
    const password = field('Новый пароль (оставьте пустым, чтобы сохранить текущий)', 'text', '');
    password.autocomplete = 'new-password'; password.minLength = Classroom.isTeacher(user) ? 10 : 4; password.maxLength = 128;
    const pwLabel = password.closest('label');
    function syncManagePw() {
      if (!fioCheck) return;
      pwLabel.hidden = fioCheck.checked;
      if (fioCheck.checked) password.value = '';
    }
    if (fioCheck) { fioCheck.onchange = syncManagePw; syncManagePw(); }
    let blocked;
    if (user.id !== me) {
      blocked = field('Приостановить доступ', 'checkbox', '');
      blocked.checked = Boolean(user.disabled);
    }
    const submit = el('button', 'Сохранить изменения'), msg = el('p');
    msg.setAttribute('role','status');
    form.append(submit,msg);
    form.onsubmit = async e => {
      e.preventDefault(); submit.disabled = true;
      try {
        const pickedCourses = coursesBox ? readSelectedCourses(coursesBox) : undefined;
        if (coursesBox && !pickedCourses.length) throw Error('Выберите хотя бы один курс для ученика.');
        const opts = fioCheck ? { fioLogin: fioCheck.checked, courses: pickedCourses } : undefined;
        await Classroom.update(user.id, name.value, password.value, Boolean(blocked?.checked), opts);
        if (user.id === me && password.value) { await Classroom.logout(); return; }
        password.value = '';
        refreshed();
        msg.textContent = 'Изменения сохранены.';
      } catch (error) { msg.textContent = error.message; }
      finally { submit.disabled = false; }
    };
    return form;
  }
  function list() {
    Classroom.teacher();
    const t = table(['Имя','Роль','Доступ','Уроки пройдены','Практикумы']);
    const body = t.createTBody();
    for (const user of Classroom.read().users) {
      const row = body.insertRow(), b = el('button', user.name);
      b.setAttribute('aria-pressed',selected === user.id);
      b.onclick = () => { selected = user.id; list(); show(); detail.querySelector('h2').focus(); };
      row.insertCell().append(b);
      row.insertCell().textContent = Classroom.isTeacher(user) ? 'Учитель' : 'Ученик';
      row.insertCell().textContent = user.disabled ? 'Приостановлен' : 'Открыт';
      if (Classroom.isTeacher(user)) { row.insertCell().colSpan = 2; continue; }
      try {
        const p = progress(user.id);
        row.insertCell().textContent = p.passed;
        row.insertCell().textContent = p.topics.filter(t => t.steps === t.total).length + ' из ' + p.topics.length;
      } catch { row.insertCell().textContent = 'Ошибка чтения данных'; }
    }
    roster.replaceChildren(el('h2','Участники'), t);
  }
  function show() {
    Classroom.teacher();
    const user = Classroom.read().users.find(u => u.id === selected);
    const h = el('h2', user.name); h.tabIndex = -1;
    if (Classroom.isTeacher(user)) {
      detail.replaceChildren(h, el('p','Учитель может управлять аккаунтами и просматривать результаты всего класса.'),
        manage(user, () => {
          const updated = Classroom.read().users.find(u => u.id === user.id);
          h.textContent = updated.name;
          if (user.id === me) document.querySelector('.account-bar strong').textContent = updated.name;
          list();
        }));
      return;
    }
    detail.replaceChildren(h, el('p', 'Открытые курсы: ' + courseLabels(user) + '.'), schoolLink(user.id,'Открыть профиль, отчёт и настройки школьного курса'));
    const inviteRow = el('div'); inviteRow.className = 'invite-row';
    const inviteBtn = el('button', '📋 Скопировать ссылку для входа ученика (для другого ПК / телефона)');
    inviteBtn.type = 'button';
    const inviteMsg = el('span'); inviteMsg.className = 'invite-msg';
    inviteBtn.onclick = async () => {
      try {
        const url = Classroom.createInvite(user.id);
        const text = `Доступ на учебную платформу\nЛогин: ${user.name}\nСсылка для входа: ${url}`;
        await navigator.clipboard.writeText(text);
        inviteMsg.textContent = 'Скопировано! Отправьте ученику вместе с паролем.';
      } catch {
        const url = Classroom.createInvite(user.id);
        prompt('Скопируйте ссылку для входа ученика:', url);
      }
    };
    inviteRow.append(inviteBtn, inviteMsg);
    detail.append(inviteRow);
    try {
      const p = progress(selected);
      const primInfo = el('p', `Начальные классы (чтение с нуля): пройдено уроков — ${p.primDone} из 6, звёзд — ${p.primStars}.`);
      const ogeInfo = el('p', `Подготовка к ОГЭ (9 класс): пройдено модулей — ${p.ogeDone} из 8, набрано баллов — ${p.ogePoints}.`);
      const medInfo = el('p', `Медицинский тренажёр (медсёстры): тест — ${p.medTestGrade != null ? p.medTestGrade + ' (' + p.medTestScore + '/77)' : 'не пройден'}, тренажёр — ${p.medSimGrade != null ? p.medSimGrade + ' (' + p.medSimDone + '/8)' : 'не проверен'}, средняя оценка — ${p.medAvg != null ? String(p.medAvg).replace('.', ',') : '—'}.`);
      const indInfo = el('p', `Индивидуальные занятия (Google Документы, Word, Canva, PowerPoint): выполнено занятий — ${p.indDone} из 10, тестов решено — ${p.indQuiz} из 12.`);
      const offInfo = el('p', `Индивидуальный курс (Word, Excel, PowerPoint): выполнено занятий — ${p.offDone} из 10, тестов решено — ${p.offQuiz} из 15.`);
      detail.append(primInfo, ogeInfo, medInfo, indInfo, offInfo);
      const t = table(['Компьютерный курс','Шаги практикума','Вопросы теста']), body = t.createTBody();
      for (const topic of p.topics) {
        const row = body.insertRow();
        for (const text of [topic.title, topic.steps + ' / ' + topic.total, topic.answers + ' / ' + topic.questions]) row.insertCell().textContent = text;
      }
      detail.append(t);
    } catch { detail.append(el('p','Не удалось прочитать результаты этого участника.')); }
    let archived, target;
    try {
      archived = JSON.parse(localStorage.getItem('eduquest_platform') || '{}');
      target = JSON.parse(localStorage.getItem(Classroom.prefix(user.id) + 'eduquest_platform') || '{}');
    } catch { detail.append(el('p','Для восстановления школьных данных откройте школьный раздел участника.')); }
    if (Array.isArray(archived?.profiles) && archived.profiles.length && target && !target.profiles?.length) {
      const section = el('details'), form = el('form');
      section.append(el('summary', 'Перенести прежний школьный профиль'), form);
      const label = el('label','Профиль до появления аккаунтов'), select = el('select');
      for (const p of archived.profiles) select.add(new Option(p.name + ' · ' + p.grade + ' кл.', p.id));
      label.append(select);
      const go = el('button','Скопировать профиль участнику'), msg = el('p'); msg.setAttribute('role','status');
      form.append(label, go, msg); detail.append(section);
      form.onsubmit = async e => {
        e.preventDefault(); go.disabled = true;
        try {
          await Classroom.assignSchoolProfile(user.id, select.value);
          list(); show();
          detail.append(el('p','Прежний профиль скопирован. Оригинал сохранён в архиве.'));
        } catch (e) { msg.textContent = e.message; go.disabled = false; }
      };
    }
    detail.append(manage(user, () => { list(); h.textContent = Classroom.read().users.find(u => u.id === selected).name; }));
  }
  const create = document.querySelector('#new-account form');
  const role = create.elements.role, password = create.elements.password, grade = create.elements.grade;
  const studentOnly = create.querySelectorAll('.student-only');
  const genBtn = document.getElementById('gen-pw'), fioBtn = document.getElementById('fio-pw');
  const createdCard = document.getElementById('created-card');
  const createCoursesBox = document.getElementById('create-courses');
  if (createCoursesBox) buildCourseCheckboxes(createCoursesBox, null);

  function syncCreateForm() {
    const isStudent = role.value === 'student';
    studentOnly.forEach(node => { node.hidden = !isStudent; });
    password.minLength = isStudent ? 4 : 10;
    password.placeholder = isStudent ? 'Придумайте пароль (от 4 символов)' : 'Пароль учителя (от 10 символов)';
    create.querySelector('.role-note').textContent = isStudent
      ? 'Отметьте нужные курсы (например, только «Подготовка к ОГЭ» или все сразу). Пароль — от 4 символов.'
      : 'От 10 символов. Учитель получит полный доступ к управлению классом и учениками.';
  }
  role.onchange = syncCreateForm;
  syncCreateForm();

  if (genBtn) {
    genBtn.onclick = () => {
      const words = ['kurs', 'urok', 'start', 'zvezda', 'klass', 'oge'];
      const w = words[Math.floor(Math.random() * words.length)];
      const num = Math.floor(100 + Math.random() * 900);
      password.value = role.value === 'teacher' ? (w + num + 'teach' + Math.floor(10 + Math.random() * 89)) : (w + num);
      password.focus();
    };
  }
  if (fioBtn) {
    fioBtn.onclick = () => {
      const n = create.elements.login.value.trim();
      if (!n) { create.elements.login.focus(); return; }
      password.value = n;
    };
  }

  create.onsubmit = async e => {
    e.preventDefault();
    const submit = create.querySelector('button[type=submit]'), msg = create.querySelector('[role=status]');
    const name = create.elements.login.value.trim();
    const pw = password.value;
    const isStudent = role.value === 'student';
    const minLen = isStudent ? 4 : 10;
    const pickedCourses = isStudent && createCoursesBox ? readSelectedCourses(createCoursesBox) : undefined;

    msg.classList.remove('err');
    if (createdCard) createdCard.hidden = true;
    if (!name) { msg.classList.add('err'); msg.textContent = 'Введите фамилию и имя (логин).'; create.elements.login.focus(); return; }
    if (pw.length < minLen) { msg.classList.add('err'); msg.textContent = 'Слишком короткий пароль: нужно минимум ' + minLen + ' символов.'; password.focus(); return; }
    if (isStudent && createCoursesBox && !pickedCourses.length) { msg.classList.add('err'); msg.textContent = 'Отметьте хотя бы один курс для ученика.'; return; }

    submit.disabled = true;
    msg.textContent = 'Создаём аккаунт…';
    try {
      const sameAsFio = isStudent && pw.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru');
      const opts = isStudent ? { fioLogin: sameAsFio, grade: Number(grade?.value || 1), courses: pickedCourses } : undefined;
      selected = await Classroom.addAccount(role.value, name, pw, opts);
      create.elements.login.value = ''; password.value = '';
      list(); show();
      msg.textContent = 'Аккаунт успешно создан!';

      if (isStudent && createdCard) {
        const inviteUrl = Classroom.createInvite(selected);
        const openedTitles = Classroom.COURSES.filter(c => !pickedCourses || pickedCourses.includes(c.id)).map(c => c.title).join(', ');
        createdCard.hidden = false;
        createdCard.replaceChildren();
        const title = el('strong', '✅ Ученик добавлен: ' + name);
        const info = el('p', 'Логин: ' + name + '  ·  Пароль: ' + pw + '  ·  Курсы: ' + openedTitles);
        const hint = el('p', 'Для онлайн-занятий отправьте ученику эту персональную ссылку — по ней откроются только выбранные для него курсы:');
        const copyBtn = el('button', '📋 Скопировать логин, пароль и ссылку для входа');
        copyBtn.type = 'button';
        const copyStatus = el('span'); copyStatus.className = 'invite-msg';
        copyBtn.onclick = async () => {
          const txt = `Учебная платформа\nОткрытые курсы: ${openedTitles}\nПерсональная ссылка для входа: ${inviteUrl}\nЛогин: ${name}\nПароль: ${pw}`;
          try { await navigator.clipboard.writeText(txt); copyStatus.textContent = ' Скопировано!'; }
          catch { prompt('Скопируйте данные для ученика:', txt); }
        };
        createdCard.append(title, info, hint, copyBtn, copyStatus);
      }
      create.elements.login.focus();
    } catch (error) {
      msg.classList.add('err');
      msg.textContent = error.message || 'Не удалось создать аккаунт.';
    } finally {
      submit.disabled = false;
    }
  };
  list(); show();
  const backup = document.getElementById('class-copy');
  backup.onsubmit = async e => {
    e.preventDefault(); const go = backup.querySelector('button'), pw = backup.querySelector('input'), msg = backup.querySelector('[role=status]');
    go.disabled = true;
    try {
      const file = await Classroom.exportClass(pw.value);
      const url = URL.createObjectURL(new Blob([file], { type:'application/json' }));
      const a = el('a'); a.href = url; a.download = 'Учебный-класс-' + new Date().toISOString().slice(0,10) + '.json';
      a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      pw.value = ''; msg.textContent = 'Копия подготовлена для скачивания.';
    } catch (e) { msg.textContent = e.message; }
    finally { go.disabled = false; }
  };
  const settings = document.getElementById('teacher-settings');
  settings.append(schoolLink('teacher', 'Открыть школьные профили, созданные до появления аккаунтов'),
    el('p','Прежние общие тесты и практикумы доступны в каталоге первого учителя класса.'));
})();
