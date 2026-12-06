/* Экраны единой платформы: главная, карта предмета, план на сегодня, кабинет, профили, достижения, раздел учителя. */
(function () {
  'use strict';
  var P = window.PROGRAM, ART = window.ART, Q = window.Q, u = Q.u, LB = window.LB, C = window.CURRICULUM;
  var el = u.el, $ = u.$, $$ = u.$$, esc = u.esc;
  var SUBJ = window.SUBJ, ORDER = window.SUBJ_ORDER, WORLDS = window.WORLDS, K = ART.KID;
  function stage() { return Q.stage(); }
  function z(n) { return (n < 10 ? '0' : '') + n; }
  function dm(d) { return d ? z(d.getDate()) + '.' + z(d.getMonth() + 1) : '—'; }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function dLong(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function balance(p) { return (p.stars || 0) - (p.spent || 0); }
  Q.balance = balance;

  /* ---------- состояние уроков ---------- */
  function isDone(st) { return !!(st && (st.status === 'done' || st.everDone)); }
  function passed(st) { return !!(st && (isDone(st) || st.mandatoryDone)); }
  function lessonOpen(p, lessons, i) {
    if (Q.DB().settings.unlockAll || i === 0) return lessons[i].ready !== false;
    if (lessons[i].ready === false) return false;
    var prev = p && p.lessons[lessons[i - 1].id], me = p && p.lessons[lessons[i].id];
    return !!(passed(prev) || (me && me.status !== 'new'));
  }
  Q.lessonOpen = lessonOpen;
  function subjInfo(p, g, s) {
    var ls = LB.lessonsFor(g, s), done = 0, next = null, inprog = null;
    ls.forEach(function (L, i) {
      var st = p && p.lessons[L.id];
      if (passed(st)) done++;
      else if (next == null) next = i;
      if (st && st.status === 'progress' && inprog == null) inprog = i;
    });
    return { lessons: ls, done: done, next: next, inprog: inprog };
  }
  function startById(g, s, idx) {
    LB.setWorld(g, s);
    var p = Q.prof(); var L = P.lessons[idx]; var st = p.lessons[L.id];
    Q.startLesson(idx, st && st.status === 'progress' ? 'resume' : 'restart');
  }
  // план на сегодня и пропущенные уроки
  function planFor(p) {
    var g = p.grade, sch = C.schedule(), today = new Date(), todays = [], behind = [], pending = 0;
    var lessons = Object.fromEntries(ORDER.map(function (s) { return [s, LB.lessonsFor(g, s)]; }));
    sch.forEach(function (day) {
      day.items.forEach(function (it) {
        var lesson = lessons[it.s][it.n - 1], ok = passed(p.lessons[lesson.id]);
        if (lesson.ready === false) {
          if (day.date <= today) pending++;
          return;
        }
        var rec = { s: it.s, n: it.n, lesson: lesson, lessons: lessons[it.s], date: day.date, done: ok };
        if (sameDay(day.date, today)) todays.push(rec);
        else if (day.date < today && !ok) behind.push(rec);
      });
    });
    return { todays: todays, behind: behind, pending: pending };
  }

  /* ---------- маршрутизация ---------- */
  Q.showHome = function () { if (window.CURW) showMap(); else showMain(); };
  function goMain() { window.CURW = null; showMain(); }
  Q.goMain = goMain;

  function playerChip(parent) {
    var p = Q.prof();
    var pl = el('<div class="player"></div>');
    if (p) {
      var chip = el('<button class="chip" title="Сменить ученика"><span class="ava kidava">' + ART.kid(p.look) + '</span>' + esc(p.name) + ' · ' + p.grade + ' кл.</button>');
      if (!Classroom.isTeacher(Classroom.current())) { chip.title = 'Ваш профиль'; chip.disabled = true; }
      chip.onclick = function () { Q.SFX.play('tick'); showProfiles(); };
      pl.appendChild(chip);
    } else {
      var c2 = el('<button class="chip"><span class="ava" style="padding:10px;color:#5B6CFF">' + ART.icon('user') + '</span>Кто учится?</button>');
      c2.onclick = function () { showProfiles(); }; pl.appendChild(c2);
    }
    var fs = el('<button class="ibtn" title="Во весь экран">' + ART.icon('full') + '</button>');
    fs.onclick = function () { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) { } };
    pl.appendChild(fs);
    parent.appendChild(pl);
  }
  function teacherLink(parent) {
    if (!Classroom.isTeacher(Classroom.current())) return;
    var tl = el('<button class="teacher-link">' + ART.icon('teacher') + 'Раздел учителя</button>');
    tl.onclick = function () { showTeacher(); };
    parent.appendChild(tl);
  }
  function saveBtn() {
    var b = el('<button class="btn white small-btn">' + ART.icon('save') + 'Сохранить прогресс</button>');
    b.onclick = async function () {
      Q.SFX.play('tick');
      var ok = await Q.save() && await Q.backup('кнопка «Сохранить»');
      Q.toast(ok ? 'Прогресс сохранён' : 'Не удалось создать копию в браузере', 2600);
    };
    return b;
  }

  function downloadData() {
    Q.download('Школа_открытий_данные_' + new Date().toISOString().slice(0, 10) + '.json', Q.exportData(), 'application/json');
  }
  Q.storageError = function (error) {
    if ($('.storage-alert')) return;
    var notice = el('<div class="storage-alert" role="alert"><span></span><button class="tb">Скачать данные вкладки</button></div>');
    $('span', notice).textContent = ['ProgressError', 'ProgressDataError'].includes(error.name) ? error.message : 'Браузер не смог сохранить прогресс. Скачайте данные этой вкладки.';
    $('button', notice).onclick = downloadData;
    document.body.appendChild(notice);
  };
  Q.storageRecovered = function () { var notice = $('.storage-alert'); if (notice) notice.remove(); };

  /* ================= ГЛАВНАЯ ================= */
  function showMain() {
    Q.clearStage();
    var p = Q.prof();
    var g = p ? p.grade : 1, W = WORLDS[g];
    P.guide = W.guide; P.helper = W.helper;
    var s = el('<div class="screen home phome fade-in"></div>');
    s.appendChild(el('<div class="scene-bg">' + ART.scene(W.homeScene) + '</div>'));
    var left = el('<div class="left"></div>');
    var catalog = el('<a class="catalog-link" href="">← Все курсы</a>');
    catalog.href = document.body.dataset.catalog;
    left.appendChild(catalog);
    left.appendChild(el('<div class="logo"><h1>Школа <span>открытий</span></h1><p>' + g + ' класс · ' + esc(W.name) + '</p></div>'));
    var hero = el('<div class="hero guide-char">' + ART.char(W.guide, 'happy') + '</div>');
    hero.onclick = function () { Q.SFX.play('pop'); hero.classList.remove('jump'); void hero.offsetWidth; hero.classList.add('jump'); Q.Voice.say(W.greeting); };
    left.appendChild(hero);
    if (p) {
      var strip = el('<div class="achv-strip"><div class="it" style="color:#FFC531">' + ART.icon('star') + '<span style="color:#2B2140">' + balance(p) + '</span></div><div class="it" style="color:#FF6B8B">' + ART.icon('medal') + '<span style="color:#2B2140">' + Object.keys(p.medals || {}).length + '</span></div></div>');
      strip.onclick = function () { Q.SFX.play('tick'); showAchievements(); };
      left.appendChild(strip);
      var acts = el('<div class="hacts"></div>');
      var bc = el('<button class="btn big blue">' + ART.icon('shirt') + 'Мой кабинет</button>'); bc.onclick = function () { Q.SFX.play('tick'); showCabinet(); };
      acts.appendChild(bc);
      var ba = el('<button class="btn white small-btn">' + ART.icon('map') + 'Приключения</button>'); ba.onclick = function () { Q.SFX.play('tick'); showAdventures(); };
      acts.appendChild(ba); acts.appendChild(saveBtn());
      left.appendChild(acts);
    }
    s.appendChild(left);
    playerChip(s);
    var right = el('<div class="pright"></div>');
    if (!p) {
      right.appendChild(el('<div class="welcome"><h2>Добро пожаловать!</h2><p>Нажми «Начать», выбери свой класс и персонажа.</p></div>'));
      var b0 = el('<button class="btn big">' + ART.icon('play') + 'НАЧАТЬ</button>'); b0.onclick = function () { showProfiles(); };
      $('.welcome', right).appendChild(b0);
    } else {
      // три предмета
      var cards = el('<div class="subjcards"></div>');
      ORDER.forEach(function (sk) {
        var S = SUBJ[sk], inf = subjInfo(p, g, sk);
        var nx = inf.next != null ? inf.lessons[inf.next] : null;
        var c = el('<button class="subjcard" style="--sc:' + S.color + '"><div class="sic">' + ART.icon(S.icon) + '</div><div class="st">' + esc(S.t) + '</div>' +
          '<div class="sbar"><i style="width:' + (inf.done / 20 * 100) + '%"></i></div><div class="sp">' + inf.done + ' из 20 уроков</div>' +
          '<div class="snext">' + (nx ? (nx.ready === false ? 'Урок ' + nx.num + ' готовится' : 'Дальше: урок ' + nx.num) : 'Все уроки пройдены!') + '</div></button>');
        c.onclick = function () { Q.SFX.play('tick'); LB.setWorld(g, sk); showMap(); Q.Voice.say(S.t); };
        cards.appendChild(c);
      });
      right.appendChild(cards);
      // план на сегодня
      var plan = planFor(p), today = new Date();
      var tp = el('<div class="todaybox"><div class="th">' + ART.icon('calendar') + 'Сегодня, ' + dLong(today) + ': по плану</div><div class="tl"></div></div>');
      var tl = $('.tl', tp);
      var items = plan.todays.slice();
      if (!items.length) tl.appendChild(el('<div class="tnone">' + (today < new Date(2026, 10, 20) ? 'Занятия по плану начинаются 20 ноября.' : today > new Date(2026, 11, 31) ? 'План на ноябрь–декабрь завершён.' : 'На сегодня нет доступных уроков по плану.') + '</div>'));
      items.forEach(function (it) { tl.appendChild(planItem(p, it, false)); });
      if (plan.behind.length) {
        tp.appendChild(el('<div class="th small">Ещё не пройдено с прошлых дней: ' + plan.behind.length + '</div>'));
        var tl2 = el('<div class="tl"></div>');
        plan.behind.slice(0, 3).forEach(function (it) { tl2.appendChild(planItem(p, it, true)); });
        tp.appendChild(tl2);
      }
      if (plan.pending) tp.appendChild(el('<div class="th small">Уроки по плану ещё готовятся (' + plan.pending + ')</div>'));
      right.appendChild(tp);
    }
    s.appendChild(right);
    teacherLink(s);
    stage().appendChild(s);
    if (!Q.storageOk()) Q.toast('Внимание: браузер не сохраняет прогресс. Сообщите учителю.', 5000);
    if (p && !Q._greeted) { Q._greeted = true; Q.Voice.say(p.name + ', привет! Выбери предмет или урок из плана на сегодня.'); }
  }
  function planItem(p, it, old) {
    var S = SUBJ[it.s], L = it.lesson;
    var open = lessonOpen(p, it.lessons, it.n - 1);
    var st = it.done ? 'done' : (open ? 'open' : 'lock');
    var b = el('<button class="pitem ' + st + '" style="--sc:' + S.color + '"><span class="pi">' + ART.icon(it.done ? 'check' : st === 'lock' ? 'lock' : S.icon) + '</span><span class="pt"><b>' + esc(S.short) + ', урок ' + it.n + '</b>' + esc(L.title) + (old ? ' <i>(по плану ' + dm(it.date) + ')</i>' : '') + '</span></button>');
    b.onclick = function () {
      Q.SFX.play('tick');
      if (st === 'lock') { var need = it.lessons.find(function (lesson) { return !passed(p.lessons[lesson.id]); })?.num || 1; Q.toast('Сначала пройди урок ' + need + ' по предмету «' + S.short + '»', 3200); Q.Voice.say('Сначала пройди урок ' + need + '. Уроки идут строго по порядку.'); return; }
      startById(p.grade, it.s, it.n - 1);
    };
    return b;
  }

  /* ================= КАРТА ПРЕДМЕТА (и старых приключений) ================= */
  function showMap() {
    Q.clearStage();
    var p = Q.prof();
    if (!p) { showProfiles(); return; }
    var W = window.CURW || {};
    var s = el('<div class="screen home fade-in"></div>');
    s.appendChild(el('<div class="scene-bg">' + ART.scene(P.homeScene) + '</div>'));
    var left = el('<div class="left"></div>');
    var head = W.legacy ? '<h1>' + (P.titleHtml || esc(P.title)) + '</h1><p>' + esc(P.subtitle || '') + '</p>' : '<h1 class="sm">' + esc(SUBJ[W.s].t) + '</h1><p>' + W.g + ' класс · ' + esc(P.worldName) + '</p>';
    left.appendChild(el('<div class="logo">' + head + '</div>'));
    var hero = el('<div class="hero guide-char">' + ART.char(P.guide, 'happy') + '</div>');
    hero.onclick = function () { Q.SFX.play('pop'); Q.Voice.say(P.greeting || ''); };
    left.appendChild(hero);
    var inprog = null, nextL = null;
    P.lessons.forEach(function (L, i) { var st = p.lessons[L.id]; if (st && st.status === 'progress' && inprog == null) inprog = i; if (!passed(st) && nextL == null) nextL = i; });
    var acts = el('<div class="actions"></div>');
    var bGo = el('<button class="btn big">' + ART.icon('play') + (inprog != null ? 'ПРОДОЛЖИТЬ' : 'НАЧАТЬ УРОК') + '</button>');
    var target = inprog != null ? inprog : nextL;
    if (target == null || P.lessons[target].ready === false) bGo.setAttribute('disabled', '');
    bGo.onclick = function () { Q.SFX.play('tick'); var st = p.lessons[P.lessons[target].id]; Q.startLesson(target, st && st.status === 'progress' ? 'resume' : 'restart'); };
    acts.appendChild(bGo);
    var bBack = el('<button class="btn big white">' + ART.icon('home') + 'К предметам</button>');
    bBack.onclick = function () { Q.SFX.play('tick'); goMain(); };
    acts.appendChild(bBack);
    left.appendChild(acts);
    if (target != null && P.lessons[target].ready === false) left.appendChild(el('<div class="soonnote">Урок ' + P.lessons[target].num + ' «' + esc(P.lessons[target].title) + '» готовится.</div>'));
    s.appendChild(left);
    playerChip(s);
    var many = P.lessons.length > 6;
    var mw = el('<div class="mapwrap' + (many ? ' many' : '') + '">' + ART.mapBg(P.mapKind) + '</div>');
    mw.appendChild(el('<svg class="mappath" viewBox="0 0 1000 780"><path d="M' + P.mapNodes.map(function (n) { return n[0] + ' ' + n[1]; }).join(' L') + '" stroke="#fff" stroke-width="' + (many ? 10 : 14) + '" stroke-dasharray="4 ' + (many ? 20 : 26) + '" stroke-linecap="round" fill="none" opacity=".95"/></svg>'));
    P.lessons.forEach(function (L, i) {
      var st = p.lessons[L.id];
      var open = many ? lessonOpen(p, P.lessons, i) : (Q.DB().settings.unlockAll || i === 0 || passed(p.lessons[P.lessons[i - 1].id]) || (st && st.status !== 'new'));
      var soon = L.ready === false;
      var cls = (many ? 'snode' : 'mapnode') + (soon ? ' soon' : !open ? ' locked' : '') + (passed(st) ? ' done' : '') + (open && !passed(st) && (i === nextL || i === inprog) ? ' current' : '');
      var stars = '';
      if (isDone(st)) { var k = st.firstRate >= .85 ? 3 : st.firstRate >= .6 ? 2 : 1; for (var q = 0; q < 3; q++) stars += '<span style="opacity:' + (q < k ? 1 : .25) + '">' + ART.icon('star') + '</span>'; }
      var x = P.mapNodes[i][0] / 10, y = P.mapNodes[i][1] / 7.8;
      var inner = many
        ? '<div class="pic">' + ART.pic(L.icon) + '</div><div class="num">' + L.num + '</div><div class="ttl">' + esc(L.short) + '</div>' + (L.date ? '<div class="dt">' + dm(L.date) + '</div>' : '') + (stars ? '<div class="stars">' + stars + '</div>' : '') + (soon ? '<div class="lockic soonic">скоро</div>' : !open ? '<div class="lockic">' + ART.icon('lock') + '</div>' : '')
        : '<div class="pic">' + ART.pic(L.icon) + '</div><div class="num">' + (i + 1) + '</div><div class="ttl">' + esc(L.short || L.title) + '</div>' + (stars ? '<div class="stars">' + stars + '</div>' : '') + (!open ? '<div class="lockic">' + ART.icon('lock') + '</div>' : '');
      var n = el('<button class="' + cls + '" style="left:' + x + '%;top:' + y + '%" title="' + esc(L.title) + '">' + inner + '</button>');
      n.onclick = function () {
        Q.SFX.play('tick');
        if (soon) { Q.toast('Урок ' + L.num + ' ещё готовится', 3000); Q.Voice.say('Этот урок ещё готовится.'); return; }
        if (!open) { Q.Voice.say('Этот урок пока закрыт. Сначала пройди урок ' + (i) + '.'); Q.toast('Сначала пройди урок ' + i); return; }
        Q.startLesson(i, st && st.status === 'progress' ? 'resume' : 'restart');
      };
      mw.appendChild(n);
    });
    s.appendChild(mw);
    teacherLink(s);
    stage().appendChild(s);
  }
  Q.showMap = showMap;

  /* ================= ПРОФИЛИ ================= */
  async function showProfiles() {
    if (!Classroom.isTeacher(Classroom.current()) && Q.prof()) return;
    await Q.refreshData();
    if ($('.profile-modal', stage())) return;
    var DB = Q.DB();
    var m = el('<div class="modal profile-modal"><div class="box"></div></div>'), box = $('.box', m);
    function close() { m.remove(); }
    function list() {
      box.innerHTML = '<h2>Кто сейчас учится?</h2>';
      var search = el('<input class="namebox profile-search" type="search" aria-label="Поиск ученика" placeholder="Поиск по имени">');
      var pl = el('<div class="plist"></div>');
      var cards = [];
      DB.profiles.forEach(function (p) {
        var c = el('<button class="pcard"><div class="pa kidava">' + ART.kid(p.look) + '</div>' + esc(p.name) + '<small>' + p.grade + ' класс</small></button>');
        if (p.id === DB.cur) c.style.borderColor = '#5B6CFF';
        c.onclick = function () { Q.selectProfile(p.id); close(); Q.SFX.play('pop'); goMain(); };
        cards.push({ button: c, name: p.name.toLocaleLowerCase('ru') });
        pl.appendChild(c);
      });
      search.oninput = function () {
        var query = search.value.trim().toLocaleLowerCase('ru');
        cards.forEach(function (card) { card.button.hidden = !card.name.includes(query); });
      };
      box.appendChild(search);
      var add = el('<button class="pcard add">' + ART.icon('user') + 'Новый ученик</button>'); add.onclick = create; pl.appendChild(add);
      box.appendChild(pl);
      var x = el('<button class="ibtn x" style="position:absolute;right:24px;top:24px">' + ART.icon('close') + '</button>'); x.onclick = close; box.appendChild(x);
      Q.Voice.say('Нажми на себя. Если тебя ещё нет, нажми «Новый ученик».');
    }
    function create() {
      var look = { skin: 'sk2', hair: ['h1', 'h2', 'h3'][DB.profiles.length % 3], hairc: 'hc1', outfit: ['o1', 'o2'][DB.profiles.length % 2], acc: '', bg: 'b1' }, grade = 0;
      box.innerHTML = '<h2>Новый ученик</h2>';
      var row = el('<div class="newp"><div class="npava kidava"></div><div class="npr"></div></div>');
      var ava = $('.npava', row), r = $('.npr', row);
      function draw() { ava.innerHTML = ART.kid(look); }
      draw();
      r.appendChild(el('<div class="lab">В каком ты классе?</div>'));
      var gr = el('<div class="grow"></div>');
      [1, 2, 3].forEach(function (gg) { var b = el('<button class="gbtn">' + gg + '<small>класс</small></button>'); b.onclick = function () { grade = gg; $$('.gbtn', gr).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); Q.SFX.play('tick'); Q.Voice.say(gg + ' класс'); }; gr.appendChild(b); });
      r.appendChild(gr);
      r.appendChild(el('<div class="lab">Какой ты?</div>'));
      var opts = el('<div class="quick"></div>');
      K.skin.forEach(function (it) { var b = el('<button class="qsw" style="background:' + it.c + '"></button>'); b.onclick = function () { look.skin = it.id; draw(); Q.SFX.play('tick'); }; opts.appendChild(b); });
      K.hair.filter(function (h) { return !h.cost; }).forEach(function (it) { var b = el('<button class="qhair">' + ART.kidItem('hair', it.id, look) + '</button>'); b.onclick = function () { look.hair = it.id; draw(); Q.SFX.play('tick'); }; opts.appendChild(b); });
      K.hairc.filter(function (h) { return !h.cost; }).forEach(function (it) { var b = el('<button class="qsw" style="background:' + it.c + '"></button>'); b.onclick = function () { look.hairc = it.id; draw(); Q.SFX.play('tick'); }; opts.appendChild(b); });
      r.appendChild(opts);
      r.appendChild(el('<div class="lab">Как тебя зовут? <span>(можно попросить учителя)</span></div>'));
      var nr = el('<div style="display:flex;gap:16px;align-items:center"></div>');
      var inp = el('<input class="namebox" maxlength="64" placeholder="Фамилия и имя">'); nr.appendChild(inp);
      var account = Classroom.current();
      if (account && !Classroom.isTeacher(account)) { inp.value = account.name; inp.readOnly = true; }
      var ok = el('<button class="btn green">' + ART.icon('check') + 'Готово</button>');
      ok.onclick = function () {
        if (!grade) { Q.toast('Выбери класс: 1, 2 или 3'); Q.Voice.say('Сначала выбери свой класс.'); return; }
        Q.newProfile(inp.value.trim() || ('Ученик ' + (DB.profiles.length + 1)), grade, look);
        close(); Q.SFX.play('win'); Q.confetti(40); goMain();
      };
      nr.appendChild(ok); r.appendChild(nr);
      inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') ok.onclick(); });
      box.appendChild(row);
      if (DB.profiles.length) { var bk = el('<button class="ibtn x" style="position:absolute;right:24px;top:24px">' + ART.icon('back') + '</button>'); bk.onclick = list; box.appendChild(bk); }
      Q.Voice.say('Выбери свой класс, какой ты, и напиши имя. Потом нажми «Готово».');
    }
    if (DB.profiles.length === 0) create(); else list();
    stage().appendChild(m);
  }
  Q.showProfiles = showProfiles;

  /* ================= МОЙ КАБИНЕТ ================= */
  function showCabinet(slot) {
    var p = Q.prof(); if (!p) return;
    var old = $('.panel.cab', stage()); if (old) old.remove();
    slot = slot || 'outfit';
    var pn = el('<div class="panel cab"></div>');
    var x = el('<button class="ibtn x">' + ART.icon('close') + '</button>'); x.onclick = function () { pn.remove(); Q.showHome(); }; pn.appendChild(x);
    var wrap = el('<div class="cabwrap"><div class="cableft"><div class="cabava kidava">' + ART.kid(p.look, { mood: 'cheer' }) + '</div><div class="cabname">' + esc(p.name) + '</div><div class="cabstars">' + ART.icon('star') + '<b>' + balance(p) + '</b> звёзд можно потратить</div><div class="cabnote">Звёзды даются один раз за каждое новое выполненное задание. На учёбу покупки не влияют.</div></div><div class="cabright"><div class="cabtabs"></div><div class="cabgrid"></div></div></div>');
    var tabs = $('.cabtabs', wrap), grid = $('.cabgrid', wrap);
    K.slots.forEach(function (sl) { var b = el('<button class="ctab' + (sl.k === slot ? ' on' : '') + '">' + ART.icon(sl.icon) + esc(sl.t) + '</button>'); b.onclick = function () { Q.SFX.play('tick'); showCabinet(sl.k); }; tabs.appendChild(b); });
    K[slot].forEach(function (it) {
      var owned = !it.cost || p.owned[slot + ':' + it.id];
      var on = (p.look[slot] || '') === it.id;
      var c = el('<button class="citem' + (on ? ' on' : '') + (owned ? ' own' : '') + '"><div class="cimg">' + (slot === 'acc' && !it.id ? ART.icon('close') : ART.kidItem(slot, it.id, p.look)) + '</div><div class="ct">' + esc(it.t) + (it.ny ? ' <span class="nyb">новогоднее</span>' : '') + '</div><div class="cp">' + (on ? 'надето' : owned ? 'надеть' : ART.icon('star') + it.cost) + '</div></button>');
      c.onclick = function () {
        if (owned) { p.look[slot] = it.id; Q.save(); Q.SFX.play('pop'); showCabinet(slot); return; }
        if (balance(p) < it.cost) { Q.SFX.play('bad'); Q.toast('Нужно ещё ' + (it.cost - balance(p)) + ' звёзд. Звёзды даются за новые задания в уроках.', 3200); Q.Voice.say('Пока не хватает звёзд. Проходи уроки — и звёзды появятся.'); return; }
        if (!c.dataset.c) { c.dataset.c = 1; $('.cp', c).innerHTML = 'Купить за ' + it.cost + '? Нажми ещё раз'; Q.Voice.say('Купить за ' + it.cost + ' звёзд? Нажми ещё раз.'); return; }
        p.owned[slot + ':' + it.id] = Date.now(); p.spent = (p.spent || 0) + it.cost; p.look[slot] = it.id; Q.save(); Q.SFX.play('win'); Q.confetti(30); showCabinet(slot);
      };
      grid.appendChild(c);
    });
    pn.appendChild(el('<h2><span class="hic" style="color:#5B6CFF">' + ART.icon('shirt') + '</span>Мой кабинет</h2>'));
    pn.appendChild(wrap);
    stage().appendChild(pn);
    if (!slot || slot === 'outfit') Q.Voice.say('Это твой кабинет. Здесь можно переодеть своего героя. У тебя ' + balance(p) + ' звёзд.');
  }
  Q.showCabinet = showCabinet;

  /* ================= ДОСТИЖЕНИЯ ================= */
  var EXTRA = [
    { id: 'persist', t: 'Упорство', d: 'Не сдавался и находил ответ', c: '#FF8A3D', i: 'run' },
    { id: 'attentive', t: 'Внимательность', d: '8 верных ответов подряд', c: '#3FD0B4', i: 'eye' },
    { id: 'independent', t: 'Самостоятельность', d: 'Урок почти без подсказок', c: '#5B6CFF', i: 'hand' },
    { id: 'stars50', t: 'Звездочёт', d: 'Собрано 50 звёзд', c: '#FFC531', i: 'star' },
    { id: 'stars150', t: 'Звёздный капитан', d: 'Собрано 150 звёзд', c: '#B98CFF', i: 'trophy' }
  ];
  Q.medalDefs = function () { return EXTRA.concat(P.lessons.map(function (L) { return { id: 'L_' + L.id, t: L.medal.t, d: 'За урок «' + L.title + '»', c: L.medal.c, i: L.medal.i }; })); };
  function showAchievements() {
    var p = Q.prof(); if (!p) return;
    var pn = el('<div class="panel"></div>');
    var x = el('<button class="ibtn x">' + ART.icon('close') + '</button>'); x.onclick = function () { pn.remove(); }; pn.appendChild(x);
    pn.appendChild(el('<h2><span class="hic" style="color:#FFC531">' + ART.icon('trophy') + '</span>Мои достижения</h2>'));
    pn.appendChild(el('<div class="achtop"><div class="starbox">' + ART.icon('star') + p.stars + ' звёзд заработано</div><div class="starbox" style="color:#5B6CFF">' + ART.icon('star') + balance(p) + ' можно потратить</div></div>'));
    ORDER.forEach(function (sk) {
      var S = SUBJ[sk], ls = LB.lessonsFor(p.grade, sk);
      pn.appendChild(el('<h3>' + esc(S.t) + ' — кристаллы</h3>'));
      var col = el('<div class="collection c20"></div>');
      ls.forEach(function (L) { var got = isDone(p.lessons[L.id]); col.appendChild(el('<div class="ci"><div class="g">' + ART.gem(S.gem, got) + '</div>' + L.num + '</div>')); });
      pn.appendChild(col);
    });
    pn.appendChild(el('<h3>Медали</h3>'));
    var md = el('<div class="medals"></div>');
    EXTRA.forEach(function (m) { var got = !!p.medals[m.id]; md.appendChild(el('<div class="medal' + (got ? '' : ' off') + '"><div class="mi">' + ART.medal(m.c, m.i, got) + '</div>' + esc(m.t) + '<small>' + esc(m.d) + '</small></div>')); });
    pn.appendChild(md);
    stage().appendChild(pn);
    Q.Voice.say('Здесь твои звёзды, кристаллы и медали.');
  }
  Q.showAchievements = showAchievements;

  /* ================= ПРИКЛЮЧЕНИЯ (прежние программы) ================= */
  function showAdventures() {
    var pn = el('<div class="panel adv"></div>');
    var x = el('<button class="ibtn x">' + ART.icon('close') + '</button>'); x.onclick = function () { pn.remove(); }; pn.appendChild(x);
    pn.appendChild(el('<h2><span class="hic" style="color:#FF8A3D">' + ART.icon('map') + '</span>Приключения</h2><p class="pnote">Знакомые игры остались здесь. Их можно проходить в любое время — звёзды за новые задания тоже начисляются.</p>'));
    var row = el('<div class="advrow"></div>');
    [['g1', 'Тайна Буквоострова', 'fox', 'Буквы, слоги и слова'], ['g2', 'Код Звёздного маяка', 'raccoon', 'Расследования для 2 класса']].forEach(function (a) {
      if (!window.LEGACY[a[0]]) return;
      var c = el('<button class="advcard"><div class="ach">' + ART.char(a[2], 'happy') + '</div><b>' + esc(a[1]) + '</b><span>' + esc(a[3]) + '</span></button>');
      c.onclick = function () { Q.SFX.play('tick'); pn.remove(); LB.setLegacy(a[0]); showMap(); };
      row.appendChild(c);
    });
    pn.appendChild(row);
    stage().appendChild(pn);
  }

  /* ================= РАЗДЕЛ УЧИТЕЛЯ ================= */
  function lessonRows(p, g, s) {
    return LB.lessonsFor(g, s).map(function (L) {
      var st = p.lessons[L.id], res = st ? st.res : {}, tasks = 0, e = 0, h = 0, ex = 0, nb = 0;
      Object.keys(res || {}).forEach(function (k) { var r = res[k]; if (!r) return; if (r.nb) nb++; if (!r.info) { tasks++; e += r.e || 0; h += r.h || 0; ex += r.ex || 0; } });
      return { L: L, st: st, tasks: tasks, e: e, h: h, ex: ex, nb: nb, rate: tasks ? Q.lessonRate(res) : null };
    });
  }
  function statusText(r) {
    var st = r.st;
    if (r.L.ready === false) return 'готовится';
    if (!st || st.status === 'new') return 'не начат';
    if (isDone(st)) return 'пройден';
    if (st.mandatoryDone) return 'обязательная часть пройдена';
    return 'в процессе (шаг ' + ((st.pos || 0) + 1) + ')';
  }
  function tag(rate) { if (rate == null) return '<span class="tag n">—</span>'; if (rate >= .8) return '<span class="tag g">освоено</span>'; if (rate >= .5) return '<span class="tag y">закрепить</span>'; return '<span class="tag r">повторить</span>'; }
  function reportHtml(p) {
    var g = p.grade, h = '';
    h += '<h2>Школа открытий — отчёт для учителя</h2>';
    h += '<p><b>Ученик:</b> ' + esc(p.name) + ' &nbsp; <b>Класс:</b> ' + g + ' &nbsp; <b>Профиль создан:</b> ' + Q.fmtDate(p.created) + ' &nbsp; <b>Уровень заданий:</b> ' + p.level + ' из 3 &nbsp; <b>Звёзд заработано:</b> ' + p.stars + '</p>';
    var weak = [], mid = [], readings = [];
    ORDER.forEach(function (sk) {
      var rows = lessonRows(p, g, sk);
      h += '<h3>' + esc(SUBJ[sk].t) + '</h3><table><tr><th>№</th><th>Дата по плану</th><th>Тема</th><th>Статус</th><th>Время</th><th>Заданий</th><th>С первой попытки</th><th>Ошибок</th><th>Подсказок</th><th>Разборов</th><th>Тетрадь</th><th>Вывод</th></tr>';
      rows.forEach(function (r) {
        var st = r.st;
        h += '<tr><td>' + r.L.num + '</td><td>' + dm(r.L.date) + '</td><td>' + esc(r.L.title) + '</td><td>' + statusText(r) + '</td><td>' + (st && st.time ? Q.fmtMin(st.time) : '—') + '</td><td>' + (r.tasks || '—') + '</td><td>' + (r.rate != null ? Math.round(r.rate * 100) + '%' : '—') + '</td><td>' + r.e + '</td><td>' + r.h + '</td><td>' + r.ex + '</td><td>' + (r.nb ? 'выполнено (самопроверка), проверить' : '—') + '</td><td>' + tag(r.rate) + '</td></tr>';
        if (r.rate != null && r.tasks >= 3) { if (r.rate < .5) weak.push(SUBJ[sk].short + ': ' + r.L.title); else if (r.rate < .8) mid.push(SUBJ[sk].short + ': ' + r.L.title); }
        Object.values(st && st.res || {}).forEach(function (step) {
          if (step && Number.isFinite(step.wpm)) readings.push({ lesson: r.L, result: step });
        });
      });
      h += '</table>';
    });
    h += '<h3>Где были трудности</h3>';
    var any = false;
    ORDER.forEach(function (sk) {
      lessonRows(p, g, sk).forEach(function (r) {
        var st = r.st; if (!st) return;
        var bad = Object.keys(st.res || {}).map(function (k) { return st.res[k]; }).filter(function (x) { return x && !x.info && ((x.e || 0) >= 2 || (x.h || 0) > 0 || x.ex); });
        if (!bad.length) return; any = true;
        h += '<p><b>' + esc(SUBJ[sk].short) + ', урок ' + r.L.num + ': ' + esc(r.L.title) + '</b></p><table><tr><th>Задание</th><th>Ошибок</th><th>Подсказок</th><th>Разбор / похожее задание</th><th>Ошибочные ответы</th></tr>';
        bad.forEach(function (x) { h += '<tr><td>' + esc(x.title || '') + '</td><td>' + (x.e || 0) + '</td><td>' + (x.h || 0) + '</td><td>' + (x.ex ? 'показан разбор ' + x.ex + ' р., решено похожее' : '—') + '</td><td>' + esc((x.wrongs || []).slice(0, 6).join(', ')) + '</td></tr>'; });
        h += '</table>';
      });
    });
    if (!any) h += '<p>Серьёзных трудностей пока не зафиксировано.</p>';
    if (p.diag && Object.keys(p.diag).length) {
      h += '<h3>Диагностика</h3><table><tr><th>Что проверялось</th><th>Результат</th><th>Подробно</th></tr>';
      Object.keys(p.diag).forEach(function (k) { var d = p.diag[k]; h += '<tr><td>' + esc(DIAGN[k] || (window.DIAGN_NAMES || {})[k] || k) + '</td><td>' + d.ok + ' из ' + d.n + '</td><td>' + esc((d.items || []).join(', ')) + '</td></tr>'; });
      h += '</table>';
    }
    if (readings.length) {
      h += '<h3>Скорость чтения</h3><table><tr><th>Урок</th><th>Дата</th><th>Слов в тексте</th><th>Время</th><th>Слов в минуту</th></tr>';
      readings.forEach(function (reading) {
        var result = reading.result;
        h += '<tr><td>' + esc(reading.lesson.title) + '</td><td>' + Q.fmtDate(result.when) + '</td><td>' + esc(result.words ?? '—') + '</td><td>' + (Number.isFinite(result.readSec) ? result.readSec + ' с' : '—') + '</td><td>' + result.wpm + '</td></tr>';
      });
      h += '</table>';
    }
    h += '<h3>Рекомендации</h3><ul>';
    if (weak.length) h += '<li><b>Повторить с ребёнком:</b> ' + esc(weak.join('; ')) + '.</li>';
    if (mid.length) h += '<li><b>Закрепить:</b> ' + esc(mid.join('; ')) + '.</li>';
    if (!weak.length && !mid.length) h += '<li>Пройденные темы в зоне «освоено» или ещё не проверялись.</li>';
    h += '<li>Работу в тетради программа не проверяет: ребёнок отмечает самопроверку, тетрадь смотрит учитель.</li>';
    h += '<li>Итоговые контрольные (урок 19 каждого предмета) по плану 28–29 декабря; их результаты появятся в этом отчёте.</li></ul>';
    h += '<p style="color:#666;font-size:13px">Отчёт сформирован ' + Q.fmtDate(Date.now()) + '. «С первой попытки» — доля ответов без ошибок и подсказок.</p>';
    return h;
  }
  var DIAGN = { g3_diag_ru: 'Входная диагностика: русский язык (2 класс)', g3_diag_ma: 'Входная диагностика: математика (2 класс)', g3_diag_ok: 'Входная диагностика: окружающий мир (2 класс)' };
  Q.DIAGN = DIAGN;
  function reportFile(p) {
    return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Отчёт — ' + esc(p.name) + '</title><style>body{font-family:Arial,sans-serif;color:#111;max-width:1100px;margin:20px auto;padding:0 16px}table{border-collapse:collapse;width:100%;margin:6px 0 14px}th,td{border:1px solid #888;padding:4px 7px;text-align:left;font-size:12.5px;vertical-align:top}th{background:#eee}.tag{padding:1px 6px;border:1px solid #666;border-radius:6px;font-size:12px}.tag.g{font-weight:bold}.tag.r{text-decoration:underline}@media print{button{display:none}}</style></head><body><button onclick="print()" style="font-size:16px;padding:8px 16px">Печать</button>' + reportHtml(p) + '</body></html>';
  }
  function mapTable(g) {
    var h = '';
    ORDER.forEach(function (sk) {
      h += '<details class="tmap"><summary>' + esc(SUBJ[sk].t) + ' — учебная карта ' + g + ' класса (20 уроков)</summary><table><tr><th>№</th><th>Дата</th><th>Тема</th><th>Цель</th><th>Навыки</th><th>Что объясняется</th><th>Виды заданий</th><th>Ожидаемый результат</th><th>Готов</th></tr>';
      LB.lessonsFor(g, sk).forEach(function (L) { var c = L.cur; h += '<tr><td>' + L.num + '</td><td>' + dm(L.date) + '</td><td>' + esc(c.topic) + '</td><td>' + esc(c.goal) + '</td><td>' + esc(c.skills) + '</td><td>' + esc(c.material) + '</td><td>' + esc(c.tasks) + '</td><td>' + esc(c.result) + '</td><td>' + (L.ready ? 'да' : 'нет') + '</td></tr>'; });
      h += '</table></details>';
    });
    return h;
  }

  async function showTeacher(selId) {
    if (!Classroom.isTeacher(Classroom.current())) return;
    Q.Voice.stop();
    await Q.refreshData();
    var DB = Q.DB();
    var old = $('.panel.tpanel', stage()); if (old) old.remove();
    var pn = el('<div class="panel tpanel"></div>');
    var x = el('<button class="ibtn x">' + ART.icon('close') + '</button>'); x.onclick = function () { pn.remove(); Q.showHome(); };
    pn.appendChild(el('<h2><span class="hic" style="color:#5B6CFF">' + ART.icon('teacher') + '</span>Раздел учителя</h2>'));
    pn.appendChild(x);
    var sel = selId ? DB.profiles.filter(function (p) { return p.id === selId; })[0] : Q.prof();
    if (!sel && DB.profiles.length) sel = DB.profiles[0];
    pn.appendChild(el('<h3>Ученики на этом ноутбуке</h3>'));
    var tabs = el('<div class="ptabs"></div>');
    DB.profiles.forEach(function (p) { var b = el('<button class="tb' + (sel && p.id === sel.id ? ' on' : '') + '">' + esc(p.name) + ' · ' + p.grade + ' кл.' + (p.id === DB.cur ? ' (сейчас)' : '') + '</button>'); b.onclick = function () { showTeacher(p.id); }; tabs.appendChild(b); });
    if (!DB.profiles.length) tabs.appendChild(el('<span>Пока нет учеников. На главном экране нажмите «Начать».</span>'));
    pn.appendChild(tabs);
    var tb = el('<div class="tbtns"></div>');
    function btn(label, icon, fn, cls, parent) { var b = el('<button class="tb ' + (cls || '') + '">' + (icon ? ART.icon(icon) : '') + '<span>' + label + '</span></button>'); b.onclick = fn; (parent || tb).appendChild(b); return b; }
    if (sel) {
      btn('Скачать отчёт (HTML)', 'download', function () { Q.download('Отчёт_' + Q.safeName(sel.name) + '_' + sel.grade + 'класс.html', reportFile(sel)); });
      btn('Выбрать в этой вкладке', 'user', async function () {
        await Q.selectProfile(sel.id);
        window.CURW = null;
        showTeacher(sel.id);
      });
      var rnB = btn('Переименовать', 'pencil', function () {
        if (rnB._inp) { var n = rnB._inp.value.trim(); if (n) { sel.name = n.slice(0, 64); Q.save(); } showTeacher(sel.id); return; }
        var inp = el('<input class="namebox tname" maxlength="64">'); inp.value = sel.name;
        inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') rnB.onclick(); });
        rnB.parentNode.insertBefore(inp, rnB); rnB._inp = inp; $('span', rnB).textContent = 'Сохранить имя'; inp.focus();
      });
      var rb = btn('Сбросить прогресс', 'refresh', async function () {
        if (!rb.dataset.c) { rb.dataset.c = 1; $('span', rb).textContent = 'Точно сбросить? Нажмите ещё раз'; return; }
        rb.disabled = true;
        if (!await Q.backup('перед сбросом ' + sel.name)) { rb.disabled = false; Q.toast('Не удалось создать резервную копию'); return; }
        Object.assign(sel, { lessons: {}, awarded: {}, stars: 0, spent: 0, owned: {}, medals: {}, collection: {}, diag: {}, log: [], level: 2, persist: 0, streak: 0, bestStreak: 0 });
        await Q.save();
        showTeacher(sel.id);
      }, 'red');
      var db = btn('Удалить ученика', 'close', async function () {
        if (!db.dataset.c) { db.dataset.c = 1; $('span', db).textContent = 'Точно удалить? Нажмите ещё раз'; return; }
        db.disabled = true;
        if (!await Q.backup('перед удалением ' + sel.name)) { db.disabled = false; Q.toast('Не удалось создать резервную копию'); return; }
        DB.profiles = DB.profiles.filter(function (p) { return p.id !== sel.id; });
        if (DB.cur === sel.id) {
          await Q.selectProfile(null);
          window.CURW = null;
        } else await Q.save();
        showTeacher();
      }, 'red');
    }
    pn.appendChild(tb);
    if (sel) {
      var gr = el('<div class="tbtns" style="align-items:center"><span>Класс ученика:</span></div>');
      [1, 2, 3].forEach(function (g) { var b = el('<button class="tb' + (sel.grade === g ? ' on' : '') + '">' + g + ' класс</button>'); b.onclick = function () { sel.grade = g; Q.save(); window.CURW = null; showTeacher(sel.id); }; gr.appendChild(b); });
      gr.appendChild(el('<span style="margin-left:20px">Уровень заданий:</span>'));
      [1, 2, 3].forEach(function (lv) { var b = el('<button class="tb' + (sel.level === lv ? ' on' : '') + '">' + lv + '</button>'); b.onclick = function () { sel.level = lv; sel.levelLocked = true; Q.save(); showTeacher(sel.id); }; gr.appendChild(b); });
      if (sel.levelLocked) { var au = el('<button class="tb">авто</button>'); au.onclick = function () { sel.levelLocked = false; Q.save(); showTeacher(sel.id); }; gr.appendChild(au); }
      pn.appendChild(gr);
    }
    // настройки
    pn.appendChild(el('<h3>Настройки</h3>'));
    var s2 = el('<div class="tbtns"></div>');
    function tog(label, key) { var b = el('<button class="tb' + (DB.settings[key] ? ' on' : '') + '">' + label + ': ' + (DB.settings[key] ? 'вкл' : 'выкл') + '</button>'); b.onclick = function () { DB.settings[key] = !DB.settings[key]; Q.save(); showTeacher(sel && sel.id); }; s2.appendChild(b); }
    tog('Озвучивать задания автоматически', 'autoSpeak'); tog('Звуки', 'sound'); tog('Открыть все уроки (для проверки учителем)', 'unlockAll');
    pn.appendChild(s2);
    var vrow = el('<div class="tbtns" style="align-items:center"><span>Голос озвучки:</span></div>');
    var vs = el('<select></select>');
    if (!Q.Voice.list.length) vs.appendChild(el('<option>русский голос не найден</option>'));
    var autoOpt = el('<option value="">Автоматически — лучший спокойный голос (нейросеть)</option>');
    if (!DB.settings.voice) autoOpt.selected = true;
    vs.appendChild(autoOpt);
    Q.Voice.list.forEach(function (v) {
      var o = el('<option></option>'); o.value = v.name;
      var badge = Q.Voice.isNeural(v) ? ' ✨ нейросеть' : ' (офлайн)';
      o.textContent = v.name + badge;
      if (DB.settings.voice && v.name === DB.settings.voice) o.selected = true;
      vs.appendChild(o);
    });
    vs.onchange = function () { DB.settings.voice = vs.value; Q.save(); Q.Voice.choose(); };
    vrow.appendChild(vs);
    btn('Проверить голос', 'speaker', function () { Q.Voice.say('Привет! Я буду спокойно и понятно объяснять правила. Гласные звуки можно петь: а, о, у, ы, и, э. Семь плюс два равно девять.'); }, '', vrow);
    pn.appendChild(vrow);
    var prow = el('<div class="tbtns" style="align-items:center"><span>Манера речи:</span></div>');
    [
      { id: 'calm', t: 'Спокойный учитель', rate: 0.92, pitch: 0.98 },
      { id: 'slow', t: 'Медленный (1 класс)', rate: 0.82, pitch: 0.97 },
      { id: 'clear', t: 'Бодрый учебный', rate: 1.0, pitch: 1.02 }
    ].forEach(function (pr) {
      var b = el('<button class="tb' + ((DB.settings.voicePreset || 'calm') === pr.id ? ' on' : '') + '">' + pr.t + '</button>');
      b.onclick = function () { DB.settings.voicePreset = pr.id; DB.settings.rate = pr.rate; DB.settings.pitch = pr.pitch; Q.save(); showTeacher(sel && sel.id); Q.Voice.say('Спокойный голос настроен. Давай учиться с удовольствием!'); };
      prow.appendChild(b);
    });
    prow.appendChild(el('<span style="margin-left:10px">Скорость:</span>'));
    var rate = el('<input type="range" min="0.7" max="1.15" step="0.02">'); rate.value = DB.settings.rate || 0.92; rate.oninput = function () { DB.settings.rate = +rate.value; DB.settings.voicePreset = 'custom'; Q.save(); };
    prow.appendChild(rate);
    prow.appendChild(el('<span>Тон:</span>'));
    var pitch = el('<input type="range" min="0.85" max="1.12" step="0.02">'); pitch.value = DB.settings.pitch || 0.98; pitch.oninput = function () { DB.settings.pitch = +pitch.value; DB.settings.voicePreset = 'custom'; Q.save(); };
    prow.appendChild(pitch);
    pn.appendChild(prow);
    if (!Q.Voice.list.length) pn.appendChild(el('<div class="tnote">Русский голос не найден. Windows: Параметры → Время и язык → Речь → Добавить голоса → Русский. Затем перезапустите браузер.</div>'));
    else pn.appendChild(el('<div class="tnote">Сейчас активен голос: <b>' + esc(Q.Voice.voice ? Q.Voice.voice.name : 'не выбран') + '</b>. При наличии интернета автоматически выбирается естественный нейросетевой голос (например, Microsoft Svetlana Online или Google русский), а без интернета озвучка автоматически переключается на локальный русский голос.</div>'));
    // данные и резервные копии
    pn.appendChild(el('<h3>Сохранение и резервные копии</h3>'));
    pn.appendChild(el('<div class="tnote">Прогресс сохраняется автоматически после каждого задания в этом браузере на этом ноутбуке (' + (Q.storageOk() ? 'сохранение работает' : '<b>сохранение НЕ работает</b>') + '). Не очищайте историю браузера. Для переноса на другой компьютер скачайте файл данных и загрузите его там.</div>'));
    var s3 = el('<div class="tbtns"></div>');
    btn('Сделать резервную копию сейчас', 'save', async function () {
      var ok = await Q.save() && await Q.backup('вручную, учитель');
      Q.toast(ok ? 'Резервная копия создана' : 'Не удалось создать копию');
      showTeacher(sel && sel.id);
    }, '', s3);
    btn('Скачать все данные (файл)', 'download', async function () { await Q.refreshData(); downloadData(); }, '', s3);
    var fi = el('<input type="file" accept=".json,application/json" style="display:none">');
    btn('Загрузить данные из файла', 'upload', function () { fi.click(); }, '', s3);
    fi.onchange = async function () {
      var file = fi.files[0];
      if (!file) return;
      fi.value = '';
      var data;
      try { data = JSON.parse(await file.text()); } catch (e) { Q.toast('Не удалось прочитать файл данных'); return; }
      if (!await Q.importData(data)) { Q.toast(Q.storageOk() ? 'Файл данных платформы повреждён или имеет другой формат' : 'Не удалось сохранить импортированные данные'); return; }
      window.CURW = null;
      Q.Voice.choose();
      Q.toast('Данные загружены');
      showTeacher();
    };
    s3.appendChild(fi);
    pn.appendChild(s3);
    var bl = Q.backups();
    if (bl.length) {
      var bt = el('<div class="tbtns" style="align-items:center"><span>Восстановить копию:</span></div>');
      bl.slice(0, 6).forEach(function (b) {
        var bb = el('<button class="tb">' + Q.fmtDate(b.t) + ' (' + esc(b.why) + ')</button>');
        bb.onclick = async function () {
          if (!bb.dataset.c) { bb.dataset.c = 1; bb.textContent = 'Восстановить? Нажмите ещё раз'; return; }
          bb.disabled = true;
          var ok = await Q.restoreBackup(b);
          if (ok) { window.CURW = null; Q.Voice.choose(); }
          Q.toast(ok ? 'Копия восстановлена' : 'Не удалось восстановить копию');
          showTeacher();
        };
        bt.appendChild(bb);
      });
      pn.appendChild(bt);
    }
    if (sel) {
      pn.appendChild(el('<h3>Учебная карта и план ' + sel.grade + ' класса</h3>'));
      pn.appendChild(el('<div>' + mapTable(sel.grade) + '</div>'));
      pn.appendChild(el('<div class="treport">' + reportHtml(sel) + '</div>'));
    }
    stage().appendChild(pn);
  }
  Q.showTeacher = showTeacher;
})();
