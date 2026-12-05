(() => {
  // Scripted exercise. All responses and the reference notice are local to the lesson.
  function constraints(prompt) {
    const s = prompt.toLowerCase();
    return {
      topic: /бумаг|макулатур/.test(s),
      audience: /студент|первокурсник|учащ/.test(s),
      duration: /(?:5|пят[ьи])[-\s]*мин|на\s+(?:пять|5)\s+мин/.test(s),
      examples: /пример/.test(s),
      outline: /(?:3|три|тр[её]х)[-\s]*(?:основных\s+)?(?:пункт|част|раздел|тезис)|(?:пункт|част|раздел|тезис)[а-яё]*\s*[-—:]\s*3/.test(s)
    };
  }
  function draft(prompt) {
    const c = constraints(prompt);
    const audience = c.audience ? 'для студентов' : 'для участников';
    const title = 'План ' + (c.duration ? 'на 5 минут ' : '') + audience + '.';
    if (!c.topic) return title + '\nПредставьте тему, объясните её на примере и подведите итог.';
    const lines = c.outline ? ['1. Зачем собирать бумагу.', '2. Что можно принести.', '3. Куда отнести бумагу.'] : ['Расскажите о сборе бумаги в колледже.'];
    if (c.examples) {
      const examples = ['Сравните две стопки использованных листов.', 'Покажите чистую картонную коробку.', 'Покажите место сбора на плане.'];
      lines.forEach((line, i) => { lines[i] = line + ' Например: ' + examples[i]; });
    }
    return [title, ...lines, 'Сбор пройдёт в пятницу в аудитории 204.'].join('\n');
  }
  workshops.ai = {
    subject: 'Нейросети', title: 'От запроса до проверенного объявления',
    takeaway: 'Вы уточнили запрос, сравнили две версии черновика и исправили фактическую ошибку по исходному объявлению.',
    start: () => ({ prompt: '', first: '', sent: '', response: '', final: '' }),
    steps: [
      { title: 'Запросите черновик', task: 'Попросите учебного помощника составить план доклада о сборе бумаги. Прочитайте ответ.',
        hint: 'Например, напишите «Составь план доклада о сборе бумаги» и нажмите «Отправить запрос». Ответ формируется в браузере по учебному сценарию.',
        check: m => (!m.first || !constraints(m.sent).topic) && 'Отправьте запрос о сборе бумаги и посмотрите черновик.' },
      { title: 'Уточните задачу', task: 'Перепишите запрос для студентов. Доклад займёт пять минут. Попросите три пункта и пример для каждого. Отправьте запрос повторно и сравните черновики.',
        hint: 'Добавьте к теме аудиторию, время, число пунктов и требование привести примеры.',
        check: m => {
          if (m.sent === m.first) return 'Дополните исходный запрос и отправьте его ещё раз.';
          const labels = { topic: 'сбор бумаги', audience: 'аудиторию студентов', duration: '5 минут', outline: '3 пункта', examples: 'примеры' };
          const missing = Object.entries(constraints(m.sent)).filter(([, ok]) => !ok).map(([key]) => labels[key]);
          return missing.length > 0 && 'Добавьте в запрос ' + missing.join(', ') + ' и отправьте его.';
        } },
      { title: 'Исправьте объявление', task: 'Сверьте последнюю фразу черновика с запиской организатора. В поле «Для публикации» запишите одно предложение с верными днём и местом сбора.',
        hint: 'Сверьте сразу две детали. Записка относится только к этой учебной ситуации.',
        check: m => (!Object.values(constraints(m.sent)).every(Boolean) || !/четверг/i.test(m.final) ||
          !/\b105\b/.test(m.final) || /пятниц|204/i.test(m.final)) && 'Укажите четверг и аудиторию 105. Уберите ошибочные детали из черновика.' }
    ],
    render(root, m, edit) {
      const response = element('p', m.response, 'reply');
      const earlier = element('details');
      earlier.append(element('summary', 'Первый черновик'));
      const original = element('p', m.first ? draft(m.first) : '', 'reply');
      earlier.append(original);
      earlier.hidden = !m.first || m.first === m.sent;
      const send = button('Отправить запрос', () => {
        if (!m.prompt.trim()) { response.textContent = 'Сначала введите запрос.'; return; }
        m.sent = m.prompt.trim();
        m.response = draft(m.sent);
        if (!m.first) m.first = m.sent;
        earlier.hidden = m.first === m.sent;
        original.textContent = draft(m.first);
        response.textContent = m.response;
        edit();
      });
      response.setAttribute('role', 'status');
      root.append(element('h3', 'Учебный чат'), element('p', 'Ответы по сценарию · без подключения к ИИ', 'work-note'),
        field('Ваш запрос', m.prompt, v => { m.prompt = v; edit(); }, true), toolbar(send), response, earlier,
        element('blockquote', 'Записка организатора. В четверг принимаем чистую бумагу в аудитории 105 с 12 до 14 часов.'),
        field('Для публикации', m.final, v => { m.final = v; edit(); }, true));
    }
  };
})();
