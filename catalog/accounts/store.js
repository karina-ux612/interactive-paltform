// One classroom per browser. The password-derived session secret stays in the tab.
const Classroom = (() => {
  const rosterKey = 'interactive-paltform:classroom:v1';
  const sessionKey = rosterKey + ':session';
  const root = new URL('../../', document.currentScript.src);
  const adminURL = new URL('teacher.html', root).href;
  const homeURL = new URL('index.html', root).href;
  let active, proof, nonce;
  const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
  const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
  const normalize = s => s.normalize('NFKC').trim().toLocaleLowerCase('ru');
  const bytes = s => new TextEncoder().encode(s);
  function read() {
    const raw = localStorage.getItem(rosterKey);
    return raw === null ? null : JSON.parse(raw);
  }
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
  function setSession(db, user, secret) {
    const token = random(16);
    db.session = token;
    sessionStorage.setItem(sessionKey, JSON.stringify({ id: user.id, secret, token }));
    localStorage.setItem(rosterKey, JSON.stringify(db));
    active = user; nonce = token; proof = user.hash;
  }
  function current(db = read()) {
    if (!active || db?.session !== nonce) return null;
    return db.users.find(u => u.id === active.id && !u.disabled && u.hash === proof) || null;
  }
  function teacher(db = read()) {
    const user = current(db);
    if (!user || user.id !== 'teacher') throw Error('Войдите под именем учителя.');
    return user;
  }
  async function restore() {
    const raw = sessionStorage.getItem(sessionKey);
    if (!raw) return;
    const s = JSON.parse(raw), db = read();
    const u = db?.users.find(u => u.id === s.id && !u.disabled);
    if (u && s.token === db.session && await digest(s.secret) === u.hash) {
      active = u; nonce = s.token; proof = u.hash;
    }
  }
  function validName(name) {
    if (!name.trim() || name.trim().length > 32) throw Error('Введите имя длиной от 1 до 32 символов.');
  }
  function validPassword(password, min) {
    if (password.length < min || password.length > 128) throw Error('Длина пароля — от ' + min + ' до 128 символов.');
  }
  async function setup(name, password) {
    validName(name); validPassword(password, 10);
    const cards = Array.from({ length: 7 }, (_, i) => ({ id: 'seat-' + (i + 1), name: 'Ученик ' + (i + 1), password: random(5) }));
    if (cards.some(c => normalize(c.name) === normalize(name))) throw Error('Выберите отдельное имя для учителя.');
    const users = [];
    for (const card of cards) users.push({ id: card.id, name: card.name, ...await credentials(card.password) });
    const salt = random(16), secret = await derive(password, salt);
    const admin = { id: 'teacher', name: name.trim(), salt, hash: await digest(secret) };
    return serialized(() => {
      if (read()) throw Error('Класс уже создан. Обновите страницу для входа.');
      setSession({ users: [admin, ...users] }, admin, secret);
      return cards;
    });
  }
  async function login(name, password, teacherOnly) {
    const u = read()?.users.find(u => normalize(u.name) === normalize(name));
    const message = 'Проверьте имя и пароль или обратитесь к учителю.';
    if (!u || u.disabled || (teacherOnly && u.id !== 'teacher')) throw Error(message);
    const secret = await derive(password, u.salt);
    if (await digest(secret) !== u.hash) throw Error(message);
    return serialized(() => {
      const db = read(), next = db.users.find(v => v.id === u.id);
      if (next.disabled || next.hash !== u.hash || next.name !== u.name) throw Error(message);
      setSession(db, next, secret);
    });
  }
  async function logout() {
    await serialized(() => {
      const db = read();
      if (db && current(db)) { db.session = null; localStorage.setItem(rosterKey, JSON.stringify(db)); }
      sessionStorage.removeItem(sessionKey);
      active = null;
    });
    location.replace(homeURL);
  }
  async function update(id, name, password, disabled) {
    teacher(); validName(name);
    let next;
    if (password) { validPassword(password, id === 'teacher' ? 10 : 6); next = await credentials(password); }
    return serialized(() => {
      const db = read(); teacher(db);
      const u = db.users.find(u => u.id === id);
      if (!u || (id === 'teacher' && disabled)) throw Error('Недопустимая учётная запись.');
      if (db.users.some(v => v.id !== id && normalize(v.name) === normalize(name))) throw Error('Это имя уже занято.');
      Object.assign(u, { name: name.trim(), disabled }, next);
      localStorage.setItem(rosterKey, JSON.stringify(db));
    });
  }
  // Old unassigned progress remains in the teacher's archive.
  function prefix(id) { return id === 'teacher' ? '' : rosterKey + ':' + id + ':'; }
  function dataKey(key) {
    const u = current();
    if (!u) throw Error('Сеанс завершён. Войдите снова.');
    const target = new URLSearchParams(location.search).get('student');
    if (u.id === 'teacher' && target && read().users.some(v => v.id === target)) return prefix(target) + key;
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
  function studentDataKey(key) {
    const suffix = key.slice((rosterKey + ':').length);
    return key.startsWith(rosterKey + ':') && /^seat-[1-7]:(eduquest_platform(?:_backups)?|computer-skills:(?:progress|workshop):v1:(?:word|excel|powerpoint|ai|scratch-move|scratch-score))$/.test(suffix);
  }
  async function exportClass(password) {
    const admin = teacher();
    if (await digest(await derive(password, admin.salt)) !== admin.hash) throw Error('Проверьте пароль учителя.');
    const db = read(); teacher(db);
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (studentDataKey(key)) data[key] = localStorage.getItem(key);
    }
    const salt = random(16), iv = random(12);
    const cipher = await crypto.subtle.encrypt({ name:'AES-GCM', iv:unhex(iv) }, await encryptionKey(password,salt),
      bytes(JSON.stringify({ users: db.users, data })));
    return JSON.stringify({ format:'classroom-1', salt, iv, ciphertext:hex(cipher) });
  }
  async function importClass(file, password) {
    if (read()) throw Error('В этом браузере уже настроен класс.');
    if (file.size > 24 * 1024 * 1024) throw Error('Файл слишком большой.');
    let db;
    try {
      const f = JSON.parse(await file.text());
      if (f.format !== 'classroom-1' || !/^[a-f0-9]{32}$/.test(f.salt) || !/^[a-f0-9]{24}$/.test(f.iv) ||
          typeof f.ciphertext !== 'string' || !/^[a-f0-9]+$/.test(f.ciphertext) || f.ciphertext.length % 2) throw Error();
      const plain = await crypto.subtle.decrypt({ name:'AES-GCM', iv:unhex(f.iv) }, await encryptionKey(password,f.salt),unhex(f.ciphertext));
      db = JSON.parse(new TextDecoder().decode(plain));
      const ids = new Set(['teacher', ...Array.from({ length:7 }, (_,i) => 'seat-' + (i+1))]);
      if (db.users.length !== 8 || !db.users.every(u => ids.delete(u.id) && typeof u.name === 'string' &&
        /^[a-f0-9]{32}$/.test(u.salt) && /^[a-f0-9]{64}$/.test(u.hash))) throw Error();
      if (!db.data || !Object.entries(db.data).every(([k,v]) => studentDataKey(k) && typeof v === 'string')) throw Error();
    } catch { throw Error('Проверьте файл класса и пароль учителя на момент создания копии.'); }
    const admin = db.users.find(u => u.id === 'teacher'), secret = await derive(password, admin.salt);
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
      if (id === 'teacher' || !db.users.some(u => u.id === id)) throw Error('Выберите участника.');
      const key = prefix(id) + 'eduquest_platform';
      const target = JSON.parse(localStorage.getItem(key) || '{}');
      if (target.profiles?.length) throw Error('У участника уже есть школьный профиль.');
      const archive = JSON.parse(localStorage.getItem('eduquest_platform') || '{}');
      const profile = archive.profiles?.find(p => p.id === profileId);
      if (!profile) throw Error('Прежний профиль не найден.');
      localStorage.setItem(key, JSON.stringify({ ...target, v:2, cur:profile.id, profiles:[profile], settings:target.settings || archive.settings || {} }));
    });
  }
  return { assignSchoolProfile, exportClass, importClass, adminURL, homeURL, rosterKey, read, current, teacher, restore, setup, login, logout, update, prefix, dataKey };
})();
