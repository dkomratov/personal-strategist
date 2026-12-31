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
]
