module.exports = ({assert,spec,en,ru}) => {
  const v={day:'2028-01-31',title:'Private title',cadence:'month',status:'done',
    observation:'Private observation',decision:'Private decision'}
  for(const [cadence,day,next] of [
    ['week','2026-12-28','2027-01-04'],['week','2026-03-07','2026-03-14'],
    ['month','2028-01-31','2028-02-29'],['month','2027-01-31','2027-02-28'],
    ['month','2027-12-31','2028-01-31'],['quarter','2027-11-30','2028-02-29'],
    ['half','2028-08-31','2029-02-28'],['year','2028-02-29','2029-02-28'],
    ['year','9999-01-01',''],['week','9999-12-28','']
  ]) assert.equal(spec.nextDate({...v,cadence,day}),next,day)
  for(const t of [en,ru]){
    const plans=spec.fields[0][2].map(([cadence])=>spec.analyze({...v,cadence},[],t))
    assert.equal(new Set(plans.map(sections=>sections[0][1])).size,5)
    assert.equal(new Set(plans.map(sections=>sections.find(([,body])=>body===v.decision)[0])).size,5)
    const pause={...v,status:'pause',next:'2028-03-01'}
    assert.equal(spec.nextDate(pause),'')
    assert.doesNotMatch(spec.analyze(pause,[],t).flat().join(' '),/Private|2028/)
    const skipped=spec.analyze({...v,status:'missed'},[],t).flat().join(' ')
    assert.match(skipped,/2028-02-29/)
    assert.doesNotMatch(skipped,/Private/)
    const cal=spec.calendar('2026-12-31',t)
    assert.ok(cal.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'))
    assert.doesNotMatch(cal.replace(/\r\n/g,''),/[\r\n]/)
    assert.match(cal,/DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/)
    assert.match(cal,/CLASS:PRIVATE/)
    assert.match(cal,/UID:[^\r\n]+\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/)
    assert.doesNotMatch(cal,/ATTENDEE|DESCRIPTION|VALARM|RRULE|ORGANIZER|METHOD:|TZID|URL:/)
    assert.ok(cal.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
  }
  assert.equal(spec.nextDate({...v,next:'2028-02-20'}),'2028-02-20')
  assert.ok(spec.validate({...v,next:v.day},[],en))
  assert.ok(spec.validate({...v,strategy:'r1'},[{id:'r1',kind:'strategy',values:{approved:false}}],ru))
  for(const day of ['9999-12-31','2026-02-29','2026-12-31\r\nATTENDEE:x','']) {
    assert.equal(spec.calendar(day,en),'')
  }
  const buttons=[],files=[]
  const render=values=>spec.actions({append:b=>buttons.push(b)},{values},[],en,
    (label,click)=>({label,click}),(name,blob)=>files.push({name,blob}))
  render({...v,status:'pause'})
  render({...v,day:'2000-12-01',status:'missed',next:'2000-12-08'})
  render({...v,next:'9999-12-31'})
  assert.equal(buttons.length,0)
  render({...v,day:'2096-01-31',next:'2096-03-10'})
  assert.equal(files.length,0)
  assert.match(buttons[0].label,/2096-03-10/)
  buttons[0].click()
  assert.equal(files.length,1)
  assert.equal(files[0].name,'review.ics')
  assert.match(files[0].blob.type,/^text\/calendar/)
}
