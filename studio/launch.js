function launch(root, t, make, button, prompts) {
  root.replaceChildren(make('summary', t('Start with your AI assistant', 'Начать с AI-ассистентом')));
  const options = make('div', undefined, 'launch-options');
  function field(container, id, title, control) {
    const box = make('div', undefined, 'field');
    const label = make('label', title);
    label.htmlFor = control.id = 'launch-' + id;
    box.append(label, control);
    container.append(box);
    return control;
  }
  function choice(id, title, items) {
    const select = field(options, id, title, make('select'));
    for (const [value, text] of items) select.append(new Option(text, value));
    select.addEventListener('change', update);
    return select;
  }
  const host = choice('host', t('Where will you start?', 'Где начнем?'), [
    ['chat', t('Regular chat', 'Обычный чат')], ['project', t('Project with files', 'Проект с файлами')],
    ['local', t('Local agent', 'Локальный агент')]
  ]);
  const mode = choice('mode', t('Session', 'Формат встречи'), [
    ['full', t('Full setup for several sessions', 'Полная настройка для серии встреч')],
    ['quick', t('Quick start · 10–15 min', 'Быстрый старт · 10–15 минут')]
  ]);
  const hint = make('p'), status = make('span');
  hint.id = 'launch-hint';
  status.id = 'launch-status';
  status.setAttribute('role', 'status');
  root.append(options, hint);
  const text = field(root, 'text', t('Message to paste', 'Сообщение для ассистента'), make('textarea'));
  text.readOnly = true;
  text.rows = 8;
  function update() {
    hint.textContent = {
      chat: t('Attach START.md or paste it in full with the prompt. If using the link alone, make sure the guide arrived in full.', 'Приложи START.ru.md к сообщению или вставь весь текст. Если передаешь только ссылку, убедись, что ассистент прочел инструкцию целиком.'),
      project: t('Add START.md to a private project. Paste the message into a new chat there.', 'Добавь START.ru.md в личный проект. Открой в нем новый чат и вставь сообщение.'),
      local: t('Open your agent in a separate folder. Point it to START.md and paste the message.', 'Открой агента в отдельной папке. Укажи путь к START.ru.md и вставь сообщение.')
    }[host.value];
    text.value = prompts[mode.value === 'quick' ? 1 : 0];
    status.textContent = '';
  }
  const actions = make('div', undefined, 'actions');
  const copy = button(t('Copy message', 'Скопировать сообщение'), async () => {
    const request = text.value;
    try {
      await navigator.clipboard.writeText(request);
      if (request === text.value) status.textContent = t('Copied.', 'Скопировано.');
    } catch {
      if (request !== text.value || !root.contains(text)) return;
      text.focus();
      text.select();
      status.textContent = t('Copy the selected text manually.', 'Скопируй выделенный текст вручную.');
    }
  }, 'primary');
  copy.id = 'launch-copy';
  actions.append(copy, status);
  root.append(actions);
  update();
}
