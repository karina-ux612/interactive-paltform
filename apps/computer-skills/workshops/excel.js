(() => {
  const columns = 'ABCD';
  const address = /^[A-D][1-5]$/;
  function value(cells, cell, seen = new Set()) {
    if (seen.has(cell)) throw Error('#ЦИКЛ!');
    const raw = String(cells[cell] ?? '').trim();
    if (!raw.startsWith('=')) {
      if (!raw) return '';
      return /^-?\d+(?:[.,]\d+)?$/.test(raw) ? Number(raw.replace(',', '.')) : raw;
    }
    const path = new Set(seen).add(cell);
    function number(token) {
      const result = address.test(token) ? value(cells, token, path) : Number(token.replace(',', '.'));
      if (result === '') return 0;
      if (!Number.isFinite(result)) throw Error('#ЗНАЧ!');
      return result;
    }
    const expr = raw.slice(1).toUpperCase().replace(/\s/g, '');
    const range = expr.match(/^(СУММ|SUM|СРЗНАЧ|AVERAGE)\(([A-D])([1-5]):([A-D])([1-5])\)$/);
    if (range) {
      const [, fn, left, top, right, bottom] = range;
      const values = [];
      for (let r = Math.min(top, bottom); r <= Math.max(top, bottom); r++) {
        for (const c of columns.slice(Math.min(columns.indexOf(left), columns.indexOf(right)), Math.max(columns.indexOf(left), columns.indexOf(right)) + 1)) {
          const n = value(cells, c + r, path);
          if (typeof n === 'number') values.push(n);
        }
      }
      const sum = values.reduce((a, b) => a + b, 0);
      if (['SUM', 'СУММ'].includes(fn)) return sum;
      if (!values.length) throw Error('#ДЕЛ/0!');
      return sum / values.length;
    }
    if (address.test(expr)) return number(expr);
    const binary = expr.match(/^([A-D][1-5]|-?\d+(?:[.,]\d+)?)([+*/-])([A-D][1-5]|-?\d+(?:[.,]\d+)?)$/);
    if (!binary) throw Error('#ФОРМУЛА!');
    const a = number(binary[1]), b = number(binary[3]);
    switch (binary[2]) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
        if (b === 0) throw Error('#ДЕЛ/0!');
        return a / b;
    }
  }

  function display(cells, cell) {
    try { return value(cells, cell); } catch (error) { return error.message; }
  }
  function inputs(cells, qty = 4) {
    return [['B2', qty], ['C2', 75], ['B3', 2], ['C3', 120], ['B4', 3], ['C4', 50]]
      .every(([cell, expected]) => display(cells, cell) === expected);
  }
  function shiftRows(raw, delta) {
    if (typeof raw !== 'string' || !raw.startsWith('=')) return raw;
    return raw.replace(/([A-D])([1-5])/gi, (_, col, row) => col + (Number(row) + delta));
  }
  function products(cells) {
    for (let r = 2; r <= 4; r++) {
      const b = 'B' + r, c = 'C' + r, d = 'D' + r;
      for (const [qty, price] of [[7, 9], [3, 11]]) {
        if (display({ ...cells, [b]: qty, [c]: price }, d) !== qty * price)
          return 'Проверьте ' + d + '. Стоимость должна зависеть от количества и цены в этой же строке.';
      }
    }
  }
  function sum(cells) {
    return /^=\s*(SUM|СУММ)\s*\(/i.test(cells.D5) &&
      [2, 3, 4].every(r => display({ ...cells, D2: 0, D3: 0, D4: 0, ['D' + r]: 7 }, 'D5') === 7);
  }

  workshops.excel = {
    subject: 'Excel', title: 'Смета для мастерской',
    takeaway: 'Вы рассчитали стоимость по строкам, скопировали или ввели формулы и отсортировали материалы по стоимости.',
    start: () => ({ A1: 'Материал', B1: 'Кол-во', C1: 'Цена, ₽', D1: 'Сумма, ₽',
      A2: 'Картон', A3: 'Краска', A4: 'Кисти', A5: 'Итого' }),
    steps: [
      { title: 'Заполните заказ', task: 'Введите количество и цену за штуку. Картон — 4 по 75 ₽, краска — 2 по 120 ₽, кисти — 3 по 50 ₽.',
        hint: 'Щёлкните B2, введите 4. Tab переведёт в C2, Enter — на строку ниже. Валюта уже указана в заголовке.',
        check: m => !inputs(m) && 'Сверьте числа в столбцах B и C с заказом.' },
      { title: 'Рассчитайте стоимость', task: 'В D2 перемножьте количество и цену формулой. Заполните этой формулой строки D3 и D4.',
        hint: 'Введите =B2*C2. Выберите D2 и нажмите «Заполнить вниз» дважды. Посмотрите, как меняются адреса в строке формул.',
        check: m => products(m) },
      { title: 'Подведите итог', task: 'В D5 посчитайте общую стоимость заказа функцией СУММ. Проверьте сумму по всем трём позициям.',
        hint: 'После знака = введите СУММ(D2:D4) или SUM(D2:D4). Двоеточие задаёт диапазон.',
        check: m => products(m) || (!inputs(m) || !sum(m) || display(m, 'D5') !== 690) && 'Сверьте исходные данные и диапазон суммы. Итог заказа должен составить 690 ₽.' },
      { title: 'Измените заказ', task: 'Потребовалось шесть листов картона. Обновите количество и проверьте, как пересчитались стоимость картона и весь заказ.',
        hint: 'Измените B2. В D2 должно получиться 450 ₽, в D5 — 840 ₽.',
        check: m => products(m) || (!inputs(m, 6) || !sum(m) || display(m, 'D5') !== 840) && 'Измените количество картона на 6 и сохраните формулы в столбце D.' },
      { title: 'Сравните цены', task: 'Отсортируйте материалы по цене за штуку от дорогого к дешёвому. Проверьте, какой материал оказался первым и сохранился ли итог заказа.',
        hint: 'Выберите любую ячейку столбца C и нажмите «Сортировать ↓». Переместятся целые строки, а строка итога останется внизу.',
        check: m => {
          const order = [['Краска', 2, 120], ['Картон', 6, 75], ['Кисти', 3, 50]];
          const sorted = order.every((row, i) => row.every((v, j) => display(m, columns[j] + (i + 2)) === v));
          return products(m) || (!sorted || !sum(m) || display(m, 'D5') !== 840) && 'Сверху должна стоять краска по 120 ₽, затем картон и кисти. Итог по формуле — 840 ₽.';
        } }
    ],
    render(root, cells, edit) {
      let selected = 'B2';
      const editor = element('input');
      editor.setAttribute('aria-label', 'Строка формул');
      const name = element('strong', selected, 'address');
      const grid = element('table', undefined, 'sheet');
      grid.setAttribute('aria-label', 'Смета, лист 1');
      const fields = {};
      function refresh() {
        for (const [key, input] of Object.entries(fields)) {
          input.value = document.activeElement === input ? cells[key] ?? '' : display(cells, key);
          input.closest('td').classList.toggle('selected', key === selected);
        }
        name.textContent = selected;
      }
      function change(raw) {
        cells[selected] = raw;
        editor.value = raw;
        refresh();
        edit();
      }
      const head = grid.createTHead().insertRow();
      for (const c of ['', ...columns]) head.append(element('th', c));
      const body = grid.createTBody();
      for (let r = 1; r <= 5; r++) {
        const row = body.insertRow();
        row.append(element('th', r));
        for (const c of columns) {
          const key = c + r;
          const input = element('input');
          fields[key] = input;
          input.setAttribute('aria-label', key);
          input.autocomplete = 'off';
          input.onfocus = () => {
            selected = key;
            editor.value = cells[key] ?? '';
            refresh();
            input.select();
          };
          input.oninput = () => change(input.value);
          input.onblur = () => { input.value = display(cells, key); };
          input.onkeydown = event => {
            if (event.key === 'Enter') {
              event.preventDefault();
              fields[c + Math.min(r + 1, 5)].focus();
            }
          };
          row.insertCell().append(input);
        }
      }
      editor.oninput = () => change(editor.value);
      editor.onkeydown = event => { if (event.key === 'Enter') fields[selected].focus(); };
      const message = element('p', '', 'work-note');
      message.setAttribute('role', 'status');
      const fill = button('Заполнить вниз ↓', () => {
        const row = Number(selected[1]);
        const original = String(cells[selected] ?? '');
        if (!original.startsWith('=') || row === 5) {
          message.textContent = 'Выберите формулу, под которой есть ещё одна строка.';
          return;
        }
        const target = selected[0] + (row + 1);
        cells[target] = shiftRows(original, 1);
        fields[target].focus();
        message.textContent = 'Формула скопирована в ' + target + '.';
        edit();
      });
      const sort = button('Сортировать ↓', () => {
        const col = selected[0];
        const rows = [2, 3, 4].map(r => ({ r, value: display(cells, col + r) }));
        rows.sort((a, b) => String(b.value).localeCompare(String(a.value), 'ru', { numeric: true }));
        const previous = { ...cells };
        rows.forEach(({ r }, i) => {
          const target = i + 2;
          for (const c of columns) cells[c + target] = shiftRows(previous[c + r], target - r) ?? '';
        });
        editor.value = cells[selected] ?? '';
        refresh();
        message.textContent = 'Материалы отсортированы по столбцу ' + col + ' по убыванию.';
        edit();
      });
      const strip = toolbar(name, element('span', 'ƒx'), editor);
      strip.classList.add('formula-bar');
      root.append(element('h3', 'Смета · Лист 1'), toolbar(fill, sort), strip, grid, message);
      refresh();
    }
  };
})();
