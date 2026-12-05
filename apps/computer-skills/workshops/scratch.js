(() => {
  const events = { flag: '⚑ Когда флаг нажат', right: 'Когда нажата →', left: 'Когда нажата ←',
    touch: 'Если касается звезды', win: 'Если счёт ≥ цели' };
  const blocks = {
    setX: ['Установить x в', -40, 'motion'], move: ['Изменить x на', 10, 'motion'],
    reset: ['Задать счёт', 0, 'variable'], add: ['Изменить счёт на', 1, 'variable'],
    star: ['Перенести звезду', null, 'motion'], say: ['Сказать «Победа!»', null, 'looks'], stop: ['Остановить всё', null, 'control']
  };
  const command = (type, n = blocks[type][1]) => ({ type, n });
  const scene = () => ({ x: 0, star: 20, score: 0, running: false, speech: '' });
  function run(list, state) {
    for (const { type, n } of list) {
      if (!state.running) break;
      switch (type) {
        case 'setX': state.x = n; break;
        case 'move': state.x += n; break;
        case 'reset': state.score = n; break;
        case 'add': state.score += n; break;
        case 'star': state.star = state.x >= 0 ? -20 : 20; break;
        case 'say': state.speech = 'Победа!'; break;
        case 'stop': state.running = false; break;
      }
      state.x = Math.min(110, Math.max(-110, state.x));
    }
  }
  // With no time-based blocks, these predicates only change on flag or key events.
  function trigger(model, state, event, scoring) {
    if (event === 'flag') Object.assign(state, { running: true, speech: '', star: 20 });
    if (!state.running) return;
    run(model.scripts[event], state);
    if (scoring && state.x === state.star) run(model.scripts.touch, state);
    if (scoring && state.score >= model.goal) run(model.scripts.win, state);
  }
  function movement(model, full) {
    const s = scene();
    s.x = 70;
    trigger(model, s, 'flag', false);
    if (s.x !== -40) return 'Проверьте событие флага. Даже из x = 70 герой должен вернуться в x = −40.';
    if (!full) return;
    for (const [event, x] of [['right', -30], ['right', -20], ['left', -30], ['flag', -40]]) {
      trigger(model, s, event, false);
      if (s.x !== x) return 'Проверьте оба события клавиш. Герой должен сдвигаться каждый раз и возвращаться на старт по флагу.';
    }
  }
  function scoreCheck(model, level) {
    const s = scene();
    s.x = 40; s.score = 8;
    trigger(model, s, 'flag', true);
    if (s.score !== 0 || s.x !== 0 || !s.running) return 'Проверьте сценарий флага. Он должен вернуть героя в x = 0 и обнулить прежний счёт.';
    if (level === 1) return;
    for (let target = 1; target <= (level === 2 ? 2 : 5); target++) {
      const star = s.star;
      for (let tick = 0; tick < 25 && s.x !== star; tick++) {
        const previous = s.score;
        trigger(model, s, s.x < star ? 'right' : 'left', true);
        if (s.x !== star && s.score !== previous) return 'Очко должно начисляться только при касании звезды.';
      }
      if (s.x !== star || s.score !== target || s.star === s.x) return 'При каждом касании начислите ровно одно очко и перенесите звезду.';
      if (target < 5 && (!s.running || s.speech)) return 'Победа и остановка должны происходить только при пяти очках.';
    }
    if (level === 3 && (model.goal !== 5 || s.running || s.speech !== 'Победа!')) return 'При пяти очках сначала покажите «Победа!», затем остановите все сценарии.';
  }
  const moveSteps = [
    { title: 'Задайте старт', task: 'Соберите сценарий зелёного флага. При каждом запуске герой должен оказываться в точке x = −40.',
      hint: 'Выберите событие флага и добавьте из палитры «Установить x в». Число внутри блока можно менять.', check: m => movement(m, false) },
    { title: 'Подключите стрелки', task: 'Соберите два сценария. Стрелка вправо должна прибавлять 10 к x, стрелка влево — вычитать 10.',
      hint: 'Выбирайте событие над сценарием и добавляйте «Изменить x на». В левом сценарии замените 10 на −10.', check: m => movement(m, true) },
    { title: 'Испытайте управление', task: 'Нажмите флаг, подвигайте героя в обе стороны, затем снова нажмите флаг. Убедитесь, что герой вернулся на старт.',
      hint: 'Используйте кнопки под сценой или клавиши ← и →, пока сцена в фокусе.',
      check: m => movement(m, true) || !m.tested && 'После последней правки запустите проект, нажмите обе стрелки и повторно нажмите флаг.' }
  ];
  const scoreSteps = [
    { title: 'Начните новую игру', task: 'Управление стрелками уже собрано. Добавьте к сценарию флага сброс переменной «Счёт» до нуля.',
      hint: 'Выберите флаг, затем нажмите «Задать счёт». Оставьте значение 0.', check: m => scoreCheck(m, 1) },
    { title: 'Обработайте касание', task: 'Внутри готового условия касания добавьте начисление одного очка и перенос звезды на другую сторону сцены.',
      hint: 'Выберите «Если касается звезды». Добавьте «Изменить счёт на 1» и «Перенести звезду».', check: m => scoreCheck(m, 2) },
    { title: 'Задайте победу', task: 'Установите цель в пять очков. Соберите сценарий, который при достижении цели показывает «Победа!» и останавливает игру.',
      hint: 'Выберите «Если счёт ≥ цели». Блок «Остановить всё» завершает сценарий сразу, поэтому сообщение поставьте перед ним.', check: m => scoreCheck(m, 3) },
    { title: 'Пройдите игру', task: 'Запустите игру флагом и соберите пять звёзд стрелками. Убедитесь, что после победы персонаж больше не движется.',
      hint: 'Координаты героя и звезды видны под сценой. Стрелки работают с клавиатуры и с экрана.',
      check: m => scoreCheck(m, 3) || !m.tested && 'После последней правки пройдите игру до сообщения «Победа!».' }
  ];

  function render(root, model, edit, scoring) {
    let current = 'flag', state = scene(), used = new Set();
    const stage = element('div', undefined, 'stage');
    stage.tabIndex = 0;
    stage.setAttribute('aria-label', 'Сцена. Управление клавишами влево и вправо');
    const hero = element('span', '🐈', 'sprite');
    const star = element('span', '★', 'star');
    stage.append(hero);
    if (scoring) stage.append(star);
    const readout = element('p', '', 'readout');
    readout.setAttribute('aria-live', 'polite');
    function paint() {
      hero.style.left = (50 + state.x / 2.4) + '%';
      star.style.left = (50 + state.star / 2.4) + '%';
      readout.textContent = 'Герой x = ' + state.x + (scoring ? ' · Звезда x = ' + state.star + ' · Счёт ' + state.score : '') +
        (state.speech ? ' · ' + state.speech : '');
    }
    function play(event) {
      if (event === 'flag') {
        if (!scoring && state.running && used.has('right') && used.has('left')) model.tested = true;
        used.clear();
      } else if (state.running) used.add(event);
      trigger(model, state, event, scoring);
      if (scoring && !state.running && state.speech && state.score === 5) model.tested = true;
      paint(); edit();
    }
    stage.onkeydown = event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); play(event.key === 'ArrowLeft' ? 'left' : 'right');
      }
    };
    const flag = button('⚑ Флаг', () => { play('flag'); stage.focus(); });
    const picker = element('select');
    picker.setAttribute('aria-label', 'Редактируемое событие');
    for (const [key, name] of Object.entries(events)) {
      if (model.scripts[key]) picker.add(new Option(name, key));
    }
    const palette = element('div', undefined, 'palette');
    const stack = element('div', undefined, 'stack');
    function changed() {
      model.tested = false;
      used.clear(); state = scene(); paint(); edit();
    }
    function drawStack() {
      stack.replaceChildren(element('strong', events[current], 'event-block'));
      if (current === 'touch' || current === 'win') stack.prepend(element('small', '⚑ → Всегда → Условие'));
      if (current === 'win') stack.append(field('Цель, очков', model.goal, value => { model.goal = Number(value); changed(); }));
      const list = model.scripts[current];
      list.forEach((block, i) => {
        const [label, initial, group] = blocks[block.type];
        const line = element('div', undefined, 'block ' + group);
        line.append(element('span', label));
        if (initial !== null) {
          const n = element('input');
          n.type = 'number';
          n.value = block.n;
          n.setAttribute('aria-label', label + ' · блок ' + (i + 1));
          n.oninput = () => { block.n = n.valueAsNumber || 0; changed(); };
          line.append(n);
        }
        const up = button('↑', () => { [list[i-1], list[i]] = [block, list[i-1]]; changed(); drawStack(); });
        const down = button('↓', () => { [list[i+1], list[i]] = [block, list[i+1]]; changed(); drawStack(); });
        const remove = button('×', () => { list.splice(i, 1); changed(); drawStack(); });
        up.disabled = !i; down.disabled = i === list.length - 1;
        for (const [node, text] of [[up, 'Поднять'], [down, 'Опустить'], [remove, 'Удалить']]) {
          node.setAttribute('aria-label', text + ' блок ' + (i+1));
          line.append(node);
        }
        stack.append(line);
      });
      if (!list.length) stack.append(element('p', 'Добавьте команду из палитры.', 'work-note'));
    }
    picker.onchange = () => { current = picker.value; drawStack(); };
    for (const [type, [label, initial, group]] of Object.entries(blocks)) {
      if (!scoring && !['move', 'setX'].includes(type)) continue;
      const add = button(label + (initial !== null ? ' ' + initial : ''), () => {
        model.scripts[current].push(command(type)); changed(); drawStack();
      });
      add.className = 'block ' + group;
      palette.append(add);
    }
    root.append(element('h3', 'Сцена и спрайты'), stage, readout,
      toolbar(flag, button('← Влево', () => play('left')), button('Вправо →', () => play('right'))),
      element('h4', 'Сценарий'), picker, stack, element('h4', 'Палитра блоков'), palette);
    drawStack(); paint();
  }
  for (const scoring of [false, true]) {
    workshops[scoring ? 'scratch-score' : 'scratch-move'] = {
      subject: scoring ? 'Scratch / Уровень 2' : 'Scratch / Уровень 1',
      title: scoring ? 'Игра «Поймай звезду»' : 'Пульт для спрайта',
      takeaway: scoring ? 'Вы настроили переменную, обработали касание и проверили условие победы в собственной игре.' :
        'Вы собрали три сценария и проверили движение и перезапуск на сцене.',
      start: () => ({ goal: 3, tested: false, scripts: scoring ?
        { flag: [command('setX', 0)], left: [command('move', -10)], right: [command('move', 10)], touch: [], win: [] } :
        { flag: [], left: [], right: [] } }),
      steps: scoring ? scoreSteps : moveSteps,
      render: (root, model, edit) => render(root, model, edit, scoring)
    };
  }
})();
