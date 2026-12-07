(() => {
  const teacherPage = document.body.hasAttribute('data-teacher');
  const accounts = Classroom;
  const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n; };

  function input(form, title, type, auto, min) {
    const label = el('label', title), field = el('input');
    field.type = type; field.autocomplete = auto; field.required = true;
    field.minLength = min; field.maxLength = type === 'password' ? 128 : 64;
    if (type === 'password') {
      const wrap = el('div'); wrap.className = 'pw-wrap';
      const eye = el('button', 'Показать'); eye.type = 'button'; eye.className = 'pw-toggle';
      eye.onclick = () => {
        const show = field.type === 'password';
        field.type = show ? 'text' : 'password';
        eye.textContent = show ? 'Скрыть' : 'Показать';
      };
      wrap.append(field, eye); label.append(wrap);
    } else {
      label.append(field);
    }
    form.append(label);
    return field;
  }

  function panel() {
    const heroShowcase = document.querySelector('.hero-showcase');
    if (!heroShowcase && !document.querySelector('.login-orbs')) {
      const orbs = el('div'); orbs.className = 'login-orbs'; orbs.setAttribute('aria-hidden', 'true');
      orbs.innerHTML = '<span class="lo1"></span><span class="lo2"></span><span class="lo3"></span><span class="lo4"></span><span class="lo5"></span>';
      document.body.prepend(orbs);
    }
    const p = el('section');
    p.className = 'account-screen';
    p.id = 'login-section';
    if (heroShowcase) {
      heroShowcase.insertAdjacentElement('afterend', p);
    } else {
      document.body.prepend(p);
    }
    return p;
  }

  function createPerchedOwl() {
    const wrap = el('div');
    wrap.className = 'owl-perch';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `
      <div class="owl-greet" id="owl-greet">Привет! 👋</div>
      <svg class="owl-svg" viewBox="0 0 180 132" width="144" height="106">
        <!-- Ears -->
        <polygon points="50,36 40,12 70,26" fill="#6D4C41"/>
        <polygon points="130,36 140,12 110,26" fill="#6D4C41"/>
        <!-- Body -->
        <ellipse cx="90" cy="74" rx="50" ry="48" fill="#8D6E63"/>
        <ellipse cx="90" cy="88" rx="34" ry="32" fill="#FFF3E0"/>
        <!-- Feather tufts -->
        <path d="M78 86 Q82 91 86 86 M94 86 Q98 91 102 86 M86 98 Q90 103 94 98" stroke="#D7B899" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- Left wing (normal & waving) -->
        <g class="owl-wing-l">
          <ellipse cx="42" cy="78" rx="14" ry="28" transform="rotate(14 42 78)" fill="#6D4C41"/>
        </g>
        <!-- Right wing (waves on hover!) -->
        <g class="owl-wing-r">
          <ellipse cx="138" cy="78" rx="14" ry="28" transform="rotate(-14 138 78)" fill="#6D4C41"/>
        </g>
        <!-- Eyes normal -->
        <g class="owl-eyes-open">
          <circle cx="71" cy="58" r="17" fill="#FFFFFF" stroke="#2D2640" stroke-width="3"/>
          <circle cx="109" cy="58" r="17" fill="#FFFFFF" stroke="#2D2640" stroke-width="3"/>
          <line x1="88" y1="58" x2="92" y2="58" stroke="#2D2640" stroke-width="3"/>
          <circle class="owl-pupil" cx="73" cy="58" r="7.5" fill="#2D2640"/>
          <circle class="owl-pupil" cx="107" cy="58" r="7.5" fill="#2D2640"/>
          <circle cx="75.5" cy="54.5" r="2.6" fill="#FFFFFF"/>
          <circle cx="109.5" cy="54.5" r="2.6" fill="#FFFFFF"/>
        </g>
        <!-- Happy smiling eyes on hover/click -->
        <g class="owl-eyes-happy">
          <circle cx="71" cy="58" r="17" fill="#FFFFFF" stroke="#2D2640" stroke-width="3"/>
          <circle cx="109" cy="58" r="17" fill="#FFFFFF" stroke="#2D2640" stroke-width="3"/>
          <line x1="88" y1="58" x2="92" y2="58" stroke="#2D2640" stroke-width="3"/>
          <path d="M62 60 Q71 50 80 60" fill="none" stroke="#2D2640" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M100 60 Q109 50 118 60" fill="none" stroke="#2D2640" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Rosy cheeks -->
          <ellipse cx="55" cy="71" rx="7" ry="4" fill="#F472B6" opacity="0.65"/>
          <ellipse cx="125" cy="71" rx="7" ry="4" fill="#F472B6" opacity="0.65"/>
        </g>
        <!-- Shy wings covering eyes while typing password -->
        <g class="owl-eyes-shy">
          <ellipse cx="70" cy="60" rx="18" ry="15" transform="rotate(-12 70 60)" fill="#6D4C41" stroke="#4E342E" stroke-width="2"/>
          <ellipse cx="110" cy="60" rx="18" ry="15" transform="rotate(12 110 60)" fill="#6D4C41" stroke="#4E342E" stroke-width="2"/>
        </g>
        <!-- Beak -->
        <polygon class="owl-beak" points="90,64 82,76 98,76" fill="#F59E0B"/>
        <path class="owl-laugh" d="M83 75 Q90 83 97 75" fill="#FB7185" stroke="#D97706" stroke-width="1.5"/>
        <!-- Little feet perched on top of the login card -->
        <g stroke="#F59E0B" stroke-width="5" stroke-linecap="round">
          <line x1="72" y1="118" x2="68" y2="126"/>
          <line x1="78" y1="118" x2="78" y2="127"/>
          <line x1="102" y1="118" x2="102" y2="127"/>
          <line x1="108" y1="118" x2="112" y2="126"/>
        </g>
      </svg>
    `;
    const phrases = ['Привет! 👋', 'Рад тебя видеть! 😊', 'Удачи на уроке! ✨', 'Ха-ха, щекотно! 🦉'];
    let pi = 0;
    const greet = wrap.querySelector('#owl-greet');
    wrap.addEventListener('mouseenter', () => {
      wrap.classList.add('owl-happy');
      greet.textContent = phrases[pi % phrases.length];
      pi++;
    });
    wrap.addEventListener('mouseleave', () => { wrap.classList.remove('owl-happy'); });
    wrap.addEventListener('click', () => {
      wrap.classList.add('owl-happy');
      greet.textContent = phrases[pi % phrases.length];
      pi++;
      setTimeout(() => wrap.classList.remove('owl-happy'), 1800);
    });
    return wrap;
  }

  function showGate(inviteInfo) {
    const box = panel();
    const owl = createPerchedOwl();
    box.append(owl);
    const db = accounts.read();
    const existingTeachers = (db?.users || []).filter(u => accounts.isTeacher(u) && !u.disabled);

    box.append(el('p', 'Учебная платформа'));
    box.append(el('h1', teacherPage ? 'Вход для преподавателя' : 'Вход для ученика'));

    const lead = el('p', teacherPage
      ? 'Выберите преподавателя и введите пароль.'
      : inviteInfo
        ? ('Аккаунт «' + inviteInfo.name + '» готов к входу! Введите пароль, который выдал преподаватель.')
        : 'Введите фамилию и имя (логин) и пароль, которые выдал преподаватель.');
    box.append(lead);

    const form = el('form');
    form.noValidate = true;
    let name;
    const ownerHint = el('p');
    ownerHint.className = 'owner-hint';

    if (teacherPage) {
      const label = el('label', 'Преподаватель');
      name = el('select'); name.required = true; name.id = 'teacher-login'; label.htmlFor = name.id;
      const teacherNames = [];
      for (const owner of accounts.OWNERS) teacherNames.push(owner);
      for (const u of existingTeachers) {
        if (!teacherNames.some(n => n.toLocaleLowerCase('ru') === u.name.toLocaleLowerCase('ru'))) {
          teacherNames.push(u.name);
        }
      }
      for (const tName of teacherNames) name.add(new Option(tName, tName));
      form.append(label, name, ownerHint);
    } else {
      name = input(form, 'Фамилия и имя (логин)', 'text', 'username', 1);
      name.placeholder = 'Например: Алина Некрасова';
      if (inviteInfo?.name) name.value = inviteInfo.name;
    }

    const pw = input(form, 'Пароль', 'password', 'current-password', 1);
    pw.addEventListener('focus', () => { if (pw.type === 'password') owl.classList.add('owl-shy'); });
    pw.addEventListener('blur', () => { owl.classList.remove('owl-shy'); });
    const pwToggle = pw.parentElement?.querySelector('.pw-toggle');
    if (pwToggle) {
      pwToggle.addEventListener('click', () => {
        if (pw.type === 'text') owl.classList.remove('owl-shy');
        else if (document.activeElement === pw) owl.classList.add('owl-shy');
      });
    }

    const rememberLabel = el('label'); rememberLabel.className = 'remember-row';
    const rememberBox = el('input'); rememberBox.type = 'checkbox'; rememberBox.checked = true;
    rememberLabel.append(rememberBox, el('span', 'Запомнить меня на этом устройстве'));
    form.append(rememberLabel);

    const feedback = el('p'); feedback.setAttribute('role', 'status');
    const submit = el('button', 'Войти');
    form.append(submit, feedback);
    box.append(form);

    function isTeacherActivated(tName) {
      return existingTeachers.some(u => u.name.toLocaleLowerCase('ru') === tName.toLocaleLowerCase('ru'));
    }
    function syncTeacherHint() {
      if (!teacherPage) return;
      if (isTeacherActivated(name.value)) {
        ownerHint.textContent = '';
        ownerHint.hidden = true;
        submit.textContent = 'Войти в кабинет преподавателя';
      } else {
        ownerHint.hidden = false;
        ownerHint.textContent = 'Первый вход «' + name.value + '» на этом устройстве: введите пароль (от 6 символов), и браузер запомнит вас.';
        submit.textContent = 'Сохранить пароль и войти';
      }
    }
    if (teacherPage) {
      name.onchange = syncTeacherHint;
      syncTeacherHint();
    }

    const switchLink = el('a', teacherPage ? '← Вход для ученика' : 'Войти как преподаватель');
    switchLink.href = teacherPage ? accounts.homeURL : accounts.adminURL;
    switchLink.className = 'role-switch-btn';
    box.append(switchLink);

    if (teacherPage && !db) {
      const transfer = el('details'), load = el('form');
      transfer.append(el('summary', 'Перенести существующий класс с флешки / файла'), load);
      const file = input(load, 'Файл класса (.json)', 'file', 'off', 0); file.accept = '.json';
      const password = input(load, 'Пароль учителя из копии', 'password', 'current-password', 1);
      const go = el('button', 'Загрузить класс'), status = el('p'); status.setAttribute('role', 'status');
      load.append(go, status); box.append(transfer);
      load.onsubmit = async e => {
        e.preventDefault(); go.disabled = true;
        try { await accounts.importClass(file.files[0], password.value); location.replace(accounts.adminURL); }
        catch (err) { status.textContent = err.message; }
        finally { go.disabled = false; }
      };
    }

    form.onsubmit = async e => {
      e.preventDefault();
      feedback.textContent = '';
      const loginVal = name.value.trim();
      const pwVal = pw.value;
      if (!loginVal) { feedback.textContent = 'Введите фамилию и имя (логин).'; return; }
      if (!pwVal) { feedback.textContent = 'Введите пароль.'; return; }

      submit.disabled = true;
      feedback.textContent = 'Проверяем доступ…';
      try {
        if (teacherPage && !isTeacherActivated(loginVal)) {
          await accounts.activateOwner(loginVal, pwVal, rememberBox.checked);
          location.reload();
        } else {
          await accounts.login(loginVal, pwVal, teacherPage, rememberBox.checked);
          location.reload();
        }
      } catch (error) {
        feedback.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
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
    if (accounts.isTeacher(user) && !teacherPage) nav.append(link);
    nav.append(out);
    if (school) { nav.classList.add('account-school-bar'); }
    document.body.prepend(nav);
  }

  function applyCourseAccess(user) {
    // 1. На главной странице каталога оставляем только разрешённые ученику курсы
    const courseItems = document.querySelectorAll('.courses > li[data-course]');
    if (courseItems.length && !accounts.isTeacher(user)) {
      courseItems.forEach(item => {
        const cid = item.dataset.course;
        item.hidden = !accounts.canAccessCourse(user, cid);
      });
    }
    // 2. Внутри конкретного курса проверяем право доступа
    const currentCourse = accounts.courseFromPath(location.pathname);
    if (currentCourse && !accounts.canAccessCourse(user, currentCourse)) {
      const box = panel();
      box.append(
        el('h1', 'Курс пока закрыт'),
        el('p', 'Преподаватель открыл для вашего аккаунта другие курсы. Вы можете вернуться к своим доступным курсам.')
      );
      const back = el('a', '← Вернуться к моим курсам');
      back.href = accounts.homeURL;
      back.className = 'role-switch-btn';
      box.append(back);
      addBar(user);
      return false;
    }
    return true;
  }

  async function start() {
    if (!window.crypto?.subtle) throw Error('Для входа откройте платформу с флешки в актуальном Chrome или Edge либо используйте сайт по HTTPS.');
    if (window.PlatformCloud?.isConfigured?.()) {
      await window.PlatformCloud.pull().catch(() => {});
    }
    const params = new URLSearchParams(location.search);
    const inviteToken = params.get('invite');
    if (inviteToken && !teacherPage) {
      const inviteInfo = await accounts.acceptInvite(inviteToken);
      try {
        params.delete('invite');
        const cleanUrl = location.pathname + (params.toString() ? '?' + params.toString() : '') + location.hash;
        history.replaceState(null, '', cleanUrl);
      } catch { /* ignore */ }
      showGate(inviteInfo);
      return;
    }
    await accounts.restore();
    const user = accounts.current();
    if (!user || (teacherPage && !accounts.isTeacher(user))) { showGate(null); return; }
    if (!applyCourseAccess(user)) return;

    function checkSession() {
      if (!accounts.current()) { document.documentElement.classList.add('classroom-pending'); location.reload(); }
    }
    window.addEventListener('storage', e => { if (!e.key || e.key === accounts.rosterKey) checkSession(); });
    window.addEventListener('pageshow', checkSession);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
    window.ClassroomBootManaged = true;
    const scripts = Array.from(document.querySelectorAll('script[data-classroom-src]'), item => {
      const script = el('script');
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
      if (accounts.isTeacher(user) && new URLSearchParams(location.search).get('panel') === 'teacher') await Q.showTeacher();
    }
    addBar(user);
    document.documentElement.classList.remove('classroom-pending');
  }
  start().catch(e => { panel().append(el('h1', 'Не удалось открыть класс'), el('p', e.message)); });
})();
