(() => {
  const teacherPage = document.body.hasAttribute('data-teacher');
  const accounts = Classroom;
  const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n; };
  function input(form, title, type, auto, min) {
    const label = el('label', title), field = el('input');
    field.type = type; field.autocomplete = auto; field.required = true;
    field.minLength = min; field.maxLength = type === 'password' ? 128 : 32;
    label.append(field); form.append(label);
    return field;
  }
  function panel() {
    const panel = el('section');
    panel.className = 'account-screen';
    document.body.prepend(panel);
    return panel;
  }
  function showGate(setup) {
    const box = panel();
    box.append(el('p', 'Учебная платформа'), el('h1', setup ? 'Настроить класс' : teacherPage ? 'Вход для учителя' : 'Вход в курсы'));
    box.append(el('p', setup ? 'Первую настройку выполняет учитель на этом компьютере. Задайте своё имя и пароль, затем получите семь отдельных записей для участников.' :
      teacherPage ? 'Введите имя и пароль учителя этого класса.' : 'Введите имя и пароль, которые выдал учитель.'));
    const form = el('form');
    const name = input(form, setup ? 'Имя учителя' : 'Имя', 'text', 'username', 1);
    if (setup) name.value = 'Учитель';
    const pw = input(form, setup ? 'Пароль учителя (от 10 символов)' : 'Пароль', 'password', setup ? 'new-password' : 'current-password', setup ? 10 : 1);
    const confirmation = setup ? input(form, 'Повторите пароль', 'password', 'new-password', 10) : null;
    const feedback = el('p'); feedback.setAttribute('role', 'status');
    const submit = el('button', setup ? 'Создать класс' : 'Войти');
    form.append(submit, feedback); box.append(form);
    if (setup) {
      const transfer = el('details'), load = el('form');
      transfer.append(el('summary', 'Перенести существующий класс с флешки'), load);
      const file = input(load, 'Файл класса', 'file', 'off', 0); file.accept = '.json';
      const password = input(load, 'Пароль учителя из копии', 'password', 'current-password', 1);
      const go = el('button', 'Загрузить класс'), status = el('p'); status.setAttribute('role','status');
      load.append(go, status); box.append(transfer);
      load.onsubmit = async e => {
        e.preventDefault(); go.disabled = true;
        try { await accounts.importClass(file.files[0], password.value); location.replace(accounts.adminURL); }
        catch (e) { status.textContent = e.message; }
        finally { go.disabled = false; }
      };
    } else {
      const link = el('a', teacherPage ? '← Вход для участников' : 'Кабинет учителя');
      link.href = teacherPage ? accounts.homeURL : accounts.adminURL; box.append(link);
    }
    form.onsubmit = async e => {
      e.preventDefault(); submit.disabled = true;
      try {
        if (setup) {
          if (pw.value !== confirmation.value) throw Error('Пароли различаются. Введите их ещё раз.');
          feedback.textContent = 'Готовим учётные записи…';
          const cards = await accounts.setup(name.value, pw.value);
          // Passwords exist only on this sheet, until the teacher leaves the page.
          window.addEventListener('storage', () => { if (!accounts.current()) { box.replaceChildren(); location.reload(); } });
          window.addEventListener('pagehide', () => box.replaceChildren(), { once:true });
          window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
          box.replaceChildren(el('h1', 'Доступ для участников'), el('p', 'Раздайте каждому только его строку. Сохраните или распечатайте лист сейчас. Позже пароль можно заменить в кабинете.'));
          const list = el('dl');
          for (const c of cards) list.append(el('dt', c.name), el('dd', c.password));
          const print = el('button', 'Распечатать'); print.onclick = () => window.print();
          const done = el('a', 'Открыть кабинет учителя'); done.href = accounts.adminURL;
          box.append(list, print, done);
        } else {
          await accounts.login(name.value, pw.value, teacherPage);
          location.reload();
        }
      } catch (error) { feedback.textContent = error.message; }
      finally { submit.disabled = false; }
    };
  }
  function addBar(user) {
    const nav = el('nav'); nav.className = 'account-bar'; nav.setAttribute('aria-label', 'Учётная запись');
    const school = document.getElementById('stage');
    const link = el('a', 'Кабинет учителя'); link.href = accounts.adminURL;
    const out = el('button', 'Выйти');
    out.onclick = async () => {
      if (school && window.Q?.save && accounts.current()) await Q.save();
      await accounts.logout();
    };
    nav.append(el('strong', user.name));
    if (user.id === 'teacher' && !teacherPage) nav.append(link);
    nav.append(out);
    if (school) { nav.classList.add('account-school-bar'); }
    document.body.prepend(nav);
  }
  async function start() {
    if (!window.crypto?.subtle) throw Error('Для входа откройте платформу с флешки в актуальном Chrome или Edge либо используйте сайт по HTTPS.');
    await accounts.restore();
    const user = accounts.current();
    if (!user || (teacherPage && user.id !== 'teacher')) { showGate(!accounts.read()); return; }
    function checkSession() {
      if (!accounts.current()) { document.documentElement.classList.add('classroom-pending'); location.reload(); }
    }
    window.addEventListener('storage', e => { if (!e.key || e.key === accounts.rosterKey) checkSession(); });
    window.addEventListener('pageshow', checkSession);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
    window.ClassroomBootManaged = true;
    const scripts = Array.from(document.querySelectorAll('script[data-classroom-src]'), item => {
      const script = el('script');
      // Ordered execution with parallel downloads, including classic school scripts.
      script.async = false;
      script.src = item.dataset.classroomSrc;
      return new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => reject(Error('Не удалось открыть файлы курса. Проверьте, что папка скопирована целиком.'));
        document.head.append(script);
      });
    });
    await Promise.all(scripts);
    if (!accounts.current()) { location.reload(); return; }
    if (window.Q?.boot) {
      Q.boot();
      if (user.id === 'teacher' && new URLSearchParams(location.search).get('panel') === 'teacher') await Q.showTeacher();
    }
    addBar(user);
    document.documentElement.classList.remove('classroom-pending');
  }
  start().catch(e => { panel().append(el('h1', 'Не удалось открыть класс'), el('p', e.message)); });
})();
