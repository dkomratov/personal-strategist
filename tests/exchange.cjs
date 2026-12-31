// End-to-end chat handoffs in both languages. Only fictional fixtures.
const assert = require('node:assert/strict')
const {readFile} = require('node:fs/promises')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')

async function run(browser,locale,width){
  const context=await browser.newContext({locale,viewport:{width,height:850},offline:true})
  context.setDefaultTimeout(4500)
  const issues=[]
  const page=await context.newPage()
  page.on('pageerror',e=>issues.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url())) issues.push(r.url())})
  const guide=await readFile(locale==='ru-RU'?'START.ru.md':'START.md','utf8')
  const sample=guide.match(/^```json\n([\s\S]*?)\n```$/m)[1]
  const data=JSON.parse(sample)
  assert.equal(data.format,'PS-DRAFT-1')
  const file=text=>({name:'draft.json',mimeType:'application/json',buffer:Buffer.from(text)})
  const save=async()=>{
    const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#export')])
    return JSON.parse(await readFile(await dl.path(),'utf8'))
  }
  const fits=async()=>assert.ok(await page.evaluate(()=>
    document.documentElement.scrollWidth<=innerWidth &&
    [...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)))
  const confirm=async (selector,accept)=>{
    const seen=[]
    const answer=d=>{seen.push(d.type());return accept?d.accept():d.dismiss()}
    page.on('dialog',answer)
    try {await page.click(selector)} finally {page.off('dialog',answer)}
    assert.deepEqual(seen,['confirm'])
  }
  await page.goto(pathToFileURL('STUDIO.html').href)
  await page.fill('#field-title','Original private details')
  await page.selectOption('#field-task','trial')
  await page.selectOption('#field-time','brief')
  await page.click('button[type=submit]')
  const initial=await save()
  assert.equal(initial.records.length,1)
  await page.setInputFiles('#file',file(sample))
  await page.waitForFunction(()=>document.querySelector('#status').textContent.match(/From chat|Из чата/))
  assert.deepEqual(await save(),initial)
  await page.click('#from-chat')
  await fits()
  const make=values=>JSON.stringify({format:'PS-DRAFT-1',kind:'strategy',values})
  for(const invalid of [
    JSON.stringify(initial),'[{}]','null','{"kind":',make({}),make({title:'No content'}),
    make({quality:'a',approved:true}),make({quality:'a',previous:'r1'}),make({action:{}}),
    make({quality:'a',day:'2025-02-29'}),make({quality:'a',unknown:'value'}),
    make({quality:'x'.repeat(8001)}),make({action:'A'}).replace('"A"','"A","action":"B"'),
    make({quality:'a'}).replace('"a"','"a","__proto__":{}')
  ]){
    await page.fill('#exchange-input',invalid)
    await page.click('#exchange-open')
    assert.ok(await page.isVisible('#exchange'))
    assert.ok((await page.textContent('#exchange-error')).trim())
    assert.equal(await page.locator('#history button').count(),1)
  }
  await page.fill('#exchange-input',sample)
  await page.click('#exchange-open')
  await page.locator('#field-quality').waitFor()
  assert.equal(await page.isChecked('#field-approved'),false)
  for(const [key,value] of Object.entries(data.values))assert.equal(await page.inputValue('#field-'+key),value)
  assert.equal(await page.locator('#history button').count(),1)
  assert.ok(await page.isHidden('#field-past'))
  await page.click('#show-fields')
  await page.click('#lang')
  await page.click('#lang')
  assert.ok(await page.isVisible('#field-past'))
  await confirm('#cancel-edit',true)
  assert.deepEqual(await save(),initial)

  const payload='<img src=x onerror=alert(1)>\n'+ 'Я'.repeat(400)
  const raw=make({quality:payload,action:'My second thought',day:'2026-02-22'})
  await page.click('#from-chat')
  await page.setInputFiles('#exchange-file',file(raw))
  await page.waitForFunction(text=>document.querySelector('#exchange-input').value===text,raw)
  await page.click('#exchange-open')
  assert.equal(await page.inputValue('#field-quality'),payload)
  assert.ok(await page.inputValue('#field-title'))
  assert.equal(await page.locator('#history button').count(),1)
  await page.click('#form button[type=submit]')
  const appended=await save()
  assert.equal(appended.records.length,2)
  assert.deepEqual(appended.records[0],initial.records[0])
  const note=appended.records[1]
  assert.equal(note.values.approved,false)
  assert.equal(note.values.quality,payload)
  assert.equal(await page.locator('img,.documents').count(),0)
  await page.click('#to-chat')
  assert.equal(await page.locator('#exchange-sections input:checked').count(),0)
  assert.equal(await page.inputValue('#exchange-preview'),'')
  await page.locator('#exchange-sections input[type=checkbox]').first().check()
  const preview=await page.inputValue('#exchange-preview')
  assert.ok(preview.includes(payload))
  assert.match(preview,/Draft, not approved|Неподтвержденный черновик/)
  assert.ok(!preview.includes('Original private details'))
  assert.ok(!preview.includes('My second thought'))
  await fits()
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{
    writeText:async text=>{window.testCopy=text}
  }}))
  await page.fill('#exchange-preview','Only this sentence.')
  await page.click('#exchange-copy')
  assert.equal(await page.evaluate(()=>window.testCopy),'Only this sentence.')
  await page.click('#exchange-close')
  assert.deepEqual(await save(),appended)
  assert.deepEqual(issues,[])
  await context.close()
  console.log(locale,width,'px · guide, invalid inputs, draft preview, file and excerpt OK')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {await Promise.all([run(browser,'ru-RU',360),run(browser,'en-US',1280)])}
  finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
