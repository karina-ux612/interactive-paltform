(() => {
  const id = new URLSearchParams(location.search).get('topic');
  const lab = workshops[id];
  const byId = key => document.getElementById(key);
  if (!lab) {
    byId('missing').hidden = false;
    return;
  }
  const key = () => Classroom.dataKey('computer-skills:workshop:v1:' + id);
  let step = 0;
  let model = lab.start();
  try {
    const saved = JSON.parse(localStorage.getItem(key()));
    if (saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step <= lab.steps.length &&
        saved.model && typeof saved.model === 'object') {
      step = saved.step;
      model = saved.model;
    }
  } catch { /* Storage is optional for offline use. */ }

  function save() {
    try { localStorage.setItem(key(), JSON.stringify({ step, model })); } catch { /* Continue in memory. */ }
  }

  const workspace = byId('workspace');
  function edit() {
    byId('feedback').textContent = '';
    save();
  }
  function draw() {
    workspace.replaceChildren();
    lab.render(workspace, model, edit);
  }
  function instructions(focus) {
    const complete = step === lab.steps.length;
    byId('done').hidden = !complete;
    byId('workbench').hidden = complete;
    if (complete) {
      if (focus) byId('done').querySelector('h2').focus();
      return;
    }
    const task = lab.steps[step];
    byId('step-title').textContent = task.title;
    byId('instruction').textContent = task.task;
    byId('hint').open = false;
    byId('hint').querySelector('p').textContent = task.hint;
    byId('counter').textContent = 'Шаг ' + (step + 1) + ' из ' + lab.steps.length;
    byId('progress').value = step;
    if (focus) byId('step-title').focus();
  }
  byId('check').onclick = () => {
    const issue = lab.steps[step].check(model);
    const feedback = byId('feedback');
    feedback.dataset.result = issue ? 'retry' : 'correct';
    feedback.textContent = issue || 'Шаг выполнен.';
    if (!issue) {
      step++;
      save();
      instructions(true);
    }
  };
  byId('repeat').onclick = () => {
    model = lab.start();
    step = 0;
    save();
    byId('feedback').textContent = '';
    workspace.hidden = false;
    byId('workbench').querySelector('.brief').hidden = false;
    draw();
    instructions(true);
  };
  byId('review').onclick = () => {
    byId('workbench').hidden = false;
    byId('workbench').querySelector('.brief').hidden = true;
    workspace.scrollIntoView({ block: 'center' });
  };
  byId('title').textContent = lab.title;
  byId('subject').textContent = lab.subject + ' / Практикум';
  byId('takeaway').textContent = lab.takeaway;
  byId('quiz').href = 'practice.html?topic=' + encodeURIComponent(id);
  byId('progress').max = lab.steps.length;
  document.title = lab.subject + ' — ' + lab.title;
  draw();
  instructions(false);
})();
