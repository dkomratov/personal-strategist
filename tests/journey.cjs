// Fictional data only. Row IDs follow their order here.
module.exports = [
  [2, {task:'choice', time:'short', tools:'chat', memory:'none', style:'brief'}],
  [3, {title:'Spring rehearsals', period:'2021-04', source:'journal', theme:'Choir and shifts',
    event:'I took extra shifts.', result:'I missed three rehearsals.', coverage:'One week in April', review:true}],
  [3, {title:'Morning rehearsals', period:'2024-09', source:'interview', theme:'Choir and shifts',
    event:'I took extra shifts again.', result:'I stopped going to choir.', exception:'I returned when rehearsals moved to mornings.',
    link:'r2', review:true}, async ({assert,page,locale})=>{
      const text=await page.locator('#output').innerText()
      assert.ok(text.indexOf('2021-04') >= 0 && text.indexOf('2021-04') < text.indexOf('2024-09'))
      assert.ok(text.includes(locale.startsWith('ru')?'В двух периодах':'same theme in two periods'))
      assert.ok(text.includes('moved to mornings'))
    }],
  [4, {pair:'time', tone:'partner', first:'Journal, spring 2021. I missed choir after taking extra shifts.',
    second:'My recollection, autumn 2024. I kept the shifts and returned to morning rehearsals.',
    idea:'Music no longer mattered.', alternative:'Perhaps the timing mattered.', response:'reject',
    correction:'I still wanted to sing.', separate:true}, async ({assert,page,download})=>{
      const text=(await download(page.locator('#tools button').nth(1))).toString()
      assert.doesNotMatch(text,/Music no longer mattered/)
      assert.match(text,/I still wanted to sing/)
      assert.match(text,/Perhaps the timing mattered/)
    }],
  [5, {title:'Choir tour',scene:'Work, then rehearsal with friends.',resources:'Travel and rest',
    cost:'Two evenings away',available:'7',hours:'6.5'}],
  [5, {title:'Home studio',scene:'After breakfast I record at home.',resources:'A quiet room',
    cost:'Less time with friends',available:'4',hours:'3'}],
  [5, {title:'Morning choir',scene:'I sing before work and record after lunch.',resources:'A room near work',
    cost:'One slow morning',available:'5',hours:'4,5',first:'r5',second:'r6',mix:'One rehearsal and one recording.',
    trial:'Try one morning. Check energy at noon. Return to the old routine.',brief:true},
    async ({assert,page,locale})=>{
      const meters=page.locator('#output meter')
      assert.deepEqual(await meters.evaluateAll(nodes=>nodes.map(m=>m.value)),[5,4.5,6.5,3])
      const text=await page.locator('#output').innerText()
      assert.ok(text.includes(locale.startsWith('ru')?'не хватает 1,5 ч':'short by 1.5 h'))
      assert.ok(text.includes('One rehearsal and one recording.'))
    }],
  [6, {title:'A place for singing',quality:'I want to be dependable.',principle:'I protect one morning for choir.',
    exception:'I can miss it for urgent care.',boundary:'I will not give up sleep.',
    action:'On Tuesday I will join one morning rehearsal.',fallback:'If the bus is late I will warm up at home.',
    result:'I can sing and still focus at work.',review:'2026-04-16',past:'I missed rehearsals after late shifts.',
    people:'I learned to listen beside other singers.',turn:'I returned when the schedule changed.',
    insight:'I need a rhythm I can keep.',
    strengths:'I make time for short practices.',tension:'I want both quiet mornings and company.',
    joy:'I love the first chord.',wishes:'I want to sing with others.',
    future:'I sing before work and have dinner at home.',approved:true},
    async ({assert,page,locale})=>{
      const text=await page.locator('#output').innerText()
      const titles=locale.startsWith('ru')?['Книга обо мне','Моя конституция','Моя стратегия на одной странице']
        :['My story','My constitution','My strategy on one page']
      assert.equal(await page.locator('#title').innerText(),'A place for singing')
      for(const line of [...titles,'I need a rhythm I can keep.','I love the first chord.','I can miss it for urgent care.',
        'On Tuesday I will join one morning rehearsal.','I can sing and still focus at work.','2026-04-16']) {
        assert.ok(text.includes(line),line)
      }
      assert.doesNotMatch(text,/Music no longer mattered/)
    }],
  [7, {title:'Tuesday rehearsal offer',strategy:'r8',opportunity:'Join the early choir.',alternative:'Record with a friend.',
    statusQuo:'Keep practising alone.',time:'A takes an hour. B takes two. C is flexible.',
    assumptions:'The bus will be on time.',risk:'Leave if the trip cuts into sleep.',trial:'Go once.',
    choice:'take',expected:'I will be alert at work.',review:'2026-04-16'},async ({assert,page})=>{
      const text=await page.locator('#output').innerText()
      for(const line of ['I protect one morning for choir.','Record with a friend.','Keep practising alone.']) assert.ok(text.includes(line))
    }],
  [7, {title:'After rehearsal',day:'2026-04-16',original:'r9',actual:'The bus was late. I was tired until noon.',
    lesson:'Try the later group.'},async ({assert,page})=>{
      const text=await page.locator('#output').innerText()
      for(const line of ['2026-04-02','2026-04-16','The bus will be on time.','I will be alert at work.',
        'I was tired until noon.','Try the later group.']) assert.ok(text.includes(line),line)
    }],
  [8, {title:'Private choir review',day:'2096-01-31',cadence:'month',status:'done',strategy:'r8',
    observation:'The choir met after breakfast.',decision:'Keep the later group.'},async ({assert,page,download})=>{
      const link=page.locator('#tools button').filter({hasText:'.ics'})
      assert.ok((await link.innerText()).includes('2096-02-29'))
      const text=(await download(link)).toString()
      assert.ok(text.includes('DTSTART;VALUE=DATE:20960229\r\nDTEND;VALUE=DATE:20960301\r\n'))
      assert.match(text,/UID:[^\r\n]+\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/)
      assert.doesNotMatch(text,/choir|later group|ATTENDEE|VALARM|DESCRIPTION|ORGANIZER|RRULE|METHOD:/i)
    }],
  [6, {day:'2026-05-02',title:'A later rehearsal',quality:'I want to be dependable.',
    principle:'I protect a rehearsal after breakfast.',boundary:'I will not give up sleep.',
    action:'On Thursday I will try the later group.',result:'I finish work with enough energy to sing again.',
    review:'2026-05-16',wishes:'I want to sing with others.',future:'I eat breakfast before rehearsal.',
    previous:'r8',approved:true}],
  [9, {day:'2026-05-03',title:'What changed after a month',before:'r8',after:'r12',episode:'r3',
    priority:'I want to protect my energy.',lesson:'I noticed the cost of the early bus.',
    correction:'I still love singing at a later hour.',open:'Can I keep this routine in winter?'},
    async ({assert,page,locale})=>{
      const text=await page.locator('#output').innerText()
      for(const item of ['2026-04-02','2026-05-02','I want to be dependable.',
        'On Tuesday I will join one morning rehearsal.','On Thursday I will try the later group.',
        'I want to protect my energy.','Can I keep this routine in winter?',
        locale.startsWith('ru')?'Где не хватает данных':'Missing information']) assert.ok(text.includes(item),item)
      assert.doesNotMatch(text,/Music no longer mattered|I missed three rehearsals|Private choir review/)
    }],
]
