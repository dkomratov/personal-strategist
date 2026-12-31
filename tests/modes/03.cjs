module.exports = ({assert, spec, en, ru}) => {
  const earlier = {day:'2026-01-02', title:'First rehearsals', period:'2021-04', theme:'Choir and shifts',
    source:'journal', event:'Took extra shifts', coverage:'One week', result:'Missed three rehearsals', review:true}
  const later = {day:'2026-01-01', title:'Return', period:'2024', theme:'choir   and shifts',
    source:'interview', event:'Took another shift', review:true}
  const row = (id, values) => ({id, kind:'episode', day:values.day, title:values.title, values})
  const prior = [row('r1', {...later, event:'Unselected'}), row('r2', later),
    row('r3', {...earlier, review:false, event:'Withheld'})]
  const analyze = (v, t=en) => {
    assert.equal(spec.validate(v, prior, t), '')
    return spec.analyze(v, prior, t).flat().join('\n')
  }
  const single = analyze(later)
  assert.match(single, /One entry cannot establish a pattern/)
  assert.match(single, /Consequences · unknown/)
  assert.doesNotMatch(single, /Unselected|Withheld|Missed three/)
  const linked = {...earlier, link:'r2'}
  const pair = analyze(linked)
  assert.ok(pair.indexOf('2021-04') >= 0 && pair.indexOf('2021-04') < pair.indexOf('2024'))
  assert.match(pair, /same theme in two periods/)
  assert.match(pair, /One week/)
  assert.match(pair, /Missed three/)
  assert.match(pair, /turn out differently/)
  assert.doesNotMatch(pair, /Unselected|Withheld/)
  assert.match(analyze({...linked, exception:'Morning rehearsal'}, ru), /Morning rehearsal[\s\S]*Как исключение/)
  assert.match(analyze({...linked, theme:'Other'}), /No shared theme/)
  assert.match(analyze({...linked, period:'2024-02-29'}), /periods overlap/)
  for (const period of ['2023-02-29', '2024-13', '202A', '']) {
    assert.ok(spec.validate({...linked, period}, prior, en))
  }
  for (const source of ['calendar','goal']) {
    assert.match(spec.validate({...linked, source}, prior, en), /plan alone/)
    const plan = analyze({...linked, source, result:''}, ru)
    assert.match(plan, /План · Took extra shifts/)
    assert.match(plan, /Неизвестно, состоялось ли событие/)
    assert.match(plan, /дни без записей/)
    assert.doesNotMatch(plan, /Missed three/)
  }
  assert.match(analyze({...linked, review:false}), /No analysis/)
  assert.doesNotMatch(analyze({...linked, review:false}), /Took|Missed/)
  assert.match(analyze({review:false}, ru), /Без разбора/)
  assert.match(spec.validate({...linked, link:'r3'}, prior, ru), /разрешен разбор/)
  assert.match(spec.validate({...linked, link:'missing'}, prior, en), /approved for review/)
}
