module.exports = ({assert,spec,en,ru}) => {
  const today = {title:'Morning choir',scene:'Sing before work.',resources:'A room',cost:'A slow morning',
    available:'5',hours:'4,5',mix:'Rehearse and record.',trial:'Try it once and revert.',first:'r1',second:'r2'}
  const prior = [['Tour','6.50'],['Studio','3'],['Unselected','12']].map(([title,hours],i)=>({
    id:'r'+(i+1),kind:'future',values:{...today,title,hours,available:'8',first:'',second:'',cost:'Cost of '+title}
  }))
  const read = (patch={},t=en) => {
    const v={...today,...patch}
    assert.equal(spec.validate(v,prior,t),'')
    return spec.analyze(v,prior,t).flat().join('\n')
  }
  const comparison=read()
  for(const phrase of ['Cost of Tour','Cost of Studio','short by 1.5 h','left over · 0.5 h',
    'left over · 2 h',today.trial,today.mix]) assert.ok(comparison.includes(phrase),phrase)
  assert.doesNotMatch(comparison,/Unselected|Visual brief/)
  assert.match(read({brief:true},ru),/не хватает 1,5 ч[\s\S]*Описание для иллюстрации/)
  assert.match(read({mix:'',second:''}),/A possible combination/)
  assert.doesNotMatch(read({first:'',second:'',mix:''}),/Tour|Studio|A possible combination/)
  assert.match(read({hours:'0.30',available:'0,1'}),/short by 0.2 h/)
  assert.match(read({hours:'168',available:'168',trial:''}),/no time left over[\s\S]*return to your usual routine/)
  for (const hours of ['','-1','168.01','3.333','1e2','NaN']) {
    assert.ok(spec.validate({...today,hours},prior,en))
    assert.ok(spec.validate({...today,available:hours},prior,ru))
  }
  assert.ok(spec.validate({...today,second:'r1'},prior,ru))
  assert.ok(spec.validate({...prior[0].values,first:'r1',title:'Copy'},prior,en))
  assert.match(read({hours:'2,5',available:'2'},ru),/не хватает 0,5 ч[\s\S]*Проверка расписания/)
  const bars = v => {
    const output=[]
    const make=(tag,text)=>({tag,text,style:{},setAttribute(k,v){this[k]=v}})
    spec.visual({append:(...items)=>output.push(...items)},v,prior,en,make)
    return output.filter(node=>node.tag==='meter')
  }
  const scale=bars(today)
  assert.deepEqual(scale.map(m=>m.value),[5,4.5,6.5,3])
  assert.ok(scale.every(m=>m.max===6.5 && m.high===5 && m['aria-label'] && m['aria-valuetext']))
  assert.ok(bars({...today,first:'',second:'',hours:'0',available:'0'}).every(m=>m.max>0 && m.value===0))
}
