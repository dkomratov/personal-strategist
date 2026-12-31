module.exports = ({assert,spec,en,ru}) => {
  const note = {pair:'time', tone:'partner', first:'Journal, spring. I missed choir.',
    second:'Interview, autumn. I returned to choir.', idea:'Music no longer mattered.',
    alternative:'The schedule changed.', response:'open', correction:'', separate:false}
  const read = (patch={},t=en) => {
    const v={...note,...patch}
    assert.equal(spec.validate(v,[],t),'')
    return spec.analyze(v,[],t).flat().join('\n')
  }
  const keys = name => spec.fields.find(field=>field[0]===name)[2].map(row=>row[0])
  for(const t of [en,ru]){
    const prompts = new Set()
    for(const pair of keys('pair')) for(const tone of keys('tone')){
      const text=read({pair,tone},t)
      for(const value of [note.first,note.second,note.idea,note.alternative]) assert.ok(text.includes(value))
      assert.doesNotMatch(text,/undefined|null/)
      prompts.add(text.split('\n').at(-1))
    }
    assert.equal(prompts.size,28)
    for (const response of ['reject','correct']) {
      const result=read({response,correction:'Singing still mattered.'},t)
      assert.ok(!result.includes(note.idea))
      assert.ok(result.includes('Singing still mattered.'))
      assert.ok(result.includes(note.alternative))
    }
  }
  assert.match(read({response:'reject',tone:'opponent'}),/What fact/)
  assert.match(read(),/Open hypothesis/)
  assert.match(read({idea:''},ru),/Объяснение пока не выбрано/)
  assert.match(read({response:'accept'}),/accepted interpretation/)
  assert.match(read({response:'reject',idea:''},ru),/Версия отклонена/)
  assert.doesNotMatch(read(),/independent/)
  assert.match(read({separate:true}),/not independent[\s\S]*clean chat[\s\S]*fresh consent/)
  for(const patch of [{second:note.first.toUpperCase()},{alternative:note.idea},{response:'correct'},
    {response:'accept',idea:''},{response:'reject',correction:note.idea}]) {
    assert.ok(spec.validate({...note,...patch},[],en))
  }
}
