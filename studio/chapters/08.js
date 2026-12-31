register({
  id: 'review',
  label: ['Follow-through', 'Сопровождение'],
  hint: [
    'Choose a rhythm for this review. The next date is a suggestion. You can change it, skip a review or pause. Nothing is scheduled automatically.',
    'Выбери ритм встреч. Следующая дата предлагается для ориентира. Ее можно изменить, пропустить встречу или взять паузу. Ничего не назначается автоматически.'
  ],
  fields: [
    ['cadence', ['Rhythm', 'Ритм'], [
      ['week','Weekly · 10–15 minutes','Неделя · 10–15 минут'],
      ['month','Monthly · 30–45 minutes','Месяц · 30–45 минут'],
      ['quarter','Quarterly · 60–90 minutes','Квартал · 60–90 минут'],
      ['half','Every six months · 1–2 hours','Полгода · 1–2 часа'],
      ['year','Annual · several sessions','Год · несколько встреч']
    ], true],
    ['status', ['This review', 'Эта встреча'], [
      ['done','Review now','Провести сейчас'], ['missed','Skip this one','Пропустить эту встречу'], ['pause','Pause','Взять паузу']
    ], true],
    ['strategy', ['Confirmed strategy to revisit', 'Подтвержденная стратегия для сверки'], 'ref:strategy', false],
    ['observation', ['What happened and what it cost', 'Что произошло и какой ценой'], 'text', false],
    ['decision', ['What I choose now', 'Что я выбираю сейчас'], 'line', false],
    ['next', ['My own next date, if different', 'Своя дата следующей встречи, если нужна'], 'date', false]
  ],
  validate(v, prior, t) {
    if (v.status==='pause') return ''
    if (v.next && v.next <= v.day) return t('Pick a day after this entry.', 'Выбери день после даты записи.')
    if (v.strategy && !prior.some(r=>r.id===v.strategy && r.kind==='strategy' && r.values.approved===true)) {
      return t('Select a confirmed strategy.', 'Выбери подтвержденную стратегию.')
    }
    return ''
  },
  shift(day, months, days) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day)) return ''
    const date = new Date(day + 'T00:00:00Z')
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10)!==day) return ''
    if (months) {
      const start = date.getUTCDate()
      date.setUTCMonth(date.getUTCMonth() + months + 1, 0)
      date.setUTCDate(Math.min(start, date.getUTCDate()))
    }
    date.setUTCDate(date.getUTCDate() + days)
    return date.getUTCFullYear() > 9999 ? '' : date.toISOString().slice(0,10)
  },
  nextDate(v) {
    if (v.status==='pause') return ''
    if (v.next) return v.next
    if (v.cadence==='week') return this.shift(v.day,0,7)
    return this.shift(v.day,{month:1,quarter:3,half:6,year:12}[v.cadence],0)
  },
  past(day) {
    const now = new Date()
    return day < new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
  },
  analyze(v, prior, t) {
    if (v.status==='pause') return [[t('Paused','Пауза'),t('No next date. Start a new review whenever you choose.',
      'Следующей даты нет. Когда захочешь продолжить, начни новую встречу.')]]
    const plans = {
      week: [t('Which small action helped this week?', 'Какой маленький шаг помог на этой неделе?'),
        t('One step to repeat or change', 'Один шаг, который стоит повторить или изменить')],
      month: [t('What changed after several attempts?', 'Что изменилось после нескольких попыток?'),
        t('A practice to keep, adjust or stop', 'Что оставить, изменить или прекратить')],
      quarter: [t('Where did your actual time go compared with your priorities?', 'На что ушло время в сравнении с твоими приоритетами?'),
        t('One priority and what it replaces', 'Один приоритет и что он заменит')],
      half: [t('How well does your ordinary day fit the life you want?', 'Насколько обычный день похож на тот, которого ты хочешь?'),
        t('A change to your routine or boundaries', 'Изменение распорядка или личных границ')],
      year: [t('Which turning point changed what matters to you?', 'Какой поворот изменил твои представления о важном?'),
        t('A dated revision of your strategy', 'Новая версия стратегии с датой')]
    }
    const rhythm = t(...this.fields[0][2].find(row=>row[0]===v.cadence).slice(1))
    const [question, outcome] = plans[v.cadence]
    const out = []
    if (v.status==='missed') out.push([rhythm, t('Skipped. Resume from this date without catching up.',
      'Встреча пропущена. Продолжай с этой даты, наверстывать не нужно.')])
    else {
      out.push([rhythm,question])
      const s = prior.find(r=>r.id===v.strategy && r.kind==='strategy' && r.values.approved===true)?.values
      if (s) out.push([t('My plan','Мой план'),[s.action,s.result,s.boundary].filter(Boolean).join('\n')])
      if (v.observation) out.push([t('What happened','Что произошло'),v.observation])
      out.push([outcome,v.decision || t('Still open.','Пока открыто.')])
    }
    const next = this.nextDate(v)
    out.push([v.next ? t('My next date','Моя следующая дата') : t('Suggested date','Предложенная дата'),
      next || t('Outside the supported range.', 'За пределами допустимых дат.')])
    if (next && this.past(next)) out.push([t('Date passed','Дата прошла'),
      t('Use New version and choose a later date before downloading a calendar file.',
        'Открой новую версию и выбери будущую дату перед скачиванием файла календаря.')])
    else if (next && this.shift(next,0,1)) out.push([t('Calendar file','Файл календаря'),
      t('Optional all-day file without notes, guests or alarms. You choose whether to import it.',
        'По желанию можно скачать файл на весь день без заметок, гостей и напоминаний. Импортируй его самостоятельно, если захочешь.')])
    return out
  },
  calendar(day, t) {
    const end = this.shift(day,0,1)
    if (!end) return ''
    const stamp = new Date().toISOString().slice(0,19).replace(/[-:]/g,'') + 'Z'
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Personal Strategist//Review//EN','BEGIN:VEVENT',
      'UID:' + crypto.randomUUID(), 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + day.replace(/-/g,''), 'DTEND;VALUE=DATE:' + end.replace(/-/g,''),
      'SUMMARY:' + t('Personal time','Личное время'), 'CLASS:PRIVATE','TRANSP:TRANSPARENT',
      'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  },
  actions(actions,r,earlier,t,button,download) {
    const next = this.nextDate(r.values)
    if (!next || this.past(next) || !this.shift(next,0,1)) return
    actions.append(button(t('Download .ics · ', 'Скачать .ics · ') + next, ()=>{
      download('review.ics', new Blob([this.calendar(next,t)],{type:'text/calendar;charset=utf-8'}))
    }))
  }
})
