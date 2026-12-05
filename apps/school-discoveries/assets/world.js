/* Единая платформа 1–3 классов: общие настройки, миры классов, реестр уроков. Загружается до движка. */
(function () {
  var P = window.PROGRAM = {
    id: 'platform',
    fileTag: 'Школа_открытий',
    title: 'Школа открытий',
    profileGrades: [1, 2, 3],
    migrateKeys: [{ key: 'eduquest_bukvoostrov1', grade: 1 }, { key: 'eduquest_mayak2', grade: 2 }],
    autoSpeak: true, instrFont: 30,
    praise: ['Молодец!', 'Отлично!', 'Здорово!', 'Верно!', 'Умница!', 'Так держать!', 'Супер!', 'Ура, получилось!', 'Прекрасно!', 'Точно!'],
    praiseShort: ['Да!', 'Верно!', 'Так!', 'Есть!'],
    oops: ['Попробуй ещё раз!', 'Почти получилось!', 'Давай подумаем.', 'Посмотри внимательнее.', 'Не спеши, ты справишься!'],
    reportNote: 'Результаты платформы — ориентир для учителя. Работу в тетради программа не видит: её проверяет учитель.',
    skills: {}, skillsKid: {}, passages: {}, lessons: [], quest: [],
    mapNodes: []
  };

  var SUBJ = window.SUBJ = {
    ru: { t: 'Русский язык и чтение', short: 'Русский язык', icon: 'abc', color: '#FF6B8B', gem: '#FF6B8B', reward: 'Рубиновый кристалл', pics: ['kniga', 'karandash', 'tetrad', 'ruchka'] },
    ma: { t: 'Математика', short: 'Математика', icon: 'math', color: '#5B6CFF', gem: '#4C7BFF', reward: 'Сапфировый кристалл', pics: ['kubik', 'lineyka', 'chasy', 'vesy'] },
    ok: { t: 'Окружающий мир', short: 'Окружающий мир', icon: 'globe', color: '#22B07D', gem: '#3FD0B4', reward: 'Изумрудный кристалл', pics: ['globus', 'derevo', 'lupa', 'kompas'] }
  };
  window.SUBJ_ORDER = ['ru', 'ma', 'ok'];

  var WORLDS = window.WORLDS = {
    1: { name: 'Буквоостров', guide: 'fox', guideName: 'Лисёнок Тим', helper: 'turtle', helperName: 'Черепашка Ника', mapKind: 'island', homeScene: 'meadow',
      scenes: { ru: 'meadow', ma: 'forest', ok: 'town' }, defaultHint: 'Это я, Черепашка Ника! Посмотри внимательно — я подсветила подсказку.',
      greeting: 'Привет! Я Лисёнок Тим. Выбери предмет — и в путь!' },
    2: { name: 'Звёздный маяк', guide: 'raccoon', guideName: 'Енотка Кира', helper: 'owl', helperName: 'Профессор Ух', mapKind: 'parchment', homeScene: 'lighthouse',
      scenes: { ru: 'bureau', ma: 'lab', ok: 'lighthouse' }, defaultHint: 'Профессор Ух подсказывает: посмотри на подсветку и подумай ещё раз.',
      greeting: 'Привет! Я Енотка Кира. Сегодня у нас новые расследования!' },
    3: { name: 'Академия открытий', guide: 'robot', guideName: 'Робот Бит', helper: 'beaver', helperName: 'Мастер Боря', mapKind: 'parchment', homeScene: 'academy',
      scenes: { ru: 'academy', ma: 'workshop', ok: 'factory' }, defaultHint: 'Мастер Боря подсказывает: разбери задание по шагам.',
      greeting: 'Привет! Я Робот Бит. Добро пожаловать в Академию открытий!' }
  };

  /* ---------- реестр уроков ---------- */
  var REG = window.LESSONS = {};
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var LB = window.LB = {};
  LB.id = function (g, s, n) { return 'g' + g + s + pad(n); };
  LB.reg = function (g, s, n, def) { def.id = LB.id(g, s, n); REG[def.id] = def; return def; };

  // извилистая дорожка из 20 точек на карте 1000×780
  function path20() {
    var pts = [], rows = [120, 300, 480, 650], xs = [110, 300, 500, 700, 890];
    rows.forEach(function (y, r) { var row = xs.slice(); if (r % 2) row.reverse(); row.forEach(function (x, i) { pts.push([x, y + (i % 2 ? 22 : -18)]); }); });
    return pts;
  }
  LB.path20 = path20();

  function lessonPic(s, L, n) {
    if (L.flags && L.flags.indexOf('final') >= 0) return 'sunduk';
    if (L.flags && L.flags.indexOf('control') >= 0) return 'klyuch';
    if (L.flags && L.flags.indexOf('ny') >= 0) return ['snegovik', 'podarok', 'zvezda', 'shapka'][n % 4];
    return SUBJ[s].pics[n % SUBJ[s].pics.length];
  }

  // собрать 20 уроков предмета: готовые уроки + карточки «урок готовится» из учебной карты
  LB.lessonsFor = function (g, s) {
    var C = window.CURRICULUM, list = C.grades['g' + g][s], W = WORLDS[g], S = SUBJ[s];
    return list.map(function (c) {
      var id = LB.id(g, s, c.n), def = REG[id];
      var base = {
        id: id, num: c.n, grade: g, subj: s, title: c.topic, short: c.topic.split(/[.:]/)[0].slice(0, 30), topics: [c.topic],
        icon: lessonPic(s, c, c.n), scene: W.scenes[s], cur: c, date: C.dateOf(s, c.n),
        reward: { t: S.reward + ' № ' + c.n, c: S.gem }, medal: { t: c.topic.split(/[.:]/)[0].slice(0, 26), c: S.color, i: S.icon === 'abc' ? 'book' : S.icon === 'math' ? 'puzzle' : 'eye' },
        endTitle: 'Урок ' + c.n + ' пройден!', endSay: 'Ура! Урок пройден!', ready: !!def, steps: []
      };
      if (def) {
        Object.assign(base, def);
        base.steps = def.steps.map(function (st) { if (!st.skill && !Q_INFO[st.type] && !st.diag) st.skill = id; return st; });
      }
      return base;
    });
  };
  var Q_INFO = { talk: 1, rules: 1, explore: 1, demo: 1, symachine: 1, brk: 1, text: 1, example: 1, extragate: 1, readaloud: 1, notebook: 1, readtime: 1 };

  // переключить «мир» движка на класс и предмет
  LB.setWorld = function (g, s) {
    var W = WORLDS[g], S = SUBJ[s];
    var lessons = LB.lessonsFor(g, s);
    var skills = {}, kid = {};
    lessons.forEach(function (L) { skills[L.id] = L.num + '. ' + L.title; kid[L.id] = L.title.split(/[.:]/)[0].toLowerCase(); });
    Object.assign(P, {
      legacy: false, diploma: false, noAdapt: false, grade: g, subj: s,
      title: S.t + ' · ' + g + ' класс', worldName: W.name,
      guide: W.guide, helper: W.helper, mapKind: W.mapKind, homeScene: W.scenes[s], defaultHint: W.defaultHint, greeting: W.greeting,
      lessons: lessons, mapNodes: LB.path20, skills: skills, skillsKid: kid, passages: {}, basePassages: {}, quest: [],
      collectionTitle: 'Кристаллы предмета'
    });
    window.CURW = { g: g, s: s };
    try { document.documentElement.style.setProperty('--prompt-size', g === 1 ? '40px' : '34px'); document.documentElement.style.setProperty('--opt-text', g === 1 ? '34px' : '28px'); document.documentElement.style.setProperty('--nb-font', g === 1 ? '40px' : '32px'); } catch (e) { }
  };
  // старые приключения (бонус)
  LB.setLegacy = function (key) {
    var src = window.LEGACY[key]; if (!src) return;
    var copy = {};
    ['title', 'titleHtml', 'subtitle', 'greeting', 'guide', 'helper', 'instrFont', 'homeScene', 'mapKind', 'mapNodes', 'collectionTitle', 'defaultHint', 'praise', 'praiseShort', 'oops', 'reportNote', 'skills', 'skillsKid', 'quest', 'passages', 'lessons'].forEach(function (k) { if (src[k] !== undefined) copy[k] = src[k]; });
    Object.assign(P, copy, { legacy: key, diploma: true, noAdapt: false, basePassages: src.passages || {}, grade: null, subj: null });
    window.CURW = { legacy: key };
    try { document.documentElement.style.setProperty('--prompt-size', key === 'g1' ? '40px' : '33px'); } catch (e) { }
  };
  window.LEGACY = window.LEGACY || {};

  // люди для заданий (семья и т.п.) — рисуем тем же персонажем, что и в кабинете
  window.PEOPLE = {
    mama: { skin: 'sk2', hair: 'h4', hairc: 'hc1', outfit: 'o4', bg: 'b1' },
    papa: { skin: 'sk2', hair: 'h1', hairc: 'hc2', outfit: 'o2', bg: 'b1' },
    babushka: { skin: 'sk2', hair: 'h7', hairc: 'hc8', outfit: 'o3', acc: 'a1', bg: 'b1' },
    dedushka: { skin: 'sk2', hair: 'h6', hairc: 'hc8', outfit: 'o9', acc: 'a1', bg: 'b1' },
    brat: { skin: 'sk2', hair: 'h1', hairc: 'hc3', outfit: 'o1', bg: 'b1' },
    sestra: { skin: 'sk2', hair: 'h3', hairc: 'hc3', outfit: 'o4', bg: 'b1' }
  };
})();
