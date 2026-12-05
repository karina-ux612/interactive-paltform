(() => {
  const topicId = new URLSearchParams(location.search).get('topic');
  if (!Object.hasOwn(practiceTopics, topicId)) {
    document.getElementById('missing-topic').hidden = false;
    return;
  }

  const { title, questions } = practiceTopics[topicId];
  const storageKey = () => Classroom.dataKey('computer-skills:progress:v1:' + topicId);
  const panel = document.getElementById('practice');
  const form = document.getElementById('question-form');
  const fieldset = document.getElementById('question');
  const prompt = document.getElementById('prompt');
  const response = document.getElementById('response');
  const feedback = document.getElementById('feedback');
  const submit = document.getElementById('submit-answer');
  const progress = document.getElementById('progress');
  const progressLabel = document.getElementById('progress-label');
  const result = document.getElementById('result');
  let completed = readProgress();
  let awaitingNext = false;

  function readProgress() {
    try {
      const saved = Number(localStorage.getItem(storageKey()));
      if (Number.isInteger(saved) && saved >= 0 && saved <= questions.length) return saved;
    } catch {
      // The practice still works when browser storage is unavailable.
    }
    return 0;
  }

  function saveProgress(value) {
    try {
      localStorage.setItem(storageKey(), String(value));
    } catch {
      // Keep the current attempt in memory.
    }
  }

  function renderChoices(options) {
    options.forEach((value, index) => {
      const label = document.createElement('label');
      label.className = 'quiz-option';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = index;
      radio.required = true;
      label.append(radio, document.createTextNode(value));
      response.append(label);
    });
  }

  function renderOrder(steps) {
    steps.forEach((_, index) => {
      const label = document.createElement('label');
      label.className = 'quiz-field';
      const select = document.createElement('select');
      select.name = 'step';
      select.required = true;
      select.add(new Option('Выберите действие', ''));
      steps.forEach((step, position) => select.add(new Option(step, position)));
      label.append(document.createTextNode('Шаг ' + (index + 1)), select);
      response.append(label);
    });
  }

  function renderInput(question) {
    const label = document.createElement('label');
    label.className = 'quiz-field';
    const input = document.createElement('input');
    input.name = 'answer';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.required = true;
    if (question.inputMode) input.inputMode = question.inputMode;
    label.append(document.createTextNode(question.label), input);
    response.append(label);
  }

  function updateProgress() {
    progress.value = completed;
    progressLabel.textContent = 'Выполнено ' + completed + ' из ' + questions.length;
  }

  function showQuestion(moveFocus = false) {
    const question = questions[completed];
    updateProgress();
    form.hidden = !question;
    result.hidden = Boolean(question);
    if (!question) {
      if (moveFocus) result.querySelector('h2').focus();
      return;
    }

    awaitingNext = false;
    fieldset.disabled = false;
    prompt.textContent = question.prompt;
    response.replaceChildren();
    feedback.textContent = '';
    delete feedback.dataset.result;
    submit.textContent = 'Проверить ответ';
    if (question.options) renderChoices(question.options);
    else if (question.steps) renderOrder(question.steps);
    else renderInput(question);
    if (moveFocus) prompt.focus();
  }

  function checkAnswer(question, data, steps) {
    if (question.options) return data.get('answer') === String(question.answer);
    if (question.steps) {
      return steps.length === question.answer.length && steps.every((step, index) => step === String(question.answer[index]));
    }
    const answer = data.get('answer').trim().toLowerCase().replace(/^−/, '-');
    return question.answer.includes(answer.startsWith('=') ? answer.replace(/\s+/g, '') : answer);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (awaitingNext) {
      showQuestion(true);
      return;
    }

    const question = questions[completed];
    const data = new FormData(form);
    const steps = data.getAll('step');
    if (new Set(steps).size !== steps.length) {
      feedback.dataset.result = 'retry';
      feedback.textContent = 'Выберите разные действия для каждого шага.';
      return;
    }
    if (!checkAnswer(question, data, steps)) {
      feedback.dataset.result = 'retry';
      feedback.textContent = 'Попробуйте ещё раз. ' + question.hint;
      return;
    }

    completed += 1;
    saveProgress(Math.max(completed, readProgress()));
    updateProgress();
    awaitingNext = true;
    fieldset.disabled = true;
    feedback.dataset.result = 'correct';
    feedback.textContent = 'Верно! ' + question.explanation;
    submit.textContent = completed === questions.length ? 'Показать итог' : 'Следующее задание';
  });

  document.getElementById('restart').addEventListener('click', () => {
    completed = 0;
    saveProgress(completed);
    showQuestion(true);
  });

  document.title = title + ' — Проверка знаний';
  document.getElementById('practice-title').textContent = title;
  progress.max = questions.length;
  panel.hidden = false;
  showQuestion();
})();
