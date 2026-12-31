function strategyMap(root, v, prior, t, make) {
  if (v.approved !== true) return;
  const previous = v.previous && prior.find(r =>
    r.kind === 'strategy' && r.id === v.previous && r.values.approved === true);
  const route = [
    ['quality', t('Quality', 'Качество')],
    ['principle', t('Principle', 'Принцип'), 'exception', t('Exception', 'Исключение')],
    ['future', t('My future', 'Мое будущее')],
    ['action', t('Action', 'Действие'), 'boundary', t('A price I refuse to pay', 'Какую цену я не хочу платить')],
    ['result', t('How I will recognize progress', 'По чему я замечу результат')],
    ['review', t('Review date', 'Дата проверки')]
  ];
  const map = make('section', undefined, 'strategy-map');
  const title = t('Strategy map', 'Карта стратегии');
  map.setAttribute('aria-label', title);
  map.append(make('h3', title));
  const path = make('div', undefined, 'map-route');
  map.append(path);
  const empty = t('Not set', 'Не указано');

  function card(step, label, preview) {
    const item = make('details');
    item.dataset.step = step;
    item.open = step === 'quality';
    const summary = make('summary');
    const number = make('span', String(path.childElementCount + 1), 'map-number');
    const excerpt = make('span', preview, 'map-preview');
    excerpt.setAttribute('aria-hidden', 'true');
    summary.append(number, make('span', label, 'map-label'), excerpt);
    item.append(summary);
    path.append(item);
    return item;
  }

  const changes = [];
  for (const [key, label, extra, caption] of route) {
    const item = card(key, label, v[key] || empty);
    for (const [field, heading] of [[key, label], [extra, caption]]) {
      if (!field) continue;
      if (previous && previous.values[field] !== v[field]) changes.push([field, heading]);
      if (field === extra && !v[field]) continue;
      if (field === extra) item.append(make('strong', heading));
      const value = make(field === 'review' && v[field] ? 'time' : 'div', v[field] || empty, 'map-value');
      value.dataset.field = field;
      item.append(value);
    }
  }
  if (previous) {
    const same = t('All map entries are unchanged.', 'Все пункты карты без изменений.');
    const item = card('changes', t('What changed', 'Что изменилось'),
      changes.length ? changes.map(([, label]) => label).join(' · ') : same);
    if (!changes.length) item.append(make('div', same, 'map-value'));
    for (const [field, label] of changes) {
      const change = make('div', undefined, 'map-change');
      change.dataset.field = field;
      change.append(make('strong', label));
      for (const [caption, text, cls] of [
        [t('Before', 'Было'), previous.values[field], 'map-before'],
        [t('Now', 'Стало'), v[field], 'map-after']
      ]) {
        const pair = make('dl');
        pair.append(make('dt', caption), make('dd', text || empty, cls));
        change.append(pair);
      }
      item.append(change);
    }
  }
  root.append(map);
}
