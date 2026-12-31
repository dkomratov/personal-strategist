module.exports = ({assert,spec,en,ru}) => {
  const strategy = (id,day,details) => ({id,day,title:id,kind:'strategy',
    values:{approved:true,quality:'I listen.',principle:'I leave room for others.',action:'I pause.',result:'I hear the whole story.',...details}})
  const prior=[
    strategy('r1','2025-04-02',{exception:'I interrupt for safety.',past:'Private scene'}),
    strategy('r2','2026-05-02',{action:'I put the phone away.',boundary:'I keep the evening free.'}),
    strategy('r3','2026-05-03',{approved:false,action:'Draft only'}),
    strategy('r4','2026-05-04',{action:'Unselected version'}),
    {id:'r5',kind:'episode',title:'A call',values:{review:true,source:'calendar',period:'2026-04',event:'Planned call',result:'Unverified outcome'}},
    {id:'r6',kind:'episode',values:{review:false,event:'Withheld'}}
  ]
  const snapshot=JSON.stringify(prior)
  const v={day:'2026-05-05',before:'r1',after:'r2',priority:'I choose quiet.',lesson:'I need fewer distractions.',
    correction:'My attention still wanders.',open:'What happens on busy days?'}
  for(const t of [en,ru]){
    assert.equal(spec.validate(v,prior,t),'')
    const sections=spec.analyze(v,prior,t)
    const body=heading=>sections.find(([name])=>name.startsWith(heading))[1]
    assert.match(body(t('Same wording','Формулировка сохранилась')),/I listen\./)
    assert.match(body(t('Different wording','Формулировка изменилась')),/2025-04-02.*I pause\.\n2026-05-02.*I put the phone away\./)
    assert.match(body(t('Only in the second','Есть только во второй')),/2026-05-02.*I keep the evening free/)
    assert.match(body(t('Missing information','Где не хватает данных')),/I interrupt for safety\.\n2026-05-02/)
    const text=sections.flat().join('\n')
    for(const value of [v.priority,v.lesson,v.correction,v.open]) assert.ok(text.includes(value))
    assert.doesNotMatch(text,/Private scene|Draft only|Unselected version|Planned call|Withheld|undefined/)
    const withPlan=spec.analyze({...v,episode:'r5'},prior,t).flat().join('\n')
    assert.match(withPlan,/Planned call/)
    assert.doesNotMatch(withPlan,/Unverified outcome/)
    const sameDay=prior.map(r=>r.id==='r2'?{...r,day:prior[0].day}:r)
    assert.ok(spec.validate(v,sameDay,t))
    assert.match(spec.analyze({...v,open:''},prior,t).at(-1)[1],/stayed the same|сохранилось/)
    for(const patch of [{day:'2024-06-01'},{after:'r1'},{before:'r2',after:'r1'},{after:'r3'},{after:'r5'},{episode:'r6'},{before:''}]) {
      assert.ok(spec.validate({...v,...patch},prior,t))
    }
  }
  assert.equal(JSON.stringify(prior),snapshot)
  assert.deepEqual(spec.analyze(v,prior,en),spec.analyze(v,JSON.parse(snapshot),en))
}
