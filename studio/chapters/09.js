register({
  id: 'evolution',
  label: ['Evolution', 'Эволюция'],
  hint: [
    'Choose two confirmed strategies. Compare the one-page plans, wishes and future days. Only you can say what changed in your life.',
    'Выбери две подтвержденные стратегии. Сравни листы стратегии, желания и будущие дни. Только ты можешь сказать, что изменилось в жизни.'
  ],
  fields: [
    ['before', ['Earlier strategy', 'Первая стратегия'], 'ref:strategy', true],
    ['after', ['Later strategy', 'Вторая стратегия'], 'ref:strategy', true],
    ['episode', ['One episode I want to include', 'Эпизод, который я хочу учесть'], 'ref:episode', false],
    ['priority', ['What I now choose to prioritize', 'Что теперь для меня в приоритете'], 'line', false],
    ['lesson', ['What I learned and how I know', 'Мой урок и на чем он основан'], 'text', false],
    ['correction', ['My correction to the comparison', 'Моя поправка к сравнению'], 'text', false],
    ['open', ['What still does not add up?', 'Что пока не сходится?'], 'line', false]
  ],
  selected(v, prior) {
    const strategy = id => prior.find(r=>r.id===id && r.kind==='strategy' && r.values.approved===true)
    const episode = v.episode && prior.find(r=>r.id===v.episode && r.kind==='episode' && r.values.review===true)
    return [strategy(v.before),strategy(v.after),episode]
  },
  validate(v, prior, t) {
    const [a,b,episode] = this.selected(v,prior)
    if (!a || !b || a.id===b.id) return t('Select two different confirmed versions.', 'Выбери две разные подтвержденные версии.')
    if (a.day >= b.day) return t('Choose two different dates, earlier first.', 'Выбери две разные даты, сначала более раннюю.')
    if (b.day > v.day) return t('The comparison cannot predate the strategies.', 'Сравнение не может быть раньше выбранных стратегий.')
    if (v.episode && !episode) return t('Select an episode approved for review or leave it blank.',
      'Выбери эпизод, разрешенный для разбора, или пропусти его.')
    return ''
  },
  analyze(v, prior, t) {
    const [a,b,episode] = this.selected(v,prior)
    const labels = {
      quality:t('Quality','Качество'), principle:t('Rule','Правило'), exception:t('Exception','Исключение'),
      boundary:t('Boundary','Граница'), action:t('Action','Действие'), fallback:t('Fallback','Запасной шаг'),
      result:t('Sign of benefit','Признак пользы'), review:t('Review date','Дата проверки'),
      wishes:t('Wishes','Желания'), future:t('Future day','Будущий день')
    }
    const kept=[], changed=[], added=[], missing=[]
    const date = r => r.day + ' · ' + r.id
    const both = date(a) + ' → ' + date(b)
    for (const [key,name] of Object.entries(labels)) {
      const old = a.values[key]?.trim(), now = b.values[key]?.trim()
      if (!old && !now) missing.push(name + ' · ' + t('blank in both versions','нет в обеих версиях'))
      else if (!old) added.push(name + ' · ' + date(b) + ' · ' + now)
      else if (!now) missing.push(name + ' · ' + date(a) + ' · ' + old + '\n' + date(b) + ' · ' + t('no entry','нет записи'))
      else if (old===now) kept.push(name + ' · ' + old)
      else changed.push(name + '\n' + date(a) + ' · ' + old + '\n' + date(b) + ' · ' + now)
    }
    const out = [[t('Selected versions','Выбранные версии'),[a,b].map(r=>date(r)+' · '+r.title).join('\n')]]
    if (kept.length) out.push([t('Same wording','Формулировка сохранилась')+' · '+both,kept.join('\n')])
    if (changed.length) out.push([t('Different wording','Формулировка изменилась'),changed.join('\n\n')])
    if (added.length) out.push([t('Only in the second selected version','Есть только во второй из выбранных версий'),added.join('\n')])
    if (missing.length) out.push([t('Missing information','Где не хватает данных'),missing.join('\n\n')])
    out.push([t('How to read this','Как понимать сравнение'),
      t('Text alone cannot show what happened. A blank leaves the question open. A new standard does not mean the earlier effort failed.',
        'По тексту нельзя установить, что произошло на деле. Пустое поле оставляет вопрос открытым. Смена критерия не означает неудачу в прошлом.')])
    if (episode) {
      const e=episode.values
      const plan=e.source==='calendar'||e.source==='goal'
      out.push([(plan ? t('Plan only','Только план') : t('Selected account','Выбранный рассказ')) + ' · ' + e.period,
        [episode.title, e.event, !plan && e.result, e.exception].filter(Boolean).join('\n')])
    }
    if (v.priority) out.push([t('My priority now','Мой приоритет сейчас'),v.priority])
    if (v.lesson) out.push([t('What I learned','Мой урок'),v.lesson])
    if (v.correction) out.push([t('My correction','Моя поправка'),v.correction])
    out.push([t('Still open','Остается открытым'),v.open ||
      t('Looking at specific choices, what stayed the same or changed in practice?', 'Судя по конкретным поступкам, что сохранилось или изменилось на деле?')])
    return out
  }
})
