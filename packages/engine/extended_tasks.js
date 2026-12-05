/* Новые механики платформы: работа в тетради, разбор примера, чтение вслух, развилка «дополнительные задания». */
(function () {
  'use strict';
  var P = window.PROGRAM, ART = window.ART, Q = window.Q, u = Q.u, T = Q.T = Q.T || {};
  var el = u.el, $ = u.$, $$ = u.$$, esc = u.esc;

  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var ORD = ['', 'первое', 'второе', 'третье', 'четвёртое', 'пятое', 'шестое', 'седьмое', 'восьмое', 'девятое', 'десятое', 'одиннадцатое', 'двенадцатое', 'тринадцатое', 'четырнадцатое', 'пятнадцатое', 'шестнадцатое', 'семнадцатое', 'восемнадцатое', 'девятнадцатое', 'двадцатое'];
  function ordWord(n) { if (n <= 20) return ORD[n]; if (n === 30) return 'тридцатое'; var t = n < 30 ? 'двадцать ' : 'тридцать '; return t + ORD[n % 10]; }
  Q.dateWords = function (d) { d = d || new Date(); var w = ordWord(d.getDate()) + ' ' + MONTHS[d.getMonth()]; return w.charAt(0).toUpperCase() + w.slice(1); };
  Q.dateDigits = function (d) { d = d || new Date(); function z(n) { return (n < 10 ? '0' : '') + n; } return z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear(); };

  /* ================= РАБОТА В ТЕТРАДИ =================
     m.paper: 'line' (линейка) | 'cell' (клетка); m.head: 'date-words' | 'date-digits' | 'none'
     m.title: тема (строка в тетради), m.lines: образец того, что записать (html), m.steps: пошаговая инструкция,
     m.check: пункты самопроверки, m.minSec: сколько секунд нужно писать до кнопки «Готово». */
  T.notebook = function (m, ctx) {
    var box = ctx.root; box.classList.add('nb-task');
    var paper = m.paper || 'line';
    var head = '';
    if (m.head === 'date-words') head = Q.dateWords();
    else if (m.head === 'date-digits') head = Q.dateDigits();
    var steps = m.steps || [];
    if (!steps.length) {
      steps.push('Открой тетрадь на чистой строке.');
      if (head) steps.push('Запиши дату: <b>' + esc(head) + '</b>.');
      if (m.work) steps.push('Ниже по центру: <b>' + esc(m.work) + '</b>.');
      steps.push(m.task || 'Спиши образец аккуратно.');
    }
    var page = '<div class="nbpage ' + paper + '">' +
      (head ? '<div class="nbl head">' + esc(head) + '</div>' : '') +
      (m.work ? '<div class="nbl head">' + esc(m.work) + '</div>' : '') +
      (m.lines || []).map(function (l) { return '<div class="nbl">' + l + '</div>'; }).join('') + '</div>';
    var wrap = el('<div class="nbwrap"><div class="nbleft"><div class="nbcap">' + ART.icon('notebook') + 'Образец</div>' + page + '</div>' +
      '<div class="nbright"><ol class="nbsteps">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div class="nbnote">' + ART.icon('pencil') + '<span>Пиши не торопясь. Когда закончишь, нажми «Готово».</span></div>' +
      '<button class="btn green big nbdone" disabled>' + ART.icon('check') + '<span>Готово</span></button></div></div>');
    box.appendChild(wrap);
    var btn = $('.nbdone', wrap), lab = $('span', btn);
    var min = Math.round((m.minSec != null ? m.minSec : 45) * (window.__FAST ? 0.01 : 1)), left = min;
    function tick() { if (left > 0) { lab.textContent = 'Готово (через ' + left + ' с)'; btn.setAttribute('disabled', ''); } else { lab.textContent = 'Готово'; btn.removeAttribute('disabled'); } }
    tick();
    var iv = ctx.every(function () { left--; tick(); if (left <= 0) clearInterval(iv); }, 1000);
    btn.onclick = function () {
      if (left > 0) return;
      Q.SFX.play('pop');
      selfCheck();
    };
    function selfCheck() {
      var items = m.check || ['Я записал(а) всё, что в образце.', 'Буквы и цифры стоят на строке, ровно.', 'Я сравнил(а) свою запись с образцом и исправил(а) ошибки.'];
      var right = $('.nbright', wrap);
      right.innerHTML = '<div class="nbcheckh">' + ART.icon('eye') + 'Проверь себя по образцу</div>';
      var list = el('<div class="nbchecks"></div>');
      var need = items.length;
      items.forEach(function (t) {
        var b = el('<button class="nbchk"><span class="bx">' + ART.icon('check') + '</span><span>' + t + '</span></button>');
        b.onclick = function () { if (b.classList.contains('on')) return; b.classList.add('on'); Q.SFX.play('tick'); Q.Voice.say(u.stripTags(t)); need--; if (need === 0) fin.removeAttribute('disabled'); };
        list.appendChild(b);
      });
      right.appendChild(list);
      right.appendChild(el('<div class="nbnote small">Программа не видит тетрадь. Работу проверит учитель.</div>'));
      var fin = el('<button class="btn green big" disabled>' + ART.icon('next') + 'Проверено, дальше</button>');
      fin.onclick = function () { if (fin.hasAttribute('disabled')) return; ctx.mark('nb', 'выполнено, самопроверка'); ctx.done(); };
      right.appendChild(fin);
      ctx.prompt('Проверь себя! Сравни запись с образцом и нажми на каждую строчку, когда проверишь.');
    }
  };

  /* ================= РАЗБОР ПРИМЕРА (по шагам) =================
     m.lines: [{t: html, say: текст}], m.pic: картинка рядом, m.board: true — вид «доски» */
  T.example = function (m, ctx) {
    var box = ctx.root;
    var wrap = el('<div class="exwrap' + (m.board ? ' board' : '') + '">' + (m.pic ? '<div class="expic">' + (m.pic.indexOf('<') === 0 ? m.pic : ART.pic(m.pic)) + '</div>' : '') + '<div class="exlines"></div></div>');
    var lines = $('.exlines', wrap);
    box.appendChild(wrap);
    var i = 0, items = m.lines || [];
    var ctrl = el('<div class="row"><button class="btn white">' + ART.icon('refresh') + 'Ещё раз</button></div>');
    function show() {
      if (i >= items.length) { ctx.next(m.btn || 'Понятно!'); return; }
      var it = items[i++];
      var d = el('<div class="exline">' + (it.t || it) + '</div>');
      lines.appendChild(d);
      d.scrollIntoView && d.scrollIntoView({ block: 'nearest' });
      Q.Voice.say(it.say || u.stripTags(it.t || it), function () { ctx.later(show, 450); });
      if (!Q.Voice.ok || !Q.DB().settings.sound) ctx.later(show, 1600);
    }
    $('button', ctrl).onclick = function () { Q.SFX.play('tick'); lines.innerHTML = ''; i = 0; var nb = $('.nextbar', Q.stage()); if (nb) nb.remove(); show(); };
    box.appendChild(ctrl);
    ctx.later(show, 400);
    // запасной вариант: если голос молчит, кнопка «Дальше» появится сама
    ctx.later(function () { if (!$('.nextbar', Q.stage())) { while (i < items.length) { var it = items[i++]; lines.appendChild(el('<div class="exline">' + (it.t || it) + '</div>')); } ctx.next(m.btn || 'Понятно!'); } }, 4000 + items.length * 4500);
  };

  /* ================= ЧИТАЮ ВСЛУХ И ПРОВЕРЯЮ СЕБЯ =================
     Ребёнок сначала читает сам, потом нажимает карточку и слышит правильное чтение. */
  T.readaloud = function (m, ctx) {
    var box = ctx.root;
    var row = el('<div class="ralist' + (m.big ? ' big' : '') + '"></div>');
    var need = m.items.length;
    m.items.forEach(function (it) {
      var o = typeof it === 'string' ? { t: it } : it;
      var b = el('<button class="racard' + (o.t.length > 6 ? ' long' : '') + '">' + esc(o.t) + (o.pic ? '<span class="rapic">' + ART.pic(o.pic) + '</span>' : '') + '<span class="tick">' + ART.icon('check') + '</span></button>');
      b.onclick = function () {
        Q.SFX.play('pop');
        Q.Voice.say(o.say || o.t.toLowerCase());
        if (!b.classList.contains('seen')) { b.classList.add('seen'); need--; if (need === 0) ctx.next(m.btn || 'Я прочитал(а) всё'); }
      };
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(el('<div class="ranote">' + ART.icon('eye') + 'Сначала прочитай сам вслух. Потом нажми и проверь себя.</div>'));
  };


  /* ================= ПРОВЕРКА ЧТЕНИЯ ВСЛУХ (секундомер) =================
     Ребёнок читает текст вслух; учитель или ребёнок нажимает «Начать» и «Закончил». Программа считает слова в минуту. */
  T.readtime = function (m, ctx) {
    var box = ctx.root;
    var pd = P.passages[m.key];
    var words = u.stripTags(pd.text).split(/\s+/).filter(function (w) { return /[А-Яа-яЁё0-9]/.test(w); }).length;
    var pt = el('<div class="ptext rtext" style="font-size:' + (m.fs || 28) + 'px"><h3>' + esc(pd.title) + '</h3>' + pd.text.split('\n').map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>');
    var row = el('<div class="row"></div>');
    var b = el('<button class="btn green big">' + ART.icon('play') + 'Начать чтение</button>');
    var tm = el('<div class="rtimer">0:00</div>');
    var t0 = 0, iv = null;
    pt.style.filter = 'blur(7px)';
    b.onclick = function () {
      if (!t0) { t0 = Date.now(); pt.style.filter = ''; b.innerHTML = ART.icon('check') + 'Я дочитал(а)'; b.classList.remove('green'); b.classList.add('blue'); iv = ctx.every(function () { var s = Math.round((Date.now() - t0) / 1000); tm.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }, 500); Q.SFX.play('tick'); return; }
      clearInterval(iv);
      var sec = Math.max(1, (Date.now() - t0) / 1000), wpm = Math.round(words / (sec / 60));
      ctx.mark('wpm', wpm); ctx.mark('readSec', Math.round(sec)); ctx.mark('words', words);
      b.remove();
      row.appendChild(el('<div class="rres">Слов в тексте: <b>' + words + '</b>. Время: <b>' + Math.round(sec) + ' с</b>. Скорость: <b>' + wpm + ' слов в минуту</b>.</div>'));
      ctx.prompt('Отлично! Результат запишется для учителя. Теперь ответим на вопросы по тексту.');
      ctx.next('Дальше');
    };
    row.appendChild(b); row.appendChild(tm);
    box.appendChild(pt); box.appendChild(row);
  };

  /* ================= РАЗВИЛКА: ДОПОЛНИТЕЛЬНЫЕ ЗАДАНИЯ ================= */
  T.extragate = function (m, ctx) {
    var box = ctx.root;
    Q.markMandatory();
    var w = el('<div class="gate"><div class="gch">' + ART.pic('zvezda') + '</div><div class="gt"><b>Обязательная часть урока пройдена!</b><br>Следующий урок уже открыт. Хочешь решить ещё задания посложнее?</div><div class="row"></div></div>');
    var r = $('.row', w);
    var b1 = el('<button class="btn big blue">' + ART.icon('puzzle') + 'Да, ещё задания!</button>');
    var b2 = el('<button class="btn big green">' + ART.icon('check') + 'Завершить урок</button>');
    b1.onclick = function () { Q.SFX.play('tick'); ctx.done(); };
    b2.onclick = function () { Q.SFX.play('tick'); Q.finishLesson(); };
    r.appendChild(b1); r.appendChild(b2);
    box.appendChild(w);
  };

})();
