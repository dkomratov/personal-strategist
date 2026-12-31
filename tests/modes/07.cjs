module.exports = ({assert,spec,en,ru}) => {
  const strategy = {title:'Morning',approved:true,principle:'Protect one morning.',boundary:'Keep sleep.',past:'Unrelated memory'}
  const decision = {day:'2026-04-02',title:'Choir',strategy:'r1',opportunity:'Join a choir.',alternative:'Record at home.',
    statusQuo:'Keep listening.',choice:'other',time:'A needs two hours.',assumptions:'The room is quiet.',
    risk:'Street noise.',trial:'Try one recording.',expected:'A clean recording.',review:'2026-04-15'}
  const outcome = {day:'2026-04-16',title:'Test',original:'r2',actual:'I heard traffic.',lesson:'Change rooms.'}
  const prior = [strategy,decision,outcome,{...strategy,approved:false}].map((values,i)=>({
    id:'r'+(i+1),values,day:values.day,title:values.title,kind:i===0||i===3?'strategy':'decision'
  }))
  const before = JSON.stringify(prior)
  const read = (v,t=en) => {
    assert.equal(spec.validate(v,prior,t),'')
    return spec.analyze(v,prior,t).flat().join('\n')
  }
  for(const t of [en,ru]){
    const initial=read(decision,t)
    for(const s of [strategy.principle,strategy.boundary,decision.time,decision.opportunity,decision.alternative,
      decision.statusQuo,decision.risk,decision.trial]) assert.ok(initial.includes(s),s)
    assert.doesNotMatch(initial,/Unrelated memory|heard traffic/)
    const actual=read(outcome,t)
    for(const s of [decision.day,decision.assumptions,decision.expected,decision.review,outcome.day,outcome.actual,outcome.lesson]) {
      assert.ok(actual.includes(s),s)
    }
    assert.equal(read(decision,t),initial)
  }
  const prompts=spec.analyze({...decision,time:''},prior,en).find(([heading])=>heading==='Still to consider')
  assert.equal(prompts[1].split('\n').length,9)
  assert.match(read({...decision,choice:'decline'}),/Decline/)
  assert.match(read({...decision,choice:'defer'},ru),/Откладываю/)
  assert.match(read({...decision,choice:'keep'}),/Keep things as they are/)
  assert.match(read({...decision,choice:'take'}),/Choose A/)
  for (const patch of [{actual:''},{original:'r3'},{original:'r1'},{day:'2026-03-31'},{expected:'Different forecast'}]) {
    assert.ok(spec.validate({...outcome,...patch},prior,ru))
  }
  for (const patch of [{strategy:'r4'},{review:'2026-03-31'},{actual:'Too soon'},{alternative:''}]) {
    assert.ok(spec.validate({...decision,...patch},prior,en))
  }
  assert.equal(JSON.stringify(prior),before)
}
