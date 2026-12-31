register({
  id: 'strategy',
  label: ['Personal strategy', 'Личная стратегия'],
  hint: [
    'Write in the first person. Choose only your own words, without raw records or other people’s interpretations. Leave the box unchecked for a draft. Approval needs a quality, a principle, an action and a result.',
    'Пиши от первого лица. Выбери свои формулировки без исходных записей и чужих трактовок. Без галочки в конце сохранится черновик. Для подтверждения нужны качество, принцип, действие и результат.'
  ],
  fields: [
    ['quality', ['The quality I want to show', 'Какое качество я хочу проявлять'], 'line', false],
    ['principle', ['My rule for a difficult choice', 'Мое правило для трудного выбора'], 'line', false],
    ['exception', ['When I make an exception', 'Когда я делаю исключение'], 'line', false],
    ['boundary', ['A price I refuse to pay', 'Какую цену я не хочу платить'], 'line', false],
    ['action', ['What I will try and when', 'Что и когда я попробую'], 'line', false],
    ['fallback', ['My smaller step if something gets in the way', 'Мой запасной шаг на случай помехи'], 'line', false],
    ['result', ['How I will know it helped', 'По чему я замечу пользу'], 'line', false],
    ['review', ['When I will review the result', 'Когда я проверю результат'], 'date', false],
    ['past', ['A scene from my past', 'Эпизод из моего прошлого'], 'text', false],
    ['people', ['People who shaped me', 'Люди, которые на меня повлияли'], 'text', false],
    ['turn', ['My turning points', 'Мои поворотные моменты'], 'text', false],
    ['insight', ['What I learned about myself', 'Что я понял о себе'], 'text', false],
    ['strengths', ['What I do well', 'Мои сильные стороны'], 'text', false],
    ['tension', ['The contradictions I live with', 'Мои противоречия'], 'text', false],
    ['joy', ['What brings me joy', 'Что меня радует'], 'text', false],
    ['wishes', ['What I want for myself', 'Чего я хочу для себя'], 'text', false],
    ['future', ['An ordinary day in my future', 'Обычный день в моем будущем'], 'text', false],
    ['previous', ['Earlier version for reference only', 'Прежняя версия только для связи'], 'ref:strategy', false],
    ['approved', ['I confirm my wording for all three documents', 'Подтверждаю свои формулировки для всех трех документов'], 'check', false]
  ],
  validate(v, prior, t) {
    if (v.approved && ['quality','principle','action','result'].some(key=>!v[key]?.trim())) {
      return t('Enter a quality, principle, action and result or uncheck approval to keep a draft.',
        'Укажи качество, принцип, действие и результат или сними галочку, чтобы оставить черновик.')
    }
    return ''
  },
  documents(v, t) {
    if (v.approved !== true || this.validate(v, [], t)) return []
    const compose = (keys, book=false) => {
      const parts = keys.filter(key=>v[key]?.trim()).map((key,i)=>{
        const heading = t(...this.fields.find(field=>field[0]===key)[1])
        return book ? (i+1) + '. ' + heading + '\n' + v[key] : heading + ' · ' + v[key]
      })
      return [[v.title,v.day].filter(Boolean).join(' · '), ...parts].join(book ? '\n\n' : '\n')
    }
    return [
      [t('My story', 'Книга обо мне'), compose(['past','people','turn','insight','strengths','tension','joy','wishes','future','quality','principle','action'], true)],
      [t('My constitution', 'Моя конституция'), compose(['principle','exception','boundary'])],
      [t('My strategy on one page', 'Моя стратегия на одной странице'), compose(['quality','principle','exception','boundary','action','fallback','result','review'])]
    ]
  },
  analyze(v, prior, t) {
    const documents = this.documents(v, t)
    if (documents.length) return documents
    const draft = this.fields.filter(([key,,type])=>['line','date','text'].includes(type) && v[key]?.trim())
      .map(([key,label])=>t(...label) + ' · ' + v[key])
    return [[t('Draft for review', 'Черновик для проверки'), [
      ...draft,
      t('To prepare the three documents, open a new version, review the wording and confirm it.',
        'Чтобы подготовить три документа, открой новую версию, проверь формулировки и подтверди их.')
    ].join('\n')]]
  }
})
