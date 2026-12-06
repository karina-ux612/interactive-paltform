/* Локальные профили, резервные копии и согласованная запись между вкладками. */
(function () {
  'use strict';
  var P = window.PROGRAM, Q = window.Q = window.Q || {};
  var plainKey = 'eduquest_' + P.id;
  var key = typeof Classroom === 'undefined' ? plainKey : Classroom.dataKey(plainKey), backupKey = key + '_backups', activeKey = key + '_active';
  var storageOk = true, lastAuto = 0;
  var settingsDefaults = Object.assign({ autoSpeak: P.autoSpeak !== false, sound: true, rate: 0.92, pitch: 0.98, voice: '', voicePreset: 'calm', unlockAll: false }, P.settings);
  var profileDefaults = Object.assign({ grade: 1, level: 2, avatar: 'kot', look: { skin: 'sk2', hair: 'h1', hairc: 'hc1', outfit: 'o1', acc: '', bg: 'b1' } }, P.profileDefaults);
  var records = ['awarded', 'owned', 'look', 'lessons', 'medals', 'collection', 'diag'];
  var numbers = ['stars', 'spent', 'level', 'created', 'streak', 'bestStreak', 'persist'];

  function copy(value) { return JSON.parse(JSON.stringify(value)); }
  function same(a, b) { return a === b || JSON.stringify(a) === JSON.stringify(b); }
  function record(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  function numericFields(object, fields) {
    return fields.every(function (name) { return object[name] == null || Number.isFinite(object[name]); });
  }
  function progressError(message, name) {
    var error = new Error(message);
    error.name = name || 'ProgressError';
    return error;
  }
  function profileMap(data) { return new Map(data.profiles.map(function (p) { return [p.id, p]; })); }
  function defaults() { return { v: 2, profiles: [], cur: null, settings: copy(settingsDefaults) }; }
  function fixProfile(p) {
    Object.keys(profileDefaults).forEach(function (name) { if (p[name] == null) p[name] = copy(profileDefaults[name]); });
    records.forEach(function (name) { if (!record(p[name])) p[name] = {}; });
    numbers.forEach(function (name) { if (!Number.isFinite(p[name])) p[name] = 0; });
    if (!Array.isArray(p.log)) p.log = [];
    return p;
  }
  function validProfile(p) {
    if (!record(p) || typeof p.id !== 'string' || !p.id || typeof p.name !== 'string') return false;
    if (p.grade != null && (!Number.isInteger(p.grade) || (P.profileGrades && !P.profileGrades.includes(p.grade)))) return false;
    if (!numericFields(p, numbers)) return false;
    if (p.log != null && !Array.isArray(p.log)) return false;
    if (records.some(function (name) { return p[name] != null && !record(p[name]); })) return false;
    if (p.look && Object.values(p.look).some(function (value) { return typeof value !== 'string'; })) return false;
    function validResult(r) {
      return record(r) && numericFields(r, ['n', 'ft', 'e', 'h', 't', 'ex', 'analog', 'masteryRounds', 'when', 'wpm', 'readSec', 'words'])
        && (r.wrongs == null || Array.isArray(r.wrongs));
    }
    function validLesson(l) {
      return record(l) && numericFields(l, ['pos', 'started', 'finished', 'time', 'stars', 'hints', 'runs', 'firstRate'])
        && (l.pos == null || (Number.isInteger(l.pos) && l.pos >= 0))
        && (l.res == null || (record(l.res) && Object.values(l.res).every(validResult)))
        && (l.clues == null || Array.isArray(l.clues));
    }
    function validDiagnostic(d) {
      return record(d) && Number.isFinite(d.n) && Number.isFinite(d.ok) && (d.items == null || Array.isArray(d.items));
    }
    return Object.values(p.lessons || {}).every(validLesson) && Object.values(p.diag || {}).every(validDiagnostic);
  }
  function decode(data) {
    if (!record(data) || !Array.isArray(data.profiles) || (data.v != null && ![1, 2].includes(data.v))) return null;
    if (!data.profiles.every(validProfile) || new Set(data.profiles.map(function (p) { return p.id; })).size !== data.profiles.length) return null;
    if (data.cur != null && typeof data.cur !== 'string') return null;
    if (data.settings != null && !record(data.settings)) return null;
    var settings = {};
    for (var name of Object.keys(settingsDefaults)) {
      if (!data.settings || !Object.hasOwn(data.settings, name)) continue;
      var value = data.settings[name];
      if (typeof value !== typeof settingsDefaults[name] || ((name === 'rate' || name === 'pitch') && (!Number.isFinite(value) || value <= 0))) return null;
      settings[name] = value;
    }
    return { v: 2, profiles: copy(data.profiles).map(fixProfile), cur: data.cur || null, settings: settings, migrated: data.migrated };
  }
  function readStored() {
    if (typeof Classroom !== 'undefined' && Classroom.dataKey(plainKey) !== key) throw Error('Сеанс изменился.');
    var raw = localStorage.getItem(key);
    if (!raw) return defaults();
    var data;
    try { data = decode(JSON.parse(raw)); } catch (e) { /* Validate the parsed snapshot below. */ }
    if (!data) throw progressError('Данные браузера повреждены. Выберите резервную копию в разделе учителя.', 'ProgressDataError');
    data.settings = Object.assign(copy(settingsDefaults), data.settings);
    return data;
  }
  function migrate(data) {
    if (key !== plainKey || data.migrated || !P.migrateKeys) return;
    P.migrateKeys.forEach(function (entry) {
      try {
        var old = decode(JSON.parse(localStorage.getItem(entry.key)));
        if (!old) return;
        old.profiles.forEach(function (p) {
          if (data.profiles.some(function (existing) { return existing.id === p.id; })) return;
          p.grade = entry.grade || p.grade;
          p.legacyFrom = entry.key;
          data.profiles.push(p);
        });
        if (!data.cur && old.cur) data.cur = old.cur;
        if (old.settings.voice) data.settings.voice = old.settings.voice;
        if (old.settings.rate) data.settings.rate = old.settings.rate;
      } catch (e) { /* Повреждённая копия старой программы не мешает старту. */ }
    });
    data.migrated = Date.now();
  }
  var base;
  try { base = readStored(); }
  catch (e) { base = defaults(); storageOk = false; }
  var db = copy(base);
  migrate(db);
  try {
    var active = sessionStorage.getItem(activeKey);
    if (active !== null) base.cur = db.cur = active || null;
  } catch (e) { /* Профиль всё равно можно выбрать на время открытой страницы. */ }
  setCurrent(profileMap(db).has(db.cur) ? db.cur : null);

  function setCurrent(id) {
    db.cur = id || null;
    try { sessionStorage.setItem(activeKey, db.cur || ''); } catch (e) { /* Выбор хранится в памяти вкладки. */ }
  }
  function transaction(action) {
    if (navigator.locks) return navigator.locks.request(key, action);
    // В браузере без Web Locks эксклюзивная транзакция IndexedDB выполняет ту же роль.
    return new Promise(function (resolve, reject) {
      var request = indexedDB.open(key + '_coordination', 1);
      request.onupgradeneeded = function () { request.result.createObjectStore('lock'); };
      request.onerror = function () { reject(request.error); };
      request.onsuccess = function () {
        var connection = request.result;
        var tx = connection.transaction('lock', 'readwrite'), result, error;
        tx.objectStore('lock').get(key).onsuccess = function () {
          try { result = action(); } catch (e) { error = e; tx.abort(); }
        };
        tx.oncomplete = function () { connection.close(); resolve(result); };
        tx.onabort = function () { connection.close(); reject(error || tx.error); };
      };
    });
  }
  function mergeEntries(before, local, latest) {
    var result = new Map(latest);
    for (var id of new Set([...before.keys(), ...local.keys()])) {
      var previous = before.get(id), changed = local.get(id), current = latest.get(id);
      if (same(previous, changed)) continue;
      if (!same(previous, current) && !same(current, changed)) {
        throw progressError('Данные этого ученика или настройки изменились в другой вкладке. Скачайте данные этой вкладки и обновите страницу.');
      }
      if (local.has(id)) result.set(id, changed);
      else result.delete(id);
    }
    return result;
  }
  function prepareWrite(latest) {
    var profiles = [...mergeEntries(profileMap(base), profileMap(db), profileMap(latest)).values()];
    var settings = Object.fromEntries(mergeEntries(new Map(Object.entries(base.settings)), new Map(Object.entries(db.settings)), new Map(Object.entries(latest.settings))));
    var cur = db.cur !== base.cur ? db.cur : latest.cur;
    if (!profiles.some(function (p) { return p.id === cur; })) cur = null;
    return { v: 2, profiles: profiles, cur: cur, settings: settings, migrated: latest.migrated || db.migrated };
  }
  function synchronize(latest) {
    var before = profileMap(base), local = profileMap(db), remote = profileMap(latest);
    var running = typeof Q._R === 'function' && Q._R();
    for (var id of new Set([...before.keys(), ...remote.keys()])) {
      if (!same(before.get(id), local.get(id)) || (running && running.p.id === id)) continue;
      if (remote.has(id)) {
        if (!same(local.get(id), remote.get(id))) local.set(id, remote.get(id));
        before.set(id, copy(remote.get(id)));
      } else {
        local.delete(id);
        before.delete(id);
      }
    }
    db.profiles = [...local.values()];
    base.profiles = [...before.values()];
    Object.keys(db.settings).forEach(function (name) {
      if (!same(db.settings[name], base.settings[name])) return;
      db.settings[name] = copy(latest.settings[name]);
      base.settings[name] = copy(latest.settings[name]);
    });
    if (!local.has(db.cur)) { setCurrent(null); base.cur = null; }
  }
  function failed(error) {
    if (storageOk && Q.storageError) Q.storageError(error);
    storageOk = false;
    return false;
  }
  function succeeded() {
    if (!storageOk && Q.storageRecovered) Q.storageRecovered();
    storageOk = true;
  }
  function backups() {
    try {
      var entries = JSON.parse(localStorage.getItem(backupKey) || '[]');
      return Array.isArray(entries) ? entries.filter(function (entry) { return entry && typeof entry.data === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function writeBackup(data, reason) {
    var entries = [{ t: Date.now(), why: reason, data: JSON.stringify(data) }].concat(backups()).slice(0, 10);
    while (entries.length) {
      try { localStorage.setItem(backupKey, JSON.stringify(entries)); return true; }
      catch (e) {
        if (e.name !== 'QuotaExceededError') return false;
        entries.pop();
      }
    }
    return false;
  }
  function withSelection(data) {
    return Object.assign({}, data, { cur: data.profiles.some(function (p) { return p.id === db.cur; }) ? db.cur : data.cur });
  }
  function save() {
    return transaction(function () {
      var latest = readStored(), next = prepareWrite(latest);
      if (!same(next, latest)) localStorage.setItem(key, JSON.stringify(next));
      base = copy(db);
      synchronize(next);
      if (Date.now() - lastAuto > 10 * 60 * 1000 && writeBackup(withSelection(next), 'авто')) lastAuto = Date.now();
      succeeded();
      return true;
    }).catch(failed);
  }
  function replaceData(transform, reason, allowRecovery) {
    return transaction(function () {
      var latest, damaged;
      try { latest = readStored(); }
      catch (error) {
        if (!allowRecovery || error.name !== 'ProgressDataError') throw error;
        damaged = localStorage.getItem(key);
        localStorage.setItem(key + '_corrupt', damaged);
        latest = defaults();
      }
      var next = transform(damaged ? latest : prepareWrite(latest));
      if (!damaged && !writeBackup(withSelection(latest), reason)) throw progressError('Не удалось создать резервную копию перед изменением данных.');
      localStorage.setItem(key, JSON.stringify(next));
      Object.assign(db, next);
      setCurrent(next.cur);
      base = copy(db);
      succeeded();
      return true;
    }).catch(failed);
  }
  Q.DB = function () { return db; };
  Q.exportData = function () { return JSON.stringify(Object.assign({ course: P.id }, db)); };
  Q.prof = function () { return db.profiles.find(function (p) { return p.id === db.cur; }) || null; };
  Q.save = save;
  Q.storageOk = function () { return storageOk; };
  Q.refreshData = function () {
    return transaction(function () { synchronize(readStored()); return true; }).catch(failed);
  };
  Q.selectProfile = function (id) {
    if (id && !db.profiles.some(function (p) { return p.id === id; })) return Promise.resolve(false);
    setCurrent(id);
    return save();
  };
  Q.newProfile = function (name, grade, look) {
    var id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint32Array(4))].join('-');
    var p = fixProfile({ id: 'p' + id, name: name, created: Date.now(), grade: grade, look: look });
    db.profiles.push(p);
    setCurrent(p.id);
    save();
    return p;
  };
  Q.lstate = function (p, lessonId) {
    var state = p.lessons[lessonId] = p.lessons[lessonId] || { status: 'new', pos: 0, started: 0, finished: 0, stars: 0, hints: 0, runs: 0 };
    if (!state.res) state.res = {};
    if (!state.clues) state.clues = [];
    if (state.time == null) state.time = 0;
    return state;
  };
  Q.backups = backups;
  Q.backup = function (reason) {
    return transaction(function () { return writeBackup(withSelection(readStored()), reason); }).catch(failed);
  };
  Q.restoreBackup = function (backup) {
    var snapshot;
    try { snapshot = decode(JSON.parse(backup.data)); } catch (e) { return Promise.resolve(false); }
    if (!snapshot) return Promise.resolve(false);
    snapshot.settings = Object.assign(copy(settingsDefaults), snapshot.settings);
    if (!profileMap(snapshot).has(snapshot.cur)) snapshot.cur = null;
    return replaceData(function () { return snapshot; }, 'перед восстановлением', true);
  };
  Q.importData = function (data) {
    if (record(data) && data.course != null && data.course !== P.id) return Promise.resolve(false);
    var imported = decode(data);
    if (!imported) return Promise.resolve(false);
    return replaceData(function (current) {
      var profiles = profileMap(current);
      imported.profiles.forEach(function (p) { profiles.set(p.id, p); });
      current.profiles = [...profiles.values()];
      current.cur = profiles.has(imported.cur) ? imported.cur : (db.cur && profiles.has(db.cur) ? db.cur : current.profiles[0]?.id || null);
      Object.assign(current.settings, imported.settings);
      return current;
    }, 'перед загрузкой файла');
  };
})();
