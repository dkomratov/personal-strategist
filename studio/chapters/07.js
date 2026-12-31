register({
  id: 'decision',
  label: ['Strategic advisor', 'Стратегический советник'],
  hint: [
    'Name the opportunity and your choice. Compare A, B and C on the points that matter. To revisit a choice, select the original decision and enter what happened.',
    'Назови возможность и свой выбор. Сравни А, Б и В по важным для тебя пунктам. Чтобы вернуться к решению, выбери исходную запись и опиши, что произошло.'
  ],
  fields: [
    ['original', ['Revisit a decision', 'Вернуться к решению'], 'ref:decision', false],
    ['actual', ['What actually happened, including costs', 'Что произошло на деле и какой ценой'], 'text', false],
    ['lesson', ['What I would keep or change', 'Что я оставлю или изменю'], 'text', false],
    ['strategy', ['My confirmed strategy', 'Моя подтвержденная стратегия'], 'ref:strategy', false],
    ['opportunity', ['A · The opportunity', 'А · Возможность'], 'line', false],
    ['alternative', ['B · Another way', 'Б · Другой путь'], 'line', false],
    ['statusQuo', ['C · What happens if nothing changes?', 'В · Что будет, если ничего не менять?'], 'line', false],
    ['values', ['Values · What does each option protect?', 'Ценности · Что защищает каждый вариант?'], 'line', false],
    ['identity', ['Identity · How would I act?', 'Личность · Как я буду себя проявлять?'], 'line', false],
    ['time', ['Time · Where would the hours come from?', 'Время · Где взять нужные часы?'], 'line', false],
    ['money', ['Money · Which costs can I bear?', 'Деньги · Какие расходы мне по силам?'], 'line', false],
    ['relationships', ['Relationships · Who else is affected?', 'Отношения · Кого еще затронет выбор?'], 'line', false],
    ['energy', ['Energy · How would I recover?', 'Энергия · Как я восстановлю силы?'], 'line', false],
    ['foregone', ['Opportunity cost · What would I miss?', 'Упущенные возможности · Что я упущу?'], 'line', false],
    ['reversal', ['Reversibility · What would it take to go back?', 'Обратимость · Что нужно для возврата?'], 'line', false],
    ['future', ['Future · How would my ordinary day change?', 'Будущее · Как изменится мой обычный день?'], 'line', false],
    ['assumptions', ['What I am assuming', 'Мои допущения'], 'text', false],
    ['risk', ['Risk and when to stop', 'Риск и условие остановки'], 'line', false],
    ['trial', ['Small reversible test', 'Маленькая обратимая проба'], 'line', false],
    ['choice', ['My decision', 'Мое решение'], [
      ['take','Choose A','Выбираю А'], ['other','Choose B','Выбираю Б'], ['keep','Keep things as they are','Оставляю все как есть'],
      ['decline','Decline','Отказываюсь'], ['defer','Defer','Откладываю']
    ], false],
    ['expected', ['Expected result or condition for revisiting', 'Ожидаемый результат или условие возврата'], 'line', false],
    ['review', ['Planned review date', 'Дата проверки по плану'], 'date', false]
  ],
  validate(v, prior, t) {
    if (v.original) {
      const row = prior.find(r=>r.kind==='decision' && r.id===v.original)
      if (!row || row.values.original) return t('Select the original decision.', 'Выбери исходное решение.')
      if (v.day < row.day) return t('The outcome cannot predate the decision.', 'Дата результата раньше даты решения.')
      if (!v.actual?.trim()) return t('Describe what happened.', 'Опиши, что произошло на деле.')
      if (this.fields.some(([key])=>!['original','actual','lesson'].includes(key) && v[key])) {
        return t('Record a changed decision separately.', 'Измененное решение запиши отдельно.')
      }
      return ''
    }
    if (v.actual || v.lesson) return t('Select the decision to review.', 'Выбери решение для проверки.')
    if (v.strategy && !prior.some(r=>r.kind==='strategy' && r.id===v.strategy && r.values.approved===true)) {
      return t('Choose a confirmed strategy or leave it blank.', 'Выбери подтвержденную стратегию или пропусти ее.')
    }
    if (!v.opportunity?.trim() || !v.choice) return t('Name the opportunity and your decision.', 'Назови возможность и свое решение.')
    if (v.choice==='other' && !v.alternative?.trim()) return t('Describe option B.', 'Опиши вариант Б.')
    if (v.review && v.review < v.day) return t('Choose a review date on or after the decision.', 'Назначь проверку на день решения или позже.')
    return ''
  },
  analyze(v, prior, t) {
    const d = v.original ? prior.find(r=>r.id===v.original && r.kind==='decision').values : v
    const label = key => t(...this.fields.find(f=>f[0]===key)[1])
    const choice = this.fields.find(f=>f[0]==='choice')[2].find(option=>option[0]===d.choice)
    const lines = keys => keys.filter(k=>d[k]).map(k=>label(k)+' · '+d[k]).join('\n')
    const out = [[[d.day, v.original && d.title, t(...choice.slice(1))].filter(Boolean).join(' · '), [
      t('A · ','А · ') + d.opportunity,
      t('B · ','Б · ') + (d.alternative || t('Still open','Пока не определен')),
      t('C · ','В · ') + (d.statusQuo || t('Keep things as they are','Оставить все как есть'))
    ].join('\n')]]
    if (!v.original) {
      const s = prior.find(r=>r.id===d.strategy && r.kind==='strategy' && r.values.approved===true)?.values
      if (s) out.push([t('My strategy','Моя стратегия') + ' · ' + s.title,
        [s.quality,s.principle,s.exception,s.boundary,s.future].filter(Boolean).join('\n')])
      const criteria = ['values','identity','time','money','relationships','energy','foregone','reversal','future']
      const answered = lines(criteria)
      const open = criteria.filter(key=>!d[key]).map(label)
      if (answered) out.push([t('My comparison','Мое сравнение'),answered])
      if (open.length) out.push([t('Still to consider','Что еще можно проверить'),open.join('\n')])
    }
    const assumptions = lines(['assumptions','risk','trial'])
    if (assumptions) out.push([t('Before the decision','На момент решения'),assumptions])
    out.push([t('Original expectation','Первоначальное ожидание'),[
      d.expected || t('No prediction recorded.','Ожидание не записано.'),
      d.review && label('review') + ' · ' + d.review
    ].filter(Boolean).join('\n')])
    if (v.original) {
      out.push([v.day + ' · ' + t('Actual outcome','Фактический результат'),v.actual])
      out.push([label('lesson'),v.lesson || t('What would I decide now, knowing this?', 'Что я теперь выберу с учетом этого опыта?')])
    }
    return out
  }
})
