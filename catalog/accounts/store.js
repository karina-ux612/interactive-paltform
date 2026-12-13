// One classroom per browser. The password-derived session secret stays in the tab.
const Classroom = (() => {
  const rosterKey = 'interactive-paltform:classroom:v1';
  const sessionKey = rosterKey + ':session';
  const rememberKey = rosterKey + ':remember';
  const COURSES = [
    { id: 'school-discoveries', title: 'Школа открытий', subtitle: '1–3 классы', path: 'apps/school-discoveries/' },
    { id: 'primary-classes', title: 'Начальные классы', subtitle: 'Чтение с нуля · ФГОС НОО', path: 'apps/primary-classes/' },
    { id: 'computer-skills', title: 'Компьютерные курсы', subtitle: 'Word, Excel, PowerPoint, Scratch, ИИ', path: 'apps/computer-skills/' },
    { id: 'oge-prep', title: 'Подготовка к ОГЭ', subtitle: '9 класс · Математика и Обществознание', path: 'apps/oge-prep/' },
    { id: 'med-trainer', title: 'Медицинский тренажёр', subtitle: 'Курс для медсестёр · Тест и тренажёр', path: 'apps/med-trainer/' },
    { id: 'individual-lessons', title: 'Индивидуальные занятия', subtitle: 'Google Документы, Word, Canva, PowerPoint · 10 занятий', path: 'apps/individual-lessons/' },
    { id: 'office-individual', title: 'Индивидуальный курс. Word, Excel, PowerPoint', subtitle: '10 занятий с Мудрой совой-айтишником', path: 'apps/office-individual/' }
  ];
  const OWNERS = ['Карина Андреевна', 'Влад'];
  const validCourseIds = new Set(COURSES.map(c => c.id));
  function cleanCourses(list) {
    if (!Array.isArray(list)) return null;
    const filtered = [...new Set(list.filter(id => validCourseIds.has(id)))];
    return filtered.length ? filtered : null;
  }
  function canAccessCourse(user, courseId) {
    if (!user) return false;
    if (isTeacher(user)) return true;
    if (!Array.isArray(user.courses) || !user.courses.length) return true;
    return user.courses.includes(courseId);
  }
  function courseFromPath(pathname) {
    const p = String(pathname || '');
    if (p.includes('/school-discoveries/') || p.includes('/Школа открытий')) return 'school-discoveries';
    if (p.includes('/primary-classes/')) return 'primary-classes';
    if (p.includes('/computer-skills/')) return 'computer-skills';
    if (p.includes('/oge-prep/')) return 'oge-prep';
    if (p.includes('/med-trainer/')) return 'med-trainer';
    if (p.includes('/individual-lessons/')) return 'individual-lessons';
    if (p.includes('/office-individual/')) return 'office-individual';
    return null;
  }
  const root = new URL('../../', document.currentScript.src);
  const adminURL = new URL('teacher.html', root).href;
  const homeURL = new URL('index.html', root).href;
  let active, proof, nonce;
  const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
  const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
  const normalize = s => String(s ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru');
  const wordSignature = s => normalize(s).split(' ').filter(Boolean).sort().join(' ');
  const bytes = s => new TextEncoder().encode(s);
  function read() {
    const raw = localStorage.getItem(rosterKey);
    if (raw === null) return null;
    const db = JSON.parse(raw);
    upgradeRoles(db.users);
    return db;
  }
  // Legacy rosters have stable IDs and no role field. Keep their progress keys intact.
  function upgradeRoles(users) {
    for (const u of users) {
      if (u.role === undefined && u.id === 'teacher') u.role = 'teacher';
      if (u.role === undefined && /^seat-\d+$/.test(u.id)) u.role = 'student';
    }
  }
  function isTeacher(user) { return user?.role === 'teacher'; }
  function serialized(action) {
    if (navigator.locks) return navigator.locks.request(rosterKey, action);
    // Keep read/modify/write atomic across tabs on browsers without Web Locks.
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(rosterKey, 1);
      open.onupgradeneeded = () => open.result.createObjectStore('lock');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result, tx = db.transaction('lock', 'readwrite');
        let result, error;
        tx.objectStore('lock').get(0).onsuccess = () => {
          try { result = action(); } catch (e) { error = e; tx.abort(); }
        };
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onabort = () => { db.close(); reject(error || tx.error); };
      };
    });
  }
  async function derive(password, salt) {
    const key = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: bytes(salt), iterations: 600000, hash: 'SHA-256' }, key, 256));
  }
  async function digest(secret) { return hex(await crypto.subtle.digest('SHA-256', bytes(secret))); }
  async function credentials(password) {
    const salt = random(16), secret = await derive(password, salt);
    return { salt, hash: await digest(secret) };
  }
  function setSession(db, user, secret, remember) {
    const token = random(16);
    db.session = token;
    const payload = JSON.stringify({ id: user.id, secret, token });
    sessionStorage.setItem(sessionKey, payload);
    if (remember) localStorage.setItem(rememberKey, payload);
    else localStorage.removeItem(rememberKey);
    localStorage.setItem(rosterKey, JSON.stringify(db));
    active = user; nonce = token; proof = user.hash;
  }
  function current(db = read()) {
    if (!active || db?.session !== nonce) return null;
    return db.users.find(u => u.id === active.id && !u.disabled && u.hash === proof) || null;
  }
  function teacher(db = read()) {
    const user = current(db);
    if (!isTeacher(user)) throw Error('Войдите под именем учителя.');
    return user;
  }
  async function restore() {
    const raw = sessionStorage.getItem(sessionKey) || localStorage.getItem(rememberKey);
    if (!raw) return;
    const s = JSON.parse(raw), db = read();
    const u = db?.users.find(u => u.id === s.id && !u.disabled);
    if (u && s.token === db.session && await digest(s.secret) === u.hash) {
      active = u; nonce = s.token; proof = u.hash;
      sessionStorage.setItem(sessionKey, raw);
    } else {
      localStorage.removeItem(rememberKey);
    }
  }
  function validName(name) {
    const clean = String(name ?? '').trim();
    if (!clean || clean.length > 64) throw Error('Введите имя длиной от 1 до 64 символов.');
  }
  function validPassword(password, min) {
    if (password.length < min || password.length > 128) throw Error('Длина пароля — от ' + min + ' до 128 символов.');
  }
  function defaultSchoolProfile(name, grade) {
    const g = [1, 2, 3].includes(Number(grade)) ? Number(grade) : 1;
    const pid = 'p' + random(16);
    const look = { skin: 'sk2', hair: 'h1', hairc: 'hc1', outfit: 'o1', acc: '', bg: 'b1' };
    return {
      v: 2,
      cur: pid,
      profiles: [{
        id: pid, name: name.trim(), created: Date.now(), grade: g, level: 2, avatar: 'kot', look,
        stars: 0, spent: 0, streak: 0, bestStreak: 0, persist: 0,
        awarded: {}, owned: {}, lessons: {}, medals: {}, collection: {}, diag: {}, log: []
      }],
      settings: {}
    };
  }
  async function setup(name, password, remember) {
    validName(name); validPassword(password, 10);
    const salt = random(16), secret = await derive(password, salt);
    const admin = { id: 'teacher', role: 'teacher', name: name.trim(), salt, hash: await digest(secret) };
    return serialized(() => {
      if (read()) throw Error('Класс уже создан. Обновите страницу для входа.');
      setSession({ users: [admin] }, admin, secret, Boolean(remember));
    });
  }
  async function activateOwner(name, password, remember) {
    validName(name); validPassword(password, 6);
    const cleanName = name.trim();
    const salt = random(16), secret = await derive(password, salt);
    const hash = await digest(secret);
    return serialized(() => {
      const db = read() || { users: [] };
      if (db.users.some(u => isTeacher(u) && normalize(u.name) === normalize(cleanName))) {
        throw Error('Этот преподаватель уже активирован на устройстве. Введите его пароль.');
      }
      const id = db.users.some(u => u.id === 'teacher') ? ('user-' + random(16)) : 'teacher';
      const admin = { id, role: 'teacher', name: cleanName, salt, hash };
      db.users.push(admin);
      setSession(db, admin, secret, Boolean(remember));
    });
  }
  function uniqueName(users, name, except) {
    if (users.some(u => u.id !== except && normalize(u.name) === normalize(name))) throw Error('Это имя уже занято.');
  }
  async function addAccount(role, name, password, options) {
    teacher();
    if (!['teacher','student'].includes(role)) throw Error('Выберите роль.');
    validName(name);
    const opts = options || {};
    const fioLogin = role === 'student' && Boolean(opts.fioLogin);
    const cleanName = name.trim().replace(/\s+/g, ' ');
    let effectivePassword = password;
    if (fioLogin) {
      effectivePassword = normalize(cleanName);
      if (effectivePassword.length < 2) throw Error('Введите фамилию и имя (минимум 2 символа).');
    } else {
      validPassword(password, role === 'teacher' ? 10 : 4);
    }
    const credential = await credentials(effectivePassword);
    return serialized(() => {
      const db = read(); teacher(db);
      uniqueName(db.users, cleanName);
      const id = 'user-' + random(16);
      const record = { id, role, name: cleanName, ...credential };
      if (fioLogin) record.fioLogin = true;
      const courses = role === 'student' ? cleanCourses(opts.courses) : null;
      if (courses) record.courses = courses;
      db.users.push(record);
      localStorage.setItem(rosterKey, JSON.stringify(db));
      if (role === 'student' && [1, 2, 3].includes(Number(opts.grade))) {
        const schoolKey = prefix(id) + 'eduquest_platform';
        if (localStorage.getItem(schoolKey) === null) {
          localStorage.setItem(schoolKey, JSON.stringify(defaultSchoolProfile(cleanName, opts.grade)));
        }
      }
      return id;
    });
  }
  function findUserForLogin(users, name, teacherOnly) {
    const normName = normalize(name);
    const exact = users.find(u => normalize(u.name) === normName);
    if (exact || teacherOnly) return exact;
    const sig = wordSignature(name);
    if (!sig.includes(' ')) return null;
    const matches = users.filter(u => u.fioLogin && !u.disabled && wordSignature(u.name) === sig);
    return matches.length === 1 ? matches[0] : null;
  }
  async function login(name, password, teacherOnly, remember) {
    const db0 = read();
    const u = db0 ? findUserForLogin(db0.users, name, teacherOnly) : null;
    const message = 'Проверьте имя и пароль или обратитесь к учителю.';
    if (!u || u.disabled || (teacherOnly && !isTeacher(u))) throw Error(message);
    let secret = await derive(password, u.salt);
    let ok = await digest(secret) === u.hash;
    if (!ok && u.fioLogin) {
      const normPass = normalize(password);
      secret = await derive(normPass, u.salt);
      ok = await digest(secret) === u.hash;
      if (!ok && wordSignature(password) === wordSignature(u.name)) {
        secret = await derive(normalize(u.name), u.salt);
        ok = await digest(secret) === u.hash;
      }
    }
    if (!ok) throw Error(message);
    return serialized(() => {
      const db = read(), next = db.users.find(v => v.id === u.id);
      if (next.disabled || next.hash !== u.hash || next.name !== u.name) throw Error(message);
      setSession(db, next, secret, Boolean(remember));
    });
  }
  async function logout() {
    await serialized(() => {
      const db = read();
      if (db && current(db)) { db.session = null; localStorage.setItem(rosterKey, JSON.stringify(db)); }
      sessionStorage.removeItem(sessionKey);
      localStorage.removeItem(rememberKey);
      active = null;
    });
    location.replace(homeURL);
  }
  async function update(id, name, password, disabled, options) {
    teacher(); validName(name);
    const user = read().users.find(u => u.id === id);
    if (!user) throw Error('Учётная запись не найдена.');
    const opts = options || {};
    const cleanName = name.trim().replace(/\s+/g, ' ');
    const wantFio = !isTeacher(user) && (opts.fioLogin !== undefined ? Boolean(opts.fioLogin) : (Boolean(user.fioLogin) && !password));
    let next;
    if (wantFio) {
      const normName = normalize(cleanName);
      if (normName.length < 2) throw Error('Введите фамилию и имя (минимум 2 символа).');
      if (!user.fioLogin || normalize(user.name) !== normName) next = await credentials(normName);
    } else if (password) {
      validPassword(password, isTeacher(user) ? 10 : 4);
      next = await credentials(password);
    } else if (user.fioLogin && opts.fioLogin === false) {
      throw Error('Задайте новый пароль (от 4 символов), чтобы отключить вход по ФИО.');
    }
    return serialized(() => {
      const db = read(), editor = teacher(db);
      const u = db.users.find(u => u.id === id);
      if (id === editor.id && disabled) throw Error('Нельзя приостановить собственный доступ.');
      uniqueName(db.users, cleanName, id);
      const prevName = u.name;
      Object.assign(u, { name: cleanName, disabled }, next);
      if (!isTeacher(u)) {
        if (wantFio) u.fioLogin = true;
        else delete u.fioLogin;
        if (opts.courses !== undefined) {
          const nextCourses = cleanCourses(opts.courses);
          if (nextCourses) u.courses = nextCourses;
          else delete u.courses;
        }
      }
      localStorage.setItem(rosterKey, JSON.stringify(db));
      if (!isTeacher(u) && prevName !== cleanName) {
        const schoolKey = prefix(id) + 'eduquest_platform';
        try {
          const raw = localStorage.getItem(schoolKey);
          if (raw) {
            const sd = JSON.parse(raw);
            if (Array.isArray(sd.profiles) && sd.profiles.length === 1) {
              sd.profiles[0].name = cleanName;
              localStorage.setItem(schoolKey, JSON.stringify(sd));
            }
          }
        } catch { /* ignore */ }
      }
    });
  }
  // Old unassigned progress remains in the teacher's archive.
  function prefix(id) { return id === 'teacher' ? '' : rosterKey + ':' + id + ':'; }
  function dataKey(key) {
    const u = current();
    if (!u) throw Error('Сеанс завершён. Войдите снова.');
    const target = new URLSearchParams(location.search).get('student');
    if (isTeacher(u) && target && read().users.some(v => v.id === target)) return prefix(target) + key;
    return prefix(u.id) + key;
  }
  // An encrypted class copy can initialize a second offline computer. Active sessions
  // and teacher-only archival data from the old version stay on the original device.
  function unhex(s) {
    const result = new Uint8Array(s.length / 2);
    for (let i = 0; i < result.length; i++) result[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
    return result;
  }
  async function encryptionKey(password, salt) {
    const k = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name:'PBKDF2', hash:'SHA-256', iterations:600000, salt:bytes(salt) },
      k, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
  }
  function accountDataKey(key, ids) {
    if (!key.startsWith(rosterKey + ':')) return false;
    const suffix = key.slice(rosterKey.length + 1);
    const end = suffix.indexOf(':');
    if (!ids.has(suffix.slice(0, end))) return false;
    return /^(eduquest_platform(?:_backups)?|oge-prep:v1|primary-classes:v1|computer-skills:(?:progress|workshop):v1:(?:word|excel|powerpoint|ai|scratch-move|scratch-score))$/.test(suffix.slice(end + 1));
  }
  async function exportClass(password) {
    const admin = teacher();
    if (await digest(await derive(password, admin.salt)) !== admin.hash) throw Error('Проверьте пароль учителя.');
    const db = read(); teacher(db);
    const data = {}, ids = new Set(db.users.map(u => u.id));
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (accountDataKey(key, ids)) data[key] = localStorage.getItem(key);
    }
    const salt = random(16), iv = random(12);
    const cipher = await crypto.subtle.encrypt({ name:'AES-GCM', iv:unhex(iv) }, await encryptionKey(password,salt),
      bytes(JSON.stringify({ users: db.users, exporterId: admin.id, data })));
    return JSON.stringify({ format:'classroom-2', salt, iv, ciphertext:hex(cipher) });
  }
  async function importClass(file, password) {
    if (read()) throw Error('В этом браузере уже настроен класс.');
    if (file.size > 24 * 1024 * 1024) throw Error('Файл слишком большой.');
    let db;
    try {
      const f = JSON.parse(await file.text());
      if (!['classroom-1','classroom-2'].includes(f.format) || !/^[a-f0-9]{32}$/.test(f.salt) || !/^[a-f0-9]{24}$/.test(f.iv) ||
          typeof f.ciphertext !== 'string' || !/^[a-f0-9]+$/.test(f.ciphertext) || f.ciphertext.length % 2) throw Error();
      const plain = await crypto.subtle.decrypt({ name:'AES-GCM', iv:unhex(f.iv) }, await encryptionKey(password,f.salt),unhex(f.ciphertext));
      db = JSON.parse(new TextDecoder().decode(plain));
      if (!Array.isArray(db.users)) throw Error();
      upgradeRoles(db.users);
      const ids = new Set(), names = new Set();
      for (const u of db.users) {
        if (!/^(teacher|seat-\d+|user-[a-f0-9]{32})$/.test(u.id) || ids.has(u.id) ||
            !['student','teacher'].includes(u.role) || (u.id === 'teacher' && !isTeacher(u)) ||
            typeof u.name !== 'string' || !u.name.trim() || u.name.length > 64 || names.has(normalize(u.name)) ||
            !/^[a-f0-9]{32}$/.test(u.salt) || !/^[a-f0-9]{64}$/.test(u.hash)) throw Error();
        ids.add(u.id); names.add(normalize(u.name));
      }
      if (f.format === 'classroom-1') db.exporterId = 'teacher';
      if (!db.users.some(u => u.id === db.exporterId && isTeacher(u) && !u.disabled)) throw Error();
      if (!db.data || !Object.entries(db.data).every(([k,v]) => accountDataKey(k, ids) && typeof v === 'string')) throw Error();
    } catch { throw Error('Проверьте файл класса и пароль учителя на момент создания копии.'); }
    const admin = db.users.find(u => u.id === db.exporterId), secret = await derive(password, admin.salt);
    if (await digest(secret) !== admin.hash) throw Error('Пароль копии не совпадает с паролем учителя.');
    await serialized(() => {
      if (read()) throw Error('В этом браузере уже настроен класс.');
      const written = [];
      try {
        for (const [k,v] of Object.entries(db.data)) {
          if (localStorage.getItem(k) !== null) throw Error('Здесь уже есть данные участников. Используйте новый профиль браузера.');
          localStorage.setItem(k,v); written.push(k);
        }
        setSession({ users:db.users }, admin, secret);
      } catch (e) { written.forEach(k => localStorage.removeItem(k)); throw e; }
    });
  }
  async function assignSchoolProfile(id, profileId) {
    return serialized(() => {
      const db = read(); teacher(db);
      if (!db.users.some(u => u.id === id && u.role === 'student')) throw Error('Выберите участника.');
      const key = prefix(id) + 'eduquest_platform';
      const target = JSON.parse(localStorage.getItem(key) || '{}');
      if (target.profiles?.length) throw Error('У участника уже есть школьный профиль.');
      const archive = JSON.parse(localStorage.getItem('eduquest_platform') || '{}');
      const profile = archive.profiles?.find(p => p.id === profileId);
      if (!profile) throw Error('Прежний профиль не найден.');
      localStorage.setItem(key, JSON.stringify({ ...target, v:2, cur:profile.id, profiles:[profile], settings:target.settings || archive.settings || {} }));
    });
  }
  function toBase64Url(str) {
    const bin = Array.from(bytes(str), b => String.fromCharCode(b)).join('');
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromBase64Url(b64) {
    const pad = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
    const bin = atob(pad);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(arr);
  }
  function createInvite(id) {
    teacher();
    const db = read();
    const u = db?.users.find(x => x.id === id && x.role === 'student');
    if (!u) throw Error('Выберите аккаунт ученика.');
    let grade = 1;
    try {
      const sd = JSON.parse(localStorage.getItem(prefix(id) + 'eduquest_platform') || '{}');
      if (sd.profiles?.[0]?.grade) grade = sd.profiles[0].grade;
    } catch { /* ignore */ }
    const payload = { v: 1, u: { id: u.id, role: 'student', name: u.name, salt: u.salt, hash: u.hash }, g: grade };
    if (u.fioLogin) payload.u.fioLogin = true;
    if (Array.isArray(u.courses) && u.courses.length) payload.u.courses = u.courses;
    const url = new URL(homeURL);
    url.searchParams.set('invite', toBase64Url(JSON.stringify(payload)));
    return url.href;
  }
  async function acceptInvite(token) {
    let data;
    try { data = JSON.parse(fromBase64Url(token)); } catch { throw Error('Ссылка приглашения повреждена.'); }
    const u = data?.u;
    if (!u || !/^(seat-\d+|user-[a-f0-9]{32})$/.test(u.id) || u.role !== 'student' ||
        typeof u.name !== 'string' || !u.name.trim() || u.name.length > 64 ||
        !/^[a-f0-9]{32}$/.test(u.salt) || !/^[a-f0-9]{64}$/.test(u.hash)) {
      throw Error('Ссылка приглашения недействительна.');
    }
    const clean = { id: u.id, role: 'student', name: u.name.trim(), salt: u.salt, hash: u.hash };
    if (u.fioLogin) clean.fioLogin = true;
    const courses = cleanCourses(u.courses);
    if (courses) clean.courses = courses;
    await serialized(() => {
      const db = read() || { users: [] };
      const idx = db.users.findIndex(x => x.id === clean.id || (x.role === 'student' && normalize(x.name) === normalize(clean.name)));
      if (idx >= 0) db.users[idx] = Object.assign({}, db.users[idx], clean, { disabled: false });
      else db.users.push(clean);
      localStorage.setItem(rosterKey, JSON.stringify(db));
      if ([1, 2, 3].includes(Number(data.g))) {
        const schoolKey = prefix(clean.id) + 'eduquest_platform';
        if (localStorage.getItem(schoolKey) === null) {
          localStorage.setItem(schoolKey, JSON.stringify(defaultSchoolProfile(clean.name, data.g)));
        }
      }
    });
    return { id: clean.id, name: clean.name, courses };
  }
  return { COURSES, OWNERS, canAccessCourse, courseFromPath, isTeacher, addAccount, createInvite, acceptInvite, assignSchoolProfile, exportClass, importClass, adminURL, homeURL, rosterKey, read, current, teacher, restore, setup, activateOwner, login, logout, update, prefix, dataKey };
})();
