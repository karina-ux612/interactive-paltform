(() => {
  const titleOK = m => m.lines[0].style === 'heading' && m.lines[0].text.trim().toLowerCase() === 'подготовка к выступлению';
  const bulletsOK = m => {
    const bullets = m.lines.slice(1).filter(p => p.style === 'bullet' && p.text.trim());
    return new Set(bullets.map(p => p.text.trim().toLowerCase())).size >= 3;
  };
  const headingIssue = 'Выберите первый абзац, введите «Подготовка к выступлению» и примените стиль «Заголовок 1».';
  workshops.word = {
    subject: 'Word', title: 'Памятка перед выступлением',
    takeaway: 'Вы оформили структуру памятки и сохранили её в DOCX. Документ можно открыть и продолжить редактировать в Word.',
    start: () => ({ lines: ['Памятка', 'Проверить слайды', 'Подготовить ответы'].map(text => ({ text, style: 'plain' })), saved: false }),
    steps: [
      { title: 'Оформите заголовок', task: 'Назовите памятку «Подготовка к выступлению». Примените к её названию стиль «Заголовок 1».',
        hint: 'Щёлкните первую строку документа, замените текст и выберите стиль на панели над листом.',
        check: m => !titleOK(m) && headingIssue },
      { title: 'Соберите список', task: 'Превратите два действия в маркированный список. Добавьте третье действие своими словами и оформите его так же.',
        hint: 'Щёлкните абзац и нажмите «Маркеры». Enter добавит абзац после выбранного и сохранит его стиль.',
        check: m => !titleOK(m) ? headingIssue : !bulletsOK(m) && 'Нужны три разных непустых пункта со стилем «Маркеры».' },
      { title: 'Сохраните памятку', task: 'Скачайте редактируемый документ DOCX. Его можно открыть в Word. Для бумажной копии доступна печать.',
        hint: 'Нажмите «Скачать DOCX» на панели над листом. После изменений скачайте новую редакцию.',
        check: m => !titleOK(m) ? headingIssue : !bulletsOK(m) ? 'Проверьте маркированный список.' : !m.saved && 'Скачайте текущую редакцию памятки.' }
    ],
    render(root, m, edit) {
      let active = 0;
      const paper = element('div', undefined, 'paper');
      const style = element('select');
      style.setAttribute('aria-label', 'Стиль абзаца');
      for (const [key, name] of [['plain', 'Обычный'], ['heading', 'Заголовок 1'], ['bullet', 'Маркеры']]) style.add(new Option(name, key));
      const markers = button('• Маркеры', () => apply(m.lines[active].style === 'bullet' ? 'plain' : 'bullet'));
      function changed() { m.saved = false; edit(); }
      function select(i) {
        active = i;
        style.value = m.lines[i].style;
        markers.setAttribute('aria-pressed', style.value === 'bullet');
        Array.from(paper.children).forEach((line, n) => line.classList.toggle('current', i === n));
      }
      function apply(value) {
        m.lines[active].style = value;
        changed();
        draw(true);
      }
      function add() {
        const nextStyle = m.lines[active].style === 'bullet' ? 'bullet' : 'plain';
        m.lines.splice(++active, 0, { text: '', style: nextStyle });
        changed();
        draw(true);
      }
      function draw(focus) {
        paper.replaceChildren();
        m.lines.forEach((p, i) => {
          const line = element('div', undefined, 'paragraph ' + p.style);
          const input = element('input');
          input.value = p.text;
          input.setAttribute('aria-label', 'Абзац ' + (i + 1));
          input.onfocus = () => select(i);
          input.oninput = () => { p.text = input.value; changed(); };
          input.onkeydown = event => {
            if (event.key === 'Enter') { event.preventDefault(); add(); }
            if (event.key === 'Backspace' && !p.text && i > 0) {
              event.preventDefault();
              m.lines.splice(i, 1);
              active--;
              changed();
              draw(true);
            }
          };
          line.append(input);
          paper.append(line);
        });
        select(active);
        if (focus) paper.children[active].querySelector('input').focus();
      }
      style.onchange = () => apply(style.value);
      function download() {
        const url = URL.createObjectURL(makeWorkshopDocx(m.lines));
        const link = element('a');
        link.href = url;
        link.download = 'Памятка.docx';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        m.saved = true;
        edit();
      }
      const print = element('div', undefined, 'print-copy');
      const printDocument = () => {
        print.replaceChildren(...m.lines.map(p => element(p.style === 'heading' ? 'h1' : 'p', (p.style === 'bullet' ? '• ' : '') + p.text)));
        window.print();
      };
      root.append(element('h3', 'Документ · Памятка'), toolbar(style, markers, button('+ Абзац', add)),
        paper, toolbar(button('Скачать DOCX', download), button('Печать / PDF', printDocument)), print);
      draw(false);
    }
  };

  function newSlide() { return { title: '', text: '', chart: false }; }
  const deckOK = m => m.slides.length === 3 && m.slides.every(s => s.title.trim() && s.text.trim()) &&
    new Set(m.slides.map(s => s.title.trim().toLowerCase())).size === 3;
  function chart() {
    const fig = element('figure', undefined, 'chart');
    fig.append(element('figcaption', 'Собранная бумага, кг'));
    for (const [day, kg] of [['Четверг', 12], ['Пятница', 18]]) {
      const row = element('div', undefined, 'chart-row');
      const bar = element('span', kg + ' кг'); bar.style.width = (kg * 4) + '%';
      row.append(element('small', day), bar); fig.append(row);
    }
    return fig;
  }
  workshops.powerpoint = {
    subject: 'PowerPoint', title: 'Три слайда о сборе бумаги',
    takeaway: 'Вы собрали презентацию, поместили диаграмму на нужный слайд и проверили каждый слайд в режиме показа.',
    start: () => ({ slides: [newSlide()], shown: false }),
    steps: [
      { title: 'Подготовьте три слайда', task: 'Расскажите о сборе бумаги в колледже. На первом слайде представьте тему, на втором сравните четверг (12 кг) и пятницу (18 кг), на третьем сформулируйте вывод. У каждого слайда должны быть заголовок и текст.',
        hint: 'Нажмите «+ Слайд», чтобы вставить слайд после выбранного. Для переключения нажимайте миниатюры.',
        check: m => !deckOK(m) && 'Нужны три слайда с разными заголовками и текстом на каждом.' },
      { title: 'Покажите данные', task: 'На втором слайде вставьте диаграмму сбора бумаги. Оставьте первый и третий слайды текстовыми.',
        hint: 'Выберите вторую миниатюру и нажмите «Диаграмма». Если слайды перепутаны, измените порядок стрелками на панели.',
        check: m => (!deckOK(m) || !m.slides.every((s, i) => s.chart === (i === 1))) && 'Проверьте миниатюры. Диаграмма должна находиться только на втором из трёх заполненных слайдов.' },
      { title: 'Проведите показ', task: 'Запустите показ с первого слайда и пролистайте презентацию до конца. Проверьте, легко ли прочитать вывод.',
        hint: 'Нажмите «С начала», затем «Далее». На последнем слайде нажмите «Завершить показ».',
        check: m => (!deckOK(m) || !m.slides.every((s,i) => s.chart === (i === 1)) || !m.shown) && 'Завершите показ всех трёх оформленных слайдов после последней правки.' }
    ],
    render(root, m, edit) {
      let index = 0, showing = false;
      function changed() { m.shown = false; edit(); }
      function move(delta) {
        const pos = index + delta;
        [m.slides[index], m.slides[pos]] = [m.slides[pos], m.slides[index]];
        index = pos; changed(); draw();
      }
      function draw() {
        root.replaceChildren(element('h3', showing ? 'Показ презентации' : 'Презентация · Сбор бумаги'));
        const slide = m.slides[index], page = element('div', undefined, 'slide');
        if (showing) {
          page.append(element('h4', slide.title), element('p', slide.text));
          if (slide.chart) page.append(chart());
          const next = button(index === m.slides.length - 1 ? 'Завершить показ' : 'Далее →', () => {
            if (index < m.slides.length - 1) index++;
            else { showing = false; m.shown = true; edit(); }
            draw();
          });
          root.append(page, toolbar(element('span', (index + 1) + ' / ' + m.slides.length), next));
          next.focus();
          return;
        }
        const thumbs = toolbar();
        const previews = m.slides.map((s, i) => {
          const thumb = button((i + 1) + '. ' + (s.title || 'Без названия'), () => { index = i; draw(); });
          thumb.setAttribute('aria-pressed', index === i);
          thumbs.append(thumb);
          return thumb;
        });
        const prev = button('← Раньше', () => move(-1)), next = button('Позже →', () => move(1));
        prev.disabled = index === 0; next.disabled = index === m.slides.length - 1;
        const remove = button('Удалить слайд', () => {
          m.slides.splice(index, 1); index = Math.min(index, m.slides.length - 1); changed(); draw();
        });
        remove.disabled = m.slides.length === 1;
        const diagram = button('Диаграмма', () => { slide.chart = !slide.chart; changed(); draw(); });
        diagram.setAttribute('aria-pressed', slide.chart);
        page.append(field('Заголовок слайда', slide.title, v => {
          slide.title = v; previews[index].textContent = (index + 1) + '. ' + (v || 'Без названия'); changed();
        }), field('Текст слайда', slide.text, v => { slide.text = v; changed(); }, true));
        if (slide.chart) page.append(chart());
        root.append(thumbs, toolbar(button('+ Слайд', () => {
          m.slides.splice(++index, 0, newSlide()); changed(); draw();
        }), prev, next, remove), page, toolbar(diagram, button('▷ С начала', () => { index = 0; showing = true; draw(); })));
      }
      draw();
    }
  };
})();
