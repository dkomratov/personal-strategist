register({
  id: 'future',
  label: ['Future architect', 'Архитектор будущего'],
  hint: [
    'Describe one ordinary day in a possible future. Compare up to two earlier scenarios against the same weekly limit. To try a combination, enter the hours for your new version.',
    'Опиши один обычный день в возможном будущем. До двух прежних сценариев можно сравнить при том же запасе времени. Если объединяешь идеи, укажи часы для нового варианта.'
  ],
  fields: [
    ['scene', ['From morning to evening. Who is with me?', 'С утра до вечера. Кто рядом?'], 'text', true],
    ['resources', ['Energy, money and support I need', 'Какие силы, деньги и поддержка нужны'], 'line', true],
    ['cost', ['What would I give up?', 'От чего придется отказаться?'], 'line', true],
    ['available', ['Hours free each week after commitments', 'Свободные часы в неделю после обязательных дел'], 'line', true],
    ['hours', ['Hours this scenario needs each week', 'Сколько часов в неделю требует сценарий'], 'line', true],
    ['first', ['Compare with a scenario', 'Сравнить со сценарием'], 'ref:future', false],
    ['second', ['Add another comparison', 'Добавить еще один сценарий'], 'ref:future', false],
    ['mix', ['Which parts would I combine?', 'Что я хочу совместить?'], 'line', false],
    ['trial', ['Small test, sign it helped and way back', 'Маленькая проба, признак пользы и способ вернуться'], 'text', false],
    ['brief', ['Suggest a visual brief', 'Предложить описание для иллюстрации'], 'check', false]
  ],
  validate(v, prior, t) {
    if ([v.available, v.hours].some(s => !/^\d{1,3}([.,]\d{1,2})?$/.test(s) || Number(s.replace(',','.')) > 168)) {
      return t('Use 0 to 168 hours with up to two decimal places, such as 3.25.', 'Укажи от 0 до 168 часов, до двух знаков после запятой, например 3,25.')
    }
    if (v.first && v.first === v.second) return t('Choose different scenarios.', 'Выбери разные сценарии.')
    const options = [v, ...[v.first,v.second].filter(Boolean).map(id=>prior.find(r=>r.id===id && r.kind==='future')?.values)]
    const key = x => JSON.stringify([x.scene,x.resources,x.cost,x.mix,Number(x.hours.replace(',','.'))])
    if (options.includes(undefined) || new Set(options.map(key)).size!==options.length)
      return t('Choose distinct scenarios. Check for copies.', 'Выбери разные сценарии. Проверь, нет ли копий.')
    return ''
  },
  budget(v, prior, t) {
    const hours = s => Math.round(Number(s.replace(',','.')) * 100)
    const fmt = n => String(n / 100).replace('.',t('.',',')) + t(' h',' ч')
    const free = hours(v.available)
    const selected = [v.first,v.second].filter(Boolean).map(id => prior.find(r => r.kind === 'future' && r.id === id).values)
    const rows = [v, ...selected].map(x => {
      const need = hours(x.hours)
      const balance = need > free ? t('short by ', 'не хватает ') + fmt(need - free)
        : need < free ? t('left over · ', 'остается ') + fmt(free - need)
        : t('no time left over', 'без запаса')
      return {x, need, balance}
    })
    return {free, fmt, rows}
  },
  analyze(v, prior, t) {
    const {free, fmt, rows} = this.budget(v,prior,t)
    const out = [[t('Weekly time available', 'Свободное время в неделю'), fmt(free) +
      t(' for each option, considered separately.', ' для каждого варианта по отдельности.')]]
    for (const {x,need,balance} of rows) out.push([x.title, [
      x.scene, t('Resources · ', 'Ресурсы · ') + x.resources, t('Cost · ', 'Цена · ') + x.cost,
      t('Needed per week · ', 'Нужно в неделю · ') + fmt(need) + ' · ' + balance
    ].join('\n')])
    out.push([t('Check the actual time slot', 'Проверка расписания'),
      t('A weekly total cannot tell you if the time is free when you need it. Name a day, a start and end time, and check who else must be available.',
        'Сумма часов за неделю не показывает, свободно ли нужное время. Назови день, начало и конец пробы. Проверь, кто еще должен быть свободен в этот момент.')])
    if (v.mix) out.push([t('My combination', 'Мое сочетание'), v.mix])
    else if (rows.length > 1) out.push([t('A possible combination', 'Возможное сочетание'),
      t('Pick a detail from each day. What would it replace? Estimate the new weekly hours without counting shared activities twice.',
        'Выбери по одной детали из каждого дня. Что они заменят? Оцени часы на неделю, учитывая общие занятия один раз.')])
    out.push([t('Question for my future self', 'Вопрос себе из будущего'), rows[0].need > free
      ? t('What did you stop doing to make this day possible?', 'От чего пришлось отказаться, чтобы такой день стал возможен?')
      : t('After a year of days like this, which part still gives you energy?', 'После года таких дней что по-прежнему дает тебе силы?')])
    out.push([t('Reversible trial', 'Обратимая проба'), v.trial ||
      t('Replace one optional activity with a small part of this day once. Check your energy afterward, then return to your usual routine.',
        'Один раз замени необязательное дело одной деталью этого дня. Заметь, сколько сил останется, и вернись к обычному распорядку.')])
    if (v.brief) out.push([t('Visual brief', 'Описание для иллюстрации'),
      t('Draw three scenes from this day, morning, afternoon and evening. Show the pace through light and movement. Leave out names and identifying details.',
        'Изобрази три сцены из этого дня – утро, день и вечер. Передай темп через свет и движение. Опусти имена и узнаваемые детали.')])
    return out
  },
  visual(root, v, prior, t, make) {
    const {free, fmt, rows} = this.budget(v,prior,t)
    const max = Math.max(100,free,...rows.map(r=>r.need))
    root.append(make('h3',t('Weekly hours on one scale', 'Часы в неделю на одной шкале')))
    const bar = (title, n) => {
      const label = title + ' · ' + fmt(n)
      const meter = make('meter')
      meter.max = max / 100
      meter.value = n / 100
      meter.high = free / 100
      meter.optimum = 0
      meter.style.width = '100%'
      meter.setAttribute('aria-label', title)
      meter.setAttribute('aria-valuetext', fmt(n))
      root.append(make('p',label),meter)
    }
    bar(t('Available', 'Доступно'),free)
    for (const {x,need} of rows) bar(x.title,need)
  }
})
