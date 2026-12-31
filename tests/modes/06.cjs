module.exports = ({assert,spec,en,ru}) => {
  const v = {
    title:'A place for singing', day:'2026-04-02', previous:'r1', approved:true,
    past:'I missed a rehearsal.', people:'I learned from other singers.', turn:'I asked for a morning slot.',
    insight:'I need a rhythm I can keep.',
    strengths:'I plan ahead.', tension:'I miss slow mornings.', joy:'I love the first chord.',
    wishes:'I want company.', future:'I sing before work.', quality:'I want to be dependable.',
    principle:'I reserve one morning.', exception:'I can skip a week for urgent care.',
    boundary:'I will not give up sleep.', action:'I will try it on Tuesday.', fallback:'I can practise at home.',
    result:'I still have energy after work.', review:'2026-04-16', raw:'Raw source', hypothesis:'Rejected version'
  }
  const prior=[{id:'r1',kind:'strategy',title:'Previous title',values:{...v,past:'Private old version'}}]
  for(const t of [en,ru]) {
    assert.equal(spec.validate(v,prior,t),'')
    const docs=spec.documents(v,t)
    assert.equal(docs.length,3)
    assert.deepEqual(spec.analyze(v,prior,t),docs)
    assert.doesNotMatch(docs.flat().join('\n'),/Raw source|Rejected version|Private old version|Previous title/)
    const [[,book],[,constitution],[,sheet]]=docs
    for(const key of ['past','people','turn','insight','strengths','tension','joy','wishes','future']) {
      assert.ok(book.includes(v[key]))
      assert.ok(!sheet.includes(v[key]))
    }
    assert.match(book,/\n1\. [^\n]+\nI missed a rehearsal\./)
    assert.ok(book.indexOf(v.turn)<book.indexOf(v.insight) && book.indexOf(v.insight)<book.indexOf(v.strengths))
    for(const key of ['principle','exception','boundary']) assert.ok(constitution.includes(v[key]))
    for(const key of ['quality','action','fallback','result','review']) assert.ok(sheet.includes(v[key]))
    const draft={...v,approved:false}
    assert.deepEqual(spec.documents(draft,t),[])
    assert.deepEqual(spec.documents({...v,approved:'true'},t),[])
    const preview=spec.analyze(draft,prior,t)
    assert.equal(preview.length,1)
    assert.ok(preview[0][1].includes(v.future))
    assert.equal(spec.validate({approved:false},[],t),'')
    for(const key of ['quality','principle','action','result']) {
      const incomplete={...v,[key]:' '}
      assert.ok(spec.validate(incomplete,prior,t))
      assert.deepEqual(spec.documents(incomplete,t),[])
    }
    const short={title:v.title, day:v.day, approved:true, quality:v.quality, principle:v.principle, action:v.action, result:v.result}
    assert.equal(spec.documents(short,t).length,3)
    assert.doesNotMatch(spec.documents(short,t).flat().join('\n'),/undefined|null/)
  }
}
