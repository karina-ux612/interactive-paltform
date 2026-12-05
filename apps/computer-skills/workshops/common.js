// Each workshop owns its editable model. The lesson runner stores it with the current step.
const workshops = Object.create(null);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action) {
  const node = element('button', text);
  node.type = 'button';
  node.onclick = action;
  return node;
}

function field(label, value, update, multiline = false) {
  const wrapper = element('label', undefined, 'lab-field');
  const input = element(multiline ? 'textarea' : 'input');
  input.value = value;
  input.oninput = () => update(input.value);
  wrapper.append(element('span', label), input);
  return wrapper;
}

function toolbar(...items) {
  const bar = element('div', undefined, 'toolbar');
  bar.append(...items);
  return bar;
}
