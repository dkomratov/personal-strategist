register({
  id: 'episode',
  label: ['Life history', 'Исследователь'],
  hint: [
    'Recall one turning point or summarize one excerpt you chose. Use the same theme to compare two periods. Leave the last box unchecked to skip analysis.',
    'Вспомни один поворотный момент или перескажи выбранный фрагмент. Для сравнения двух периодов назови тему одинаково. Чтобы пропустить разбор, оставь последнюю галочку пустой.'
  ],
  fields: [
    ['period', ['When was it? Year, YYYY-MM or YYYY-MM-DD', 'Когда это было? Год, ГГГГ-ММ или ГГГГ-ММ-ДД'], 'line', false],
    ['source', ['Source', 'Источник'], [
      ['interview', 'My recollection', 'Мое воспоминание'],
      ['journal', 'Selected journal entry', 'Выбранная запись дневника'],
      ['calendar', 'Calendar plan only', 'Только план из календаря'],
      ['goal', 'Old goal only', 'Только прежняя цель']
    ], false],
    ['theme', ['Theme in my words', 'Тема моими словами'], 'line', false],
    ['event', ['Circumstances and choice or plan', 'Обстоятельства и мой выбор или план'], 'text', false],
    ['result', ['Known consequences, if documented or recalled', 'Известные последствия по записи или по памяти'], 'text', false],
    ['coverage', ['What does the source cover or leave out?', 'Что охватывает источник и чего в нем нет?'], 'line', false],
    ['exception', ['Reversal, exception or disagreement', 'Поворот, исключение или расхождение'], 'line', false],
    ['link', ['Compare with one episode', 'Сопоставить с одним эпизодом'], 'ref:episode', false],
    ['review', ['Review only this entry and the episode I selected, if any', 'Разобрать только эту запись и выбранный мной эпизод, если он указан'], 'check', false]
  ],
  validate(v, prior, t) {
    if (!v.review) return ''
    if (!v.period || !v.source || !v.event?.trim()) {
      return t('For a review, enter a period, a source and one choice or plan.',
        'Для разбора укажи период, источник и один выбор или план.')
    }
    const date = v.period.length === 4 ? v.period + '-01-01' : v.period.length === 7 ? v.period + '-01' : v.period
    if (!/^[1-9]\d{3}(-\d\d(-\d\d)?)?$/.test(v.period) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) {
      return t('Use a year, month or date such as 2021, 2021-04 or 2021-04-16.',
        'Укажи год, месяц или дату, например 2021, 2021-04 или 2021-04-16.')
    }
    if ((v.source === 'calendar' || v.source === 'goal') && v.result?.trim()) {
      return t('A plan alone cannot establish a result. Leave consequences blank or choose a recollection or journal entry that describes them.',
        'По одному плану нельзя установить итог. Оставь последствия пустыми или выбери воспоминание либо дневник, где они описаны.')
    }
    if (v.link && !prior.some(r => r.kind === 'episode' && r.id === v.link && r.values.review)) {
      return t('Choose an episode approved for review or leave the comparison empty.',
        'Выбери эпизод, для которого разрешен разбор, или оставь сравнение пустым.')
    }
    return ''
  },
  analyze(v, prior, t) {
    if (!v.review) return [[t('No analysis', 'Без разбора'), t('No comparison or interpretation requested.', 'Сопоставление и выводы пропущены.')]]
    const other = v.link && prior.find(r => r.kind === 'episode' && r.id === v.link && r.values.review)?.values
    const rows = other ? [other, v].sort((a,b) => a.period.localeCompare(b.period)) : [v]
    const planned = x => x.source === 'calendar' || x.source === 'goal'
    const sources = {
      interview: t('Recollection', 'Воспоминание'), journal: t('Journal', 'Дневник'),
      calendar: t('Calendar', 'Календарь'), goal: t('Old goal', 'Прежняя цель')
    }
    const sections = rows.map(x => [
      [x.period, sources[x.source], x.title].join(' · '),
      [
        x.theme && t('Theme · ', 'Тема · ') + x.theme,
        (planned(x) ? t('Plan · ', 'План · ') : t('Account · ', 'Рассказ · ')) + x.event,
        planned(x)
          ? t('Whether it happened, the outcome and what happened during gaps are unknown.',
              'Неизвестно, состоялось ли событие, чем оно закончилось и что происходило в дни без записей.')
          : t('Consequences · ', 'Последствия · ') + (x.result || t('unknown', 'неизвестны')),
        t('Coverage · ', 'Охват · ') + (x.coverage || t('unspecified', 'не указан')),
        x.exception && t('Exception or correction · ', 'Исключение или поправка · ') + x.exception
      ].filter(Boolean).join('\n')
    ])
    const theme = s => (s || '').trim().replace(/\s+/g, ' ').toLowerCase()
    const overlap = other && (v.period.startsWith(other.period) || other.period.startsWith(v.period))
    const shared = other && !overlap && theme(v.theme) && theme(v.theme) === theme(other.theme)
    const comparison = !other
      ? t('One entry cannot establish a pattern.', 'Одна запись не доказывает закономерность.')
      : overlap
        ? t('The periods overlap. We cannot show a repeat across periods.', 'Периоды пересекаются. Повтор в разные периоды пока не виден.')
        : shared
          ? t('You named the same theme in two periods. It may reflect similar circumstances or which examples you chose. The cause is open.',
              'В двух периодах указана одна тема. Возможно, обстоятельства были похожи или дело в выборе примеров. Причина пока неясна.')
          : t('These entries cover different periods. No shared theme was specified.', 'Записи относятся к разным периодам. Общая тема не указана.')
    const question = rows.some(planned)
      ? t('What do you remember about how the plan actually unfolded?', 'Что ты помнишь о том, как все сложилось на деле?')
      : rows.some(x => x.exception)
        ? t('How does the exception change your account?', 'Как исключение меняет твое объяснение?')
        : shared
          ? t('When did a similar situation turn out differently?', 'Когда похожая ситуация закончилась иначе?')
          : t('Which moment from another period would help you check this?', 'Какой случай из другого периода поможет это проверить?')
    sections.push([t('What the entries show', 'Что видно по записям'), comparison],
      [t('Open question', 'Открытый вопрос'), question])
    return sections
  }
})
