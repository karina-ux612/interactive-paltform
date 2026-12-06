/* Проведение занятия: последовательность шагов, раунды, обратная связь, подсказки, итог. */
(function () {
  'use strict';
  var P = window.PROGRAM, ART = window.ART, Q = window.Q, u = Q.u;
  var el = u.el, $ = u.$, $$ = u.$$, esc = u.esc;
  var R = null; // текущее состояние занятия
  var STAGES = { hello: 'Знакомство', explain: 'Объяснение', demo: 'Пример', train: 'Тренировка', play: 'Игра', logic: 'Логика', hard: 'Посложнее', final: 'Итоговое задание', break: 'Физминутка', computer: 'Компьютер', diag: 'Проверим себя', quest: 'Квест', text: 'Чтение', story: 'История', topic: 'Тема урока', example: 'Разбор', notebook: 'Тетрадь', check: 'Проверка', summary: 'Итог', extra: 'Дополнительно', rules: 'Правило' };

  Q.T = Q.T || {};
  Q.stopLesson = function () {
    if (!R) return;
    clearInterval(R.clock); R.timers.forEach(clearTimeout); R.intervals.forEach(clearInterval);
    document.removeEventListener('keydown', R.keyH, true);
    R = null;
  };

  Q._R = function () { return R; };
  Q.runLesson = function (idx) {
    var p = Q.prof(), L = P.lessons[idx], st = Q.lstate(p, L.id);
    var stage = Q.stage();
    R = { idx: idx, L: L, p: p, st: st, timers: [], intervals: [], onKey: null, hintFn: null, keyH: null };
    var s = el('<div class="screen lesson"></div>');
    s.appendChild(el('<div class="scene-bg">' + ART.scene(L.scene) + '</div>'));
    var top = el('<div class="topbar"></div>');
    var bHome = el('<button class="ibtn" title="На карту">' + ART.icon('map') + '<span class="lbl">Карта</span></button>');
    bHome.onclick = function () { Q.SFX.play('tick'); Q.save(); Q.showHome(); };
    var bBack = el('<button class="ibtn" title="Назад">' + ART.icon('back') + '<span class="lbl">Назад</span></button>');
    bBack.onclick = function () { Q.SFX.play('tick'); if (R && R.st.pos > 0) { go(R.st.pos - 1, -1); } };
    top.appendChild(bHome); top.appendChild(bBack);
    var mid = el('<div class="mid"><div class="ltitle">' + (L.num || (idx + 1)) + '. ' + esc(L.title.length > 50 ? L.title.slice(0, 48) + '…' : L.title) + ' <span class="stagechip"></span></div><div class="prog"></div></div>');
    top.appendChild(mid);
    if (L.notebook) top.appendChild(el('<div class="notebook">' + ART.icon('notebook') + '<span class="clueslots"></span></div>'));
    var hint = el('<button class="ibtn hint" title="Подсказка">' + ART.icon('lamp') + '<span class="lbl">Подсказка</span></button>');
    hint.onclick = function () { useHint(true); };
    top.appendChild(hint);
    var snd = el('<button class="ibtn' + (Q.DB().settings.sound ? '' : ' off') + '" title="Звук">' + ART.icon(Q.DB().settings.sound ? 'speaker' : 'mute') + '<span class="lbl">Звук</span></button>');
    snd.onclick = function () { var S = Q.DB().settings; S.sound = !S.sound; S.autoSpeak = S.sound; Q.save(); snd.innerHTML = ART.icon(S.sound ? 'speaker' : 'mute') + '<span class="lbl">Звук</span>'; if (!S.sound) Q.Voice.stop(); };
    top.appendChild(snd);
    var bSave = el('<button class="ibtn" title="Сохранить прогресс">' + ART.icon('save') + '<span class="lbl">Сохранить</span></button>');
    bSave.onclick = async function () {
      Q.SFX.play('tick');
      var ok = await Q.save() && await Q.backup('кнопка «Сохранить»');
      Q.toast(ok ? 'Прогресс сохранён' : 'Не удалось создать копию в браузере', 2600);
    };
    top.appendChild(bSave);
    top.appendChild(el('<div class="starbox">' + ART.icon('star') + '<span class="sv">' + p.stars + '</span></div>'));
    s.appendChild(top);
    var main = el('<div class="main"><div class="guide"><div class="gc guide-char"></div><div class="bubble"><div class="txt"></div><button class="say" title="Послушать">' + ART.icon('speaker') + '</button></div></div><div class="taskwrap"></div></div>');
    s.appendChild(main);
    stage.appendChild(s);
    R.ui = { screen: s, prog: $('.prog', mid), chip: $('.stagechip', mid), hint: hint, gc: $('.gc', main), bubble: $('.bubble', main), txt: $('.bubble .txt', main), sayBtn: $('.bubble .say', main), wrap: $('.taskwrap', main), stars: $('.starbox .sv', top), clues: $('.notebook .clueslots', top) };
    R.ui.sayBtn.onclick = function () { Q.SFX.play('tick'); speakPrompt(true); };
    R.ui.gc.onclick = function () { speakPrompt(true); };
    R.keyH = function (e) { if (R && R.onKey) { R.onKey(e); } };
    document.addEventListener('keydown', R.keyH, true);
    R.clock = setInterval(function () { if (R && !document.hidden) { R.st.time += 1; if (R.cur) R.cur.t += 1; if (R.st.time % 10 === 0) Q.save(); } }, 1000);
    renderClues();
    go(st.pos || 0, 1);
  };

  function steps() { return R.L.steps; }
  function skipByLevel(s) { var lv = R.p.level || 2; return (s.minLevel && lv < s.minLevel) || (s.maxLevel && lv > s.maxLevel); }

  function go(pos, dir) {
    if (!R) return;
    clearStepTimers();
    var S = steps();
    while (pos >= 0 && pos < S.length && skipByLevel(S[pos])) pos += (dir < 0 ? -1 : 1);
    if (pos < 0) pos = 0;
    if (pos >= S.length) { finish(); return; }
    R.st.pos = pos; Q.save();
    renderProg();
    renderStep(S[pos], pos);
  }
  function clearStepTimers() { if (!R) return; var ex = $('.excard', Q.stage()); if (ex) ex.remove(); var rb = $('.rule-banner', Q.stage()); if (rb) rb.remove(); R.override = null; R.mastery = null; R._lastDrillKey = null; R.timers.forEach(clearTimeout); R.intervals.forEach(clearInterval); R.timers = []; R.intervals = []; R.onKey = null; R.hintFn = null; Q.Voice.stop(); var hp = $('.helper-pop', Q.stage()); if (hp) hp.remove(); var nb = $('.nextbar', Q.stage()); if (nb) nb.remove(); }
  Q.later = function (fn, ms) { if (!R) return; var t = setTimeout(function () { if (R) fn(); }, ms * (window.__FAST || 1)); R.timers.push(t); return t; };
  Q.every = function (fn, ms) { if (!R) return; var t = setInterval(fn, ms); R.intervals.push(t); return t; };

  function renderProg() {
    var S = steps(), h = '', last = null;
    S.forEach(function (s, i) {
      if (skipByLevel(s)) return;
      var r = R.st.res[i];
      var cls = 'dot' + (i === R.st.pos ? ' cur' : (r && r.done ? ' done' : '')) + (last && s.stage !== last ? ' stagegap' : '');
      last = s.stage; h += '<i class="' + cls + '" title="' + esc(STAGES[s.stage] || '') + '"></i>';
    });
    R.ui.prog.innerHTML = h;
  }
  function renderClues() {
    if (!R.ui.clues) return;
    var need = R.L.notebook || 0, got = R.st.clues || [], h = '';
    for (var i = 0; i < need; i++) h += '<span class="clue' + (got[i] != null ? ' on' : '') + '">' + (got[i] != null ? esc(got[i]) : '?') + '</span>';
    R.ui.clues.innerHTML = h;
  }

  /* ---------- подсказка и реплики ---------- */
  function setGuide(name, mood) {
    var key = name + ':' + mood;
    if (R.ui.gcKey === key) return;
    R.ui.gcKey = key; R.ui.gc.innerHTML = ART.char(name, mood);
  }
  function guideName(s) { return (s && s.char) || R.L.char || P.guide; }
  function setPrompt(html, sayText, cls) {
    R.ui.bubble.className = 'bubble' + (cls ? ' ' + cls : '');
    R.ui.txt.innerHTML = html || '';
    R.prompt = { html: html, say: sayText != null ? sayText : u.stripTags(html) };
    var len = u.stripTags(html || '').length;
    R.ui.txt.style.fontSize = len > 150 ? '26px' : len > 105 ? '30px' : '';
  }
  function speakPrompt(force) {
    if (!R || !R.prompt) return;
    if (!force && !Q.DB().settings.autoSpeak) return;
    var b = R.ui.sayBtn; b.classList.add('speaking');
    Q.Voice.say(R.prompt.say, function () { b.classList.remove('speaking'); });
  }
  Q.speakPrompt = speakPrompt;
  function react(kind, text, sayIt) {
    if (!R) return;
    var g = guideName(R.step);
    if (kind === 'ok') { setGuide(g, 'cheer'); R.ui.gc.classList.remove('jump'); void R.ui.gc.offsetWidth; R.ui.gc.classList.add('jump'); }
    else if (kind === 'bad') setGuide(g, 'think');
    else setGuide(g, 'happy');
    R.ui.bubble.className = 'bubble ' + (kind === 'ok' ? 'praise' : kind === 'bad' ? 'oops' : '');
    R.ui.txt.innerHTML = text;
    R.ui.txt.style.fontSize = '';
    if (sayIt !== false && Q.DB().settings.sound) Q.Voice.say(u.stripTags(text));
  }
  function useHint(byButton) {
    if (!R || !R.cur) return;
    var s = R.step;
    var txt = s.hint || (P.defaultHint || 'Посмотри внимательно. Я подсветила подсказку!');
    if (byButton) { R.cur.h++; R.st.hints = (R.st.hints || 0) + 1; R.cur.hintedRound = true; }
    var hp = $('.helper-pop', Q.stage()); if (hp) hp.remove();
    hp = el('<div class="helper-pop"><div class="hb">' + txt + '</div><div class="hc">' + ART.char(P.helper, 'happy') + '</div></div>');
    Q.stage().appendChild(hp);
    Q.later(function () { if (hp.parentNode) hp.remove(); }, 5200);
    Q.Voice.say(u.stripTags(txt));
    if (R.hintFn) { try { R.hintFn(byButton ? 2 : 1); } catch (e) { } }
    Q.SFX.play('pop');
  }

  /* ---------- шаг ---------- */
  function renderStep(s, pos) {
    R.step = s; R.pos = pos;
    var old = R.st.res[pos];
    R.cur = { title: u.stripTags(s.title || s.text || s.type).slice(0, 90), skill: s.skill || null, n: 0, ft: 0, e: 0, h: 0, t: 0, done: false, wrongs: [], info: !!INFO[s.type], diag: !!s.diag };
    R.roundIdx = 0;
    R.ui.chip.textContent = STAGES[s.stage] || '';
    R.ui.hint.style.visibility = (INFO[s.type] || s.diag || s.noHint) ? 'hidden' : 'visible';
    R.ui.hint.classList.remove('glow');
    R.ui.screen.classList.toggle('small-prompt', !!s.smallPrompt);
    if (s.scene) { var bg = $('.scene-bg', R.ui.screen); bg.innerHTML = ART.scene(s.scene); }
    renderRound();
  }
  var INFO = { talk: 1, rules: 1, explore: 1, demo: 1, symachine: 1, brk: 1, text: 1, example: 1, extragate: 1, readaloud: 1, readtime: 1 };
  Q.INFO = INFO;

  function roundsOf(s) {
    if (s.gen) {
      R.gen = R.gen || {};
      if (!R.gen[R.pos]) { var lv0 = R.p.level || 2, cnt = typeof s.count === 'function' ? s.count(lv0) : (s.count || 4), arr = [], seen = {}, g = 0; while (arr.length < cnt && g++ < 200) { var rr0 = s.gen(lv0, arr.length); var key = JSON.stringify([rr0.sample, rr0.options, rr0.answer, rr0.text, rr0.say]); if (seen[key] && g < 150) continue; seen[key] = 1; arr.push(rr0); } R.gen[R.pos] = arr; }
      return R.gen[R.pos];
    }
    if (!s.rounds) return [null];
    var lv = R.p.level || 2;
    var rr = s.rounds.filter(function (r) { return !((r.minLevel && lv < r.minLevel) || (r.maxLevel && lv > r.maxLevel)); });
    return rr.length ? rr : [s.rounds[0]];
  }
  function renderRound() {
    var s = R.step, rounds = roundsOf(s);
    var r = R.override || rounds[R.roundIdx];
    var m = r ? Object.assign({}, s, r) : Object.assign({}, s);
    if (R.override) m.isAnalog = true;
    R.m = m; R.rerr = 0; R.exShown = false; R.cur.hintedRound = false; R.cur.roundDone = false; R.hintLevel = 0; R.hintFn = null; R.onKey = null;
    setGuide(guideName(s), m.mood || 'happy');
    setPrompt(m.text || '', m.say);
    var wrap = R.ui.wrap; wrap.innerHTML = '';
    var task;
    if (m.passage && P.passages[m.passage] && !m.noPassage) {
      var pd = P.passages[m.passage];
      var ps = el('<div class="passage"><h3>' + esc(pd.title || '') + '</h3>' + pd.text.split('\n').map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>');
      wrap.appendChild(ps);
    }
    task = el('<div class="task"></div>');
    wrap.appendChild(task);
    if (R.mastery && R.mastery.active) {
      var mDots = '';
      for (var md = 0; md < R.mastery.target; md++) mDots += '<i class="' + (md < R.mastery.streak ? 'done' : md === R.mastery.streak ? 'cur' : '') + '"></i>';
      var leftNeed = Math.max(1, R.mastery.target - R.mastery.streak);
      var pill = el('<div class="mastery-pill"><span class="mp-ico">🎯</span><span class="mp-txt">Закрепляем правило: ещё <b>' + leftNeed + '</b> ' + (leftNeed === 1 ? 'верный ответ' : 'верных ответа') + ' без ошибок</span><span class="mp-dots">' + mDots + '</span><button class="mp-rule" type="button">📖 Правило</button></div>');
      $('.mp-rule', pill).onclick = function () { Q.SFX.play('tick'); showExample(true); };
      task.appendChild(pill);
    }
    if (rounds.length > 1) {
      var rd = '<div class="rounds">'; for (var i = 0; i < rounds.length; i++) rd += '<i class="' + (i < R.roundIdx ? 'done' : i === R.roundIdx ? 'cur' : '') + '"></i>'; rd += '</div>';
      task.appendChild(el(rd));
    }
    var ctx = makeCtx(task, m, rounds.length);
    var fn = Q.T[m.type];
    if (!fn) { task.appendChild(el('<div>Нет механики ' + esc(m.type) + '</div>')); ctx.next(); return; }
    fn(m, ctx);
    Q.later(function () { speakPrompt(false); }, 250);
  }

  function makeCtx(task, m, nRounds) {
    var ctx = {
      root: task, m: m, level: R.p.level || 2,
      ok: function (target, msg) { roundOk(target, msg); },
      partial: function (target, msg) { Q.SFX.play('pop'); if (target) Q.sparkle(target, 8); if (msg !== false) react('ok', msg || u.pick(P.praiseShort || ['Да!', 'Верно!', 'Так!']), false); },
      bad: function (target, msg, wrongVal) { roundBad(target, msg, wrongVal); },
      diag: function (correct, item) { diagAnswer(correct, item); },
      setHint: function (fn) { R.hintFn = fn; },
      onKey: function (fn) { R.onKey = fn; },
      say: function (t) { Q.Voice.say(t); },
      prompt: function (html, sayText) { setPrompt(html, sayText); speakPrompt(false); },
      next: function (label) { showNext(label); },
      done: function () { stepComplete(); },
      later: Q.later, every: Q.every,
      clue: function (v) { addClue(v); },
      mark: function (k, v) { R.cur[k] = v; }
    };
    return ctx;
  }
  Q.react = react;

  function getFgosRule() {
    if (window.FGOS_RULES && typeof window.FGOS_RULES.forStep === 'function') {
      return window.FGOS_RULES.forStep(R.L, R.step, R.m);
    }
    return {
      title: (R.L && R.L.title) || 'Правило урока',
      standard: 'ФГОС НОО · Учебное правило',
      rule: (R.m && (R.m.simple || R.m.hint)) || 'Внимательно прочитай задание и проверь ответ.',
      steps: ['Прочитай условие задания спокойно и внимательно.', 'Примени правило урока.', 'Проверь выбранный ответ.'],
      example: ''
    };
  }
  function sameRoundData(a, b) {
    if (!a || !b) return false;
    return JSON.stringify([a.sample, a.options, a.answer, a.text, a.say, a._drillKey]) === JSON.stringify([b.sample, b.options, b.answer, b.text, b.say, b._drillKey]);
  }
  function pickSimilarRound(curM) {
    if (!R) return null;
    var s = R.step;
    if (s.gen) {
      var lv = R.p.level || 2, nr = s.gen(lv, 99), g = 0;
      while (g++ < 20 && sameRoundData(nr, curM)) nr = s.gen(lv, 99);
      return nr;
    }
    if (curM && curM.analog) {
      var list = [].concat(curM.analog);
      R.anIdx = ((R.anIdx || 0) + 1) % list.length;
      return list[R.anIdx];
    }
    var rr = roundsOf(s);
    if (rr.length > 1 && rr[0]) {
      var cand = rr.filter(function (x, i) { return !sameRoundData(x, curM) && i !== R.roundIdx; });
      if (!cand.length) cand = rr.filter(function (x) { return !sameRoundData(x, curM); });
      if (cand.length) return cand[Math.floor(Math.random() * cand.length)];
    }
    if (window.FGOS_RULES && typeof window.FGOS_RULES.makeAnalog === 'function') {
      var drill = window.FGOS_RULES.makeAnalog(R.L, s, curM, R.p.level || 2, R._lastDrillKey);
      if (drill) { R._lastDrillKey = drill._drillKey || null; return drill; }
    }
    return null;
  }
  function showInlineRuleBanner(rule, hintMsg) {
    if (!R || !R.ui || !R.ui.wrap) return;
    var task = $('.task', R.ui.wrap);
    if (!task) return;
    var old = $('.rule-banner', task); if (old) old.remove();
    var b = el('<div class="rule-banner"><div class="rb-body"><div class="rb-tag">📘 Правило по учебнику (ФГОС)</div><div class="rb-txt">' + esc(rule.rule) + (hintMsg ? ' <span class="rb-hint">' + hintMsg + '</span>' : '') + '</div></div><button class="rb-btn" type="button">📖 Подробный разбор</button></div>');
    $('.rb-btn', b).onclick = function () { Q.SFX.play('tick'); b.remove(); showExample(true); };
    task.appendChild(b);
  }

  function roundOk(target, msg) {
    if (!R || R.cur.roundDone) return;
    R.cur.roundDone = true;
    var rb = $('.rule-banner', Q.stage()); if (rb) rb.remove();
    var clean = R.rerr === 0 && !R.cur.hintedRound;
    R.cur.n++; if (clean) { R.cur.ft++; R.p.streak = (R.p.streak || 0) + 1; R.p.bestStreak = Math.max(R.p.bestStreak || 0, R.p.streak); } else R.p.streak = 0;
    Q.SFX.play('ok'); if (target) Q.sparkle(target);

    /* Режим закрепления правила (Mastery Loop): пока ребёнок не даст 2 верных ответа подряд без ошибок */
    if (R.mastery && R.mastery.active && !R.cur.info && !R.cur.diag) {
      R.mastery.practiced++;
      R.cur.masteryRounds = (R.cur.masteryRounds || 0) + 1;
      if (clean) R.mastery.streak++;
      else R.mastery.streak = 0;

      if (R.mastery.streak < R.mastery.target) {
        var left = R.mastery.target - R.mastery.streak;
        var nextSim = pickSimilarRound(R.m);
        var praiseText = clean
          ? 'Молодец! Верно! Давай решим ещё ' + (left === 1 ? 'одно похожее задание' : left + ' похожих задания') + ', чтобы правило точно запомнилось.'
          : 'Верно! А теперь попробуй решить похожее задание самостоятельно, без ошибок.';
        react('ok', praiseText);
        Q.later(function () {
          R.cur.roundDone = false;
          R.override = nextSim;
          R.cur.analog = (R.cur.analog || 0) + 1;
          renderRound();
        }, Math.max(R.m.okDelay || 1300, 1500));
        return;
      } else {
        R.mastery = null;
        R.cur.mastered = true;
        react('ok', 'Отлично! Правило полностью освоено — похожие задания решены без ошибок!');
        var roundsDone = roundsOf(R.step);
        Q.later(function () {
          R.cur.roundDone = false; R.override = null;
          if (R.roundIdx < roundsDone.length - 1) { R.roundIdx++; renderRound(); }
          else stepComplete();
        }, Math.max(R.m.okDelay || 1300, 1700));
        return;
      }
    }

    react('ok', msg || u.pick(P.praise));
    var rounds = roundsOf(R.step);
    Q.later(function () {
      R.cur.roundDone = false; R.override = null;
      if (R.roundIdx < rounds.length - 1) { R.roundIdx++; renderRound(); }
      else stepComplete();
    }, R.m.okDelay || 1300);
  }

  function roundBad(target, msg, wrongVal) {
    if (!R) return;
    R.rerr++; R.cur.e++; R.p.streak = 0;
    if (wrongVal != null && R.cur.wrongs.length < 12) R.cur.wrongs.push(String(wrongVal));
    Q.SFX.play('bad');
    if (target) { target.classList.remove('wrongtry'); void target.offsetWidth; target.classList.add('wrongtry'); }

    /* Активируем режим закрепления правила при любой ошибке в учебном задании */
    if (!R.cur.info && !R.cur.diag) {
      if (!R.mastery) R.mastery = { active: true, streak: 0, target: 2, practiced: 0 };
      else R.mastery.streak = 0;
    }

    var tries = R.rerr;
    var rule = getFgosRule();
    var text;
    if (tries === 1) {
      var hintPart = R.m.hint || rule.steps[0] || 'Посмотри на правило ниже.';
      text = (msg ? msg + ' ' : 'Не спеши, давай разберёмся по правилу. ') + hintPart;
      react('bad', text);
      showInlineRuleBanner(rule, R.m.hint || '');
      if (R.hintFn) { R.hintLevel++; try { R.hintFn(1); } catch (e) { } }
    } else {
      text = 'Давай спокойно разберём это правило по учебнику (ФГОС) и потренируемся на похожих заданиях.';
      react('bad', text, false);
      if (R.hintFn) { R.hintLevel++; try { R.hintFn(2); } catch (e) { } }
      if (!R.exShown) { R.exShown = true; Q.later(function () { showExample(false); }, 450); }
    }
    R.ui.hint.classList.add('glow');
    Q.later(function () { if (R && !R.cur.roundDone) { setGuide(guideName(R.step), 'happy'); } }, 2200);
  }
  /* структурированный разбор правила по ФГОС + переход к похожим заданиям */
  function answerText(m) {
    try {
      if (m.answer != null) return [].concat(m.answer)[0];
      if (m.options && typeof m.a === 'number') return u.stripTags(Q.optHtml(m.options[m.a])) || String(Q.optVal(m.options[m.a]));
      if (m.target) return m.target.map(function (x) { return Q.optVal(x); }).join(m.joiner != null ? m.joiner : ' ');
    } catch (e) { }
    return '';
  }
  function showExample(manual) {
    if (!R || R.cur.roundDone) return;
    var m = R.m;
    if (!manual) R.cur.ex = (R.cur.ex || 0) + 1;
    if (!R.cur.info && !R.cur.diag && !manual) {
      if (!R.mastery) R.mastery = { active: true, streak: 0, target: 2, practiced: 0 };
      else R.mastery.streak = 0;
    }
    if (R.hintFn && !manual) { try { R.hintFn(2); } catch (e) { } }
    var rule = getFgosRule();
    var at = answerText(m);
    var taskExplain = m.explain || (at ? 'Правильный ответ в этом задании: <b>' + esc(at) + '</b>.' : 'Посмотри: верное решение подсвечено.');
    var stepsHtml = (rule.steps || []).slice(0, 3).map(function (st, idx) {
      return '<li><span>' + (idx + 1) + '</span><div>' + esc(st) + '</div></li>';
    }).join('');
    var old = $('.excard', Q.stage()); if (old) old.remove();
    var nextSim = pickSimilarRound(m);
    var ctaLabel = manual
      ? 'Понятно! Вернуться к заданию'
      : (nextSim ? 'Понятно! Закреплю на похожем задании' : 'Понятно! Попробую решить сам');
    var card = el(
      '<div class="excard fgos-card">' +
        '<div class="exch">' + ART.char(P.helper, 'think') + '</div>' +
        '<div class="exbody">' +
          '<div class="exhead">' +
            '<span class="fgos-badge">' + esc(rule.standard || 'ФГОС НОО') + '</span>' +
            '<div class="exh">' + ART.icon('lamp') + esc(rule.title || 'Разбор правила') + '</div>' +
          '</div>' +
          '<div class="fgos-grid">' +
            '<div class="fgos-box rule-box"><div class="fb-lbl">📘 Правило из учебника</div><div class="fb-txt">' + esc(rule.rule) + '</div></div>' +
            (stepsHtml ? '<div class="fgos-box steps-box"><div class="fb-lbl">🧭 Как рассуждать по шагам</div><ol class="fgos-steps">' + stepsHtml + '</ol></div>' : '') +
          '</div>' +
          '<div class="fgos-explain"><div class="fb-lbl">💡 Разбор этого задания</div><div class="ext">' + taskExplain + (rule.example ? ' <span class="fgos-ex-sample">Образец: ' + rule.example + '</span>' : '') + '</div></div>' +
          '<div class="fgos-actions">' +
            '<button class="btn green ex-go" type="button">' + ctaLabel + ' ' + ART.icon('next') + '</button>' +
            '<button class="btn white ex-say" type="button">' + ART.icon('speaker') + 'Послушать правило</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    Q.stage().appendChild(card);
    var voiceScript = 'Разбор правила: ' + rule.title + '. ' + rule.rule + ' ' +
      (rule.steps && rule.steps.length ? 'Как рассуждать: ' + rule.steps.map(function (st, i) { return 'Шаг ' + (i + 1) + ': ' + st; }).join(' ') + ' ' : '') +
      u.stripTags(taskExplain) + (manual ? '' : ' А теперь давай закрепим правило на похожих заданиях.');
    Q.Voice.say(voiceScript);
    $('.ex-say', card).onclick = function () { Q.SFX.play('tick'); Q.Voice.say(voiceScript); };
    $('.ex-go', card).onclick = function () {
      Q.SFX.play('tick'); card.remove(); Q.Voice.stop();
      if (!R) return;
      if (manual) return;
      R.override = nextSim;
      R.cur.analog = (R.cur.analog || 0) + 1;
      R.exShown = false;
      renderRound();
      react('happy', R.override
        ? 'А теперь похожее задание по этому же правилу. Реши его без ошибок!'
        : 'Теперь выполни задание самостоятельно, опираясь на правило.');
    };
  }
  function diagAnswer(correct, item) {
    if (!R || R.cur.roundDone) return;
    R.cur.roundDone = true;
    R.cur.n++; if (correct) R.cur.ft++;
    var d = R.p.diag[R.step.skill] = R.p.diag[R.step.skill] || { n: 0, ok: 0, items: [] };
    if (R.roundIdx === 0) { d.n = 0; d.ok = 0; d.items = []; }
    d.n++; if (correct) d.ok++; d.items.push((item || '') + (correct ? ' ✓' : ' —'));
    Q.SFX.play('pop');
    react('ok', u.pick(['Спасибо!', 'Хорошо!', 'Идём дальше!', 'Отлично, следующая!']), false);
    var rounds = roundsOf(R.step);
    Q.later(function () { if (R.roundIdx < rounds.length - 1) { R.roundIdx++; renderRound(); } else stepComplete(); }, 700);
  }
  function addClue(v) { R.st.clues = R.st.clues || []; R.st.clues.push(v); renderClues(); Q.save(); }

  function showNext(label) {
    var old = $('.nextbar', Q.stage()); if (old) old.remove();
    var b = el('<div class="nextbar"><button class="btn green big">' + esc(label || 'Дальше') + ' ' + ART.icon('next') + '</button></div>');
    b.firstChild.onclick = function () { Q.SFX.play('tick'); b.remove(); stepComplete(); };
    Q.stage().appendChild(b);
  }

  function stepComplete() {
    if (!R) return;
    var s = R.step, c = R.cur;
    c.done = true; c.when = Date.now();
    delete c.roundDone; delete c.hintedRound;
    var prev = R.st.res[R.pos];
    var firstTime = !prev || !prev.done;
    R.st.res[R.pos] = c;
    var tid = R.L.id + ':' + (s.id || ('s' + R.pos));
    R.p.awarded = R.p.awarded || {};
    if (!c.info && !c.diag && !R.p.awarded[tid]) {
      R.p.awarded[tid] = Date.now();
      R.p.stars += 1; R.st.stars += 1; Q.flyStar(R.ui.wrap);
      if (c.e >= 2) R.p.persist = (R.p.persist || 0) + 1;
      R.ui.stars.textContent = R.p.stars;
    }
    if (s.clue != null && firstTime && (!R.st.clues || R.st.clues.length < (R.L.notebook || 0))) addClue(s.clue);
    if (s.computeLevel) computeLevel();
    Q.save();
    var delay = c.info ? 50 : 500;
    Q.later(function () { go(R.pos + 1, 1); }, delay);
  }
  function computeLevel() {
    var p = R.p; if (p.levelLocked) return;
    var n = 0, ok = 0; Object.keys(p.diag || {}).forEach(function (k) { n += p.diag[k].n; ok += p.diag[k].ok; });
    if (!n) return;
    var r = ok / n; p.level = r >= .85 ? 3 : r >= .45 ? 2 : 1;
  }

  Q.finishLesson = function () { if (R) { clearStepTimers(); finish(); } };
  Q.markMandatory = function () { if (R) { R.st.mandatoryDone = true; R.st.everDone = R.st.everDone || false; Q.save(); } };
  /* ---------- завершение занятия ---------- */
  function finish() {
    var p = R.p, st = R.st, L = R.L;
    st.status = 'done'; st.everDone = true; st.mandatoryDone = true; st.finished = Date.now(); st.firstRate = Q.lessonRate(st.res); st.pos = 0;
    var newColl = !p.collection[L.id]; p.collection[L.id] = Date.now();
    var gotLessonMedal = Q.awardMedal(p, 'L_' + L.id);
    var extra = Q.checkMedals(p, st);
    Q.save();
    var tasks = 0; Object.keys(st.res).forEach(function (k) { if (!st.res[k].info && !st.res[k].diag) tasks++; });
    var sk = Q.skillStats(st.res);
    var good = [], rep = [];
    Object.keys(sk).forEach(function (k) { var o = sk[k]; if (!o.n) return; var r = o.ft / o.n; var nm = P.skillsKid[k] || P.skills[k]; if (!nm) return; if (r >= .75) good.push(nm); else if (r < .5) rep.push(nm); });
    var medalsNew = (gotLessonMedal ? ['L_' + L.id] : []).concat(extra);
    var defs = Q.medalDefs();
    R.ui.wrap.innerHTML = ''; var oldNb = $('.nextbar', Q.stage()); if (oldNb) oldNb.remove();
    var wrap = el('<div class="endscreen"></div>');
    var mdH = medalsNew.map(function (id) { var d = defs.filter(function (x) { return x.id === id; })[0]; return d ? '<div style="width:96px;text-align:center;font-size:15px;font-weight:800"><div style="width:90px;height:90px">' + ART.medal(d.c, d.i, true) + '</div>' + esc(d.t) + '</div>' : ''; }).join('');
    var card = el('<div class="endcard"><div class="lc"><div class="ch">' + ART.char(L.char || P.guide, 'cheer') + '</div><div class="award">' + ART.gem(L.reward.c, true) + '</div><div style="font-size:24px;font-weight:900;text-align:center">' + esc(L.reward.t) + '</div></div>' +
      '<div class="rc"><h2>' + esc(L.endTitle || 'Занятие пройдено!') + '</h2>' +
      '<div class="stat"><div class="s" style="color:#FFC531">' + ART.icon('star') + '<span style="color:#2B2140"><b>' + st.stars + '</b><br>звёзд</span></div><div class="s" style="color:#3FD0B4">' + ART.icon('check') + '<span style="color:#2B2140"><b>' + tasks + '</b><br>заданий</span></div><div class="s" style="color:#5B6CFF">' + ART.icon('book') + '<span style="color:#2B2140;font-size:20px">' + esc((L.topics || []).join(', ')) + '</span></div></div>' +
      (good.length ? '<div class="lst"><h4><span style="color:#22B07D">' + ART.icon('check') + '</span>У тебя хорошо получается:</h4><ul>' + good.slice(0, 4).map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' : '<div class="lst"><h4><span style="color:#22B07D">' + ART.icon('check') + '</span>Ты старался и дошёл до конца!</h4></div>') +
      (rep.length ? '<div class="lst rep"><h4><span style="color:#E89B12">' + ART.icon('refresh') + '</span>Стоит потренироваться ещё:</h4><ul>' + rep.slice(0, 3).map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' : '') +
      (mdH ? '<div style="display:flex;gap:14px;align-items:center"><b style="font-size:24px">Новые медали:</b>' + mdH + '</div>' : '') +
      '<div class="ebtns" style="display:flex;gap:18px;margin-top:6px"></div></div></div>');
    var eb = $('.ebtns', card);
    var bMap = el('<button class="btn big">' + ART.icon('map') + 'На карту</button>'); bMap.onclick = function () { Q.showHome(); };
    eb.appendChild(bMap);
    var nextL = P.lessons[R.idx + 1];
    if (nextL && nextL.ready !== false && !P.legacy) {
      var bN = el('<button class="btn big blue">' + ART.icon('next') + 'Следующий урок</button>');
      var nidx = R.idx + 1; bN.onclick = function () { Q.startLesson(nidx, 'restart'); };
      eb.appendChild(bN);
    }
    if (P.diploma && R.idx === P.lessons.length - 1) {
      var bD = el('<button class="btn big blue">' + ART.icon('trophy') + 'Мой диплом</button>');
      bD.onclick = function () { Q.download('Диплом_' + p.name.replace(/[\\/:*?"<>|]+/g, '_') + '.html', Q.diplomaHtml(p)); Q.toast('Диплом сохранён в папку «Загрузки»', 3500); };
      eb.appendChild(bD);
    }
    wrap.appendChild(card);
    Q.stopLesson();
    Q.stage().appendChild(wrap);
    Q.SFX.play('win'); Q.confetti(90);
    Q.Voice.say((L.endSay || 'Ура! Занятие пройдено!') + ' Ты собрал ' + st.stars + ' звёзд и получил награду: ' + L.reward.t + '.');
  }
})();
