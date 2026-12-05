/* Помощники для описания уроков: типовые шаги, случайные числа, варианты ответов. */
(function () {
  var ART = window.ART, Q = window.Q;
  var H = window.H = {};
  H.ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  H.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  H.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // варианты-числа: правильный ответ + соседние неправильные, без повторов
  H.numOpts = function (ans, n, lo, hi, spread) {
    var set = [ans], g = 0; spread = spread || 3; lo = lo == null ? 0 : lo; hi = hi == null ? 100 : hi;
    while (set.length < (n || 4) && g++ < 200) { var v = ans + H.ri(-spread, spread); if (v >= lo && v <= hi && set.indexOf(v) < 0) set.push(v); }
    while (set.length < (n || 4)) { var w = H.ri(lo, hi); if (set.indexOf(w) < 0) set.push(w); }
    var opts = H.shuffle(set).map(String);
    return { options: opts, a: opts.indexOf(String(ans)) };
  };
  H.ch = function (ans, wrong) { var o = H.shuffle([ans].concat(wrong)); return { options: o, a: o.indexOf(ans) }; };
  H.objs = function (pic, n, opt) { return Q.objs(pic, n, opt); };
  H.person = function (k, name) { return { html: ART.kid(window.PEOPLE[k], { noBg: true }), v: name || k, say: name || k, kind: 'person' }; };

  /* ---- типовые шаги урока ---- */
  H.hello = function (text, say, ill) { return { type: 'talk', stage: 'hello', mood: 'cheer', ill: ill || 'zvezda', text: text, say: say, btn: 'Начинаем!' }; };
  H.story = function (text, ill, say, points) { return { type: 'talk', stage: 'story', ill: ill, text: text, say: say, points: points }; };
  H.topic = function (topic, points, say) { return { type: 'talk', stage: 'topic', ill: 'kniga', text: 'Тема урока: <b>' + topic + '</b>', say: say || ('Тема урока: ' + topic + '. Вот что мы сегодня сделаем.'), points: points }; };
  H.explain = function (text, points, ill, say) { return { type: 'talk', stage: 'explain', ill: ill, text: text, points: points, say: say }; };
  H.example = function (title, lines, opt) { return Object.assign({ type: 'example', stage: 'example', title: title, text: 'Разбор примера: ' + title, lines: lines }, opt || {}); };
  H.nb = function (o) {
    var steps = (o.steps || []).map(function (x) { return String(x).replace(/<[^>]+>/g, ''); });
    return Object.assign({ type: 'notebook', stage: 'notebook', title: 'Работа в тетради', text: 'Работа в тетради. ' + (o.intro || 'Открой тетрадь и выполни задание.'),
      say: 'Работа в тетради. ' + (o.introSay || o.intro || 'Открой тетрадь и выполни задание по шагам.') + ' ' + steps.map(function (x, i) { return 'Шаг ' + (i + 1) + '. ' + x; }).join(' ') + ' Когда закончишь, нажми «Готово».' }, o);
  };
  H.brk = function (moves) { return { type: 'brk', stage: 'break', text: 'Физминутка! Встань и повторяй за мной.', moves: moves || ['Потянись вверх, как высокое дерево', 'Наклонись вправо и влево', 'Пошагай на месте', 'Сядь прямо и улыбнись!'] }; };
  H.summary = function (points, text) { return { type: 'talk', stage: 'summary', mood: 'cheer', ill: 'zvezda', text: text || 'Итог урока. Сегодня ты узнал(а):', say: (text || 'Итог урока. Сегодня ты узнал или узнала:') + ' ' + points.map(function (p) { return (p.t || p).replace(/<[^>]+>/g, ''); }).join('. '), points: points.map(function (p) { return typeof p === 'string' ? { icon: 'check', color: '#22B07D', t: p } : p; }), btn: 'Дальше' }; };
  H.gate = function () { return { type: 'extragate', stage: 'extra', title: 'Дополнительные задания', text: 'Ты справился(ась) с обязательной частью! Хочешь ещё задания?' }; };
  H.MOVES = [
    ['Потянись вверх, как высокое дерево', 'Покрути головой: вправо — влево', 'Поморгай глазками пять раз', 'Сядь прямо и улыбнись!'],
    ['Встань и пошагай на месте', 'Похлопай в ладоши три раза', 'Покажи руками большой круг', 'Сядь ровно, спина прямая'],
    ['Присядь два раза', 'Подними плечи вверх и опусти', 'Посмотри далеко в окно', 'Закрой глаза и сосчитай до пяти'],
    ['Помаши руками, как птица крыльями', 'Покрути кистями рук', 'Попрыгай на месте тихо-тихо', 'Глубоко вдохни и выдохни']
  ];
})();
