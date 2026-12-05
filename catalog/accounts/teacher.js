(() => {
  Classroom.teacher();
  const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text ?? ''; return n; };
  const school = document.body.dataset.school;
  const roster = document.getElementById('roster'), detail = document.getElementById('account-detail');
  let selected = 'seat-1';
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
    return { passed, topics };
  }
  function table(titles) {
    const table = el('table'), head = table.createTHead().insertRow();
    for (const title of titles) head.append(el('th', title));
    return table;
  }
  function manage(user, refreshed) {
    const form = el('form'); form.className = 'fields';
    function field(title, type, value) {
      const label = el('label', title), input = el('input');
      input.type = type; input.value = value; label.append(input); form.append(label);
      return input;
    }
    const name = field('Имя для входа', 'text', user.name);
    name.maxLength = 32; name.required = true;
    const password = field('Новый пароль (оставьте пустым, чтобы сохранить текущий)', 'password', '');
    password.autocomplete = 'new-password'; password.minLength = user.id === 'teacher' ? 10 : 6; password.maxLength = 128;
    let blocked;
    if (user.id !== 'teacher') {
      blocked = field('Приостановить доступ', 'checkbox', '');
      blocked.checked = Boolean(user.disabled);
    }
    const submit = el('button', 'Сохранить изменения'), msg = el('p');
    msg.setAttribute('role','status');
    form.append(submit,msg);
    form.onsubmit = async e => {
      e.preventDefault(); submit.disabled = true;
      try {
        await Classroom.update(user.id, name.value, password.value, Boolean(blocked?.checked));
        if (user.id === 'teacher' && password.value) { await Classroom.logout(); return; }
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
    const t = table(['Участник','Доступ','Уроки пройдены','Практикумы']);
    const body = t.createTBody();
    for (const user of Classroom.read().users.filter(u => u.id !== 'teacher')) {
      const row = body.insertRow(), b = el('button', user.name);
      b.setAttribute('aria-pressed',selected === user.id);
      b.onclick = () => { selected = user.id; list(); show(); detail.querySelector('h2').focus(); };
      row.insertCell().append(b);
      row.insertCell().textContent = user.disabled ? 'Приостановлен' : 'Открыт';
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
    detail.replaceChildren(h, schoolLink(user.id,'Открыть профиль, отчёт и настройки школьного курса'));
    try {
      const t = table(['Компьютерный курс','Шаги практикума','Вопросы теста']), body = t.createTBody();
      for (const topic of progress(selected).topics) {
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
    el('p','Прежние тесты и практикумы компьютерного курса доступны при входе в каталог под именем учителя.'),
    manage(Classroom.teacher(), () => { document.querySelector('.account-bar strong').textContent = Classroom.teacher().name; }));
})();
