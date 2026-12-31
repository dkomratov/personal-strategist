register({
  id: 'mirror',
  label: ['Mirror', 'Зеркало'],
  hint: [
    'Compare two observations you chose. Include the source and period of each. A rejected idea stays out of the result. Leave it blank to keep it out of the original entry and JSON too.',
    'Сопоставь два наблюдения. Укажи источник и период каждого. Отвергнутая версия не попадет в итог. Оставь ее поле пустым, если не хочешь хранить ее в исходной записи и JSON.'
  ],
  fields: [
    ['pair', ['What to compare', 'Что сопоставить'], [
      ['actions', 'Words and actions', 'Слова и поступки'],
      ['time', 'Values and time', 'Ценности и время'],
      ['goals', 'Wishes and goals', 'Желания и цели'],
      ['feedback', 'Self-image and feedback', 'Представление о себе и обратная связь'],
      ['ambition', 'Ambition and lifestyle', 'Амбиции и образ жизни'],
      ['change', 'Wishes then and now', 'Желания тогда и сейчас'],
      ['satisfaction', 'Achievement and satisfaction', 'Достижения и удовлетворенность']
    ], true],
    ['tone', ['How direct should the question be?', 'Как задать вопрос?'], [
      ['gentle', 'Gently', 'Бережно'], ['coach', 'Coach', 'Коуч'],
      ['opponent', 'Opponent', 'Оппонент'], ['partner', 'Partner', 'Партнер']
    ], true],
    ['first', ['First observation and source', 'Первое наблюдение и источник'], 'text', true],
    ['second', ['Second observation and source', 'Второе наблюдение и источник'], 'text', true],
    ['idea', ['Possible explanation', 'Возможное объяснение'], 'line', false],
    ['alternative', ['What else might explain this?', 'Чем еще это можно объяснить?'], 'line', false],
    ['response', ['My response to the first explanation', 'Мой ответ на первую версию'], [
      ['open', 'Leave open', 'Оставляю открытой'], ['accept', 'Accept', 'Принимаю'],
      ['correct', 'Replace with my wording', 'Заменяю своей формулировкой'], ['reject', 'Reject', 'Отклоняю']
    ], true],
    ['correction', ['My own wording or objection', 'Моя формулировка или возражение'], 'text', false],
    ['separate', ['Show how to request a separate reading', 'Показать, как запросить отдельный разбор'], 'check', false]
  ],
  validate(v, prior, t) {
    const norm = s => s.trim().replace(/\s+/g, ' ').toLowerCase()
    if (norm(v.first) === norm(v.second)) return t('Choose two different observations.', 'Выбери два разных наблюдения.')
    if (v.response === 'accept' && !v.idea?.trim()) return t('Enter the explanation you accept.', 'Укажи, какую версию принимаешь.')
    if (v.response === 'correct' && !v.correction?.trim()) return t('Add your own wording.', 'Добавь свою формулировку.')
    if (v.idea && v.alternative && norm(v.idea) === norm(v.alternative)) {
      return t('Give a different explanation or leave the alternative blank.', 'Укажи другую версию или оставь альтернативу пустой.')
    }
    if (['reject','correct'].includes(v.response) && v.idea && v.correction && norm(v.idea) === norm(v.correction)) {
      return t('The correction repeats the original idea. What would you change?', 'Поправка повторяет исходную версию. Что ты хочешь изменить?')
    }
    return ''
  },
  analyze(v, prior, t) {
    const label = key => t(...this.fields.find(f => f[0] === key)[2].find(row => row[0] === v[key]).slice(1))
    const check = {
      actions: t('Compare a promise and a choice under similar conditions.', 'Сопоставь обещание и конкретный выбор в похожих условиях.'),
      time: t('Compare a stated priority with actual time spent. A calendar shows plans only.', 'Сопоставь приоритет с фактически потраченным временем. Календарь показывает только планы.'),
      goals: t('Check whether the goal still serves the wish that led to it.', 'Проверь, помогает ли цель исполнить желание, с которого все началось.'),
      feedback: t('Match feedback to a specific interaction and check whose perspective it reflects.', 'Свяжи отзыв с конкретным разговором и уточни, чью точку зрения он отражает.'),
      ambition: t('Fit the ambition into an ordinary week and identify what it would replace.', 'Примерь замысел к обычной неделе и отметь, что придется заменить.'),
      change: t('Check what changed in your circumstances between these periods.', 'Проверь, что изменилось в обстоятельствах между двумя периодами.'),
      satisfaction: t('Separate the moment of success from how the following week felt.', 'Сравни ощущения в момент успеха и через неделю.')
    }
    const ask = {
      gentle: t('What detail might be missing here?', 'Какой детали здесь может не хватать?'),
      coach: t('What could you observe next week to understand the difference?', 'Что можно заметить на следующей неделе, чтобы разобраться в разнице?'),
      opponent: v.response === 'reject' ? t('What fact is missing before we draw a conclusion?', 'Какого факта не хватает для вывода?')
        : t('What counterexample would rule out a generalization here?', 'Какой контрпример мешает считать эти два случая правилом?'),
      partner: t('Which observation should we check together first?', 'Какое из двух наблюдений проверим вместе первым?')
    }
    const out = [[label('pair'), '1. ' + v.first + '\n2. ' + v.second]]
    if (v.response === 'reject') out.push([t('My response', 'Мой ответ'), t('Rejected. No conclusion drawn.', 'Версия отклонена. Вывод остается открытым.')])
    if (v.response === 'accept') out.push([t('My accepted interpretation', 'Принятая мной трактовка'), v.idea])
    if (v.response === 'open') out.push([t('Open hypothesis', 'Открытая гипотеза'), v.idea || t('No explanation chosen.', 'Объяснение пока не выбрано.')])
    if (v.correction) out.push([t('In my own words', 'Моими словами'), v.correction])
    if (v.alternative) out.push([t('Alternative to check', 'Альтернатива для проверки'), v.alternative])
    out.push([t('What to check', 'Что проверить') + ' · ' + label('tone'), check[v.pair] + ' ' + ask[v.tone]])
    if (v.separate) out.push([t('Separate reading', 'Отдельный разбор'),
      t('A second look in this chat is not independent. After confirming your own account, choose a clean chat without shared memory or prior context. Give fresh consent for specific excerpts, dates and purpose. Share only those anonymized excerpts. Keep your self-description and interpretations out. Compare the two readings yourself.',
        'Повторный разбор в том же чате не будет независимым. После подтверждения своего рассказа выбери чистый чат без общей памяти и прежнего контекста. Отдельно подтверди фрагменты, период и цель. Передай только выбранные обезличенные фрагменты без портрета и трактовок. Сопоставь две версии самостоятельно.')])
    return out
  }
})
