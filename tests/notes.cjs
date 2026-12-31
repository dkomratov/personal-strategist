// Offline Chromium regressions for manual corrections and the PS-1 archive.
const assert = require('node:assert/strict')
const {readFile} = require('node:fs/promises')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')

async function run(browser,locale,width){
  const context=await browser.newContext({locale,viewport:{width,height:850},offline:true})
  context.setDefaultTimeout(4000)
  const issues=[]
  context.on('page',p=>p.on('pageerror',e=>issues.push(e.message)))
  context.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  const page=await context.newPage()
  const url=pathToFileURL('STUDIO.html').href
  const history=page.locator('#history button')
  const submit='#form button[type=submit]'
  const download=async (p=page)=>{
    const [file]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
    return readFile(await file.path())
  }
  const rows=buffer=>{
    const data=JSON.parse(buffer)
    assert.equal(data.format,'PS-1')
    return data.records
  }
  const save=async (p=page)=>rows(await download(p))
  const load=async (p,buffer)=>{
    await p.setInputFiles('#file',{name:'notes.json',mimeType:'application/json',buffer})
    await p.locator('#history button').first().waitFor()
    assert.deepEqual(await save(p),rows(buffer))
  }
  // Check both the presence and the absence of confirmation prompts.
  const click=async (selector,accept=null,optional=false)=>{
    const dialogs=[]
    const reply=d=>{
      dialogs.push(d)
      return accept?d.accept():d.dismiss()
    }
    page.on('dialog',reply)
    try { await page.click(selector) }
    finally { page.off('dialog',reply) }
    if(!optional || dialogs.length) assert.deepEqual(dialogs.map(d=>d.type()),accept===null?[]:['confirm'],selector)
    return dialogs[0]?.message()
  }
  await page.goto(url)
  const lang=locale.slice(0,2)
  assert.equal(await page.getAttribute('html','lang'),lang)
  await page.locator('#chapters button').nth(4).click()
  for(const [name,text] of Object.entries({day:'2026-04-02',title:'Choir',principle:'Keep mornings free',
    action:'Sing on Tuesday',result:'I can focus after rehearsal'})) await page.fill('#field-'+name,text)
  await page.check('#field-approved')

  // A supplementary character counts as two UTF-16 code units.
  const limit='a'.repeat(7998)+'🎵'
  const quality='Я'.repeat(400)
  const past='A'.repeat(199)+'\n'+'B'.repeat(200)
  for(const [key,text] of [['quality',quality],['past',past]]){
    const field=page.locator('#field-'+key)
    await field.focus()
    await page.keyboard.insertText(limit+'!')
    assert.equal((await field.inputValue()).length,8001)
    await click(submit)
    assert.equal(await history.count(),0)
    assert.equal(await field.inputValue(),limit+'!')
    assert.equal(await field.getAttribute('aria-invalid'),'true')
    const warning=page.locator('#field-'+key+'-length')
    assert.ok(await warning.isVisible())
    assert.match(await warning.innerText(),/8001.*8000.*[a-zа-я]/i)
    await field.selectText()
    await page.keyboard.insertText(text)
    assert.equal(await field.inputValue(),text)
  }
  await page.press('#field-day','Enter')
  await page.press('#field-title','End')
  await page.press('#field-title','Enter')
  assert.equal(await history.count(),0)
  const title=await page.inputValue('#field-title')
  await click('#lang')
  assert.notEqual(await page.getAttribute('html','lang'),lang)
  assert.equal(await page.inputValue('#field-title'),title)
  assert.equal(await page.inputValue('#field-quality'),quality)
  assert.equal(await page.inputValue('#field-past'),past)
  assert.ok(await page.isChecked('#field-approved'))
  await click('#lang')
  await click(submit)
  const initialFile=await download()
  const initial=rows(initialFile)
  assert.equal(initial.length,1)
  const [original]=initial
  assert.equal(original.values.quality,quality)
  assert.equal(original.values.past,past)

  await click('#edit')
  await page.fill('#field-title','Discard this')
  await click('#cancel-edit',true,true)
  assert.equal(await page.textContent('#title'),'Choir')
  assert.deepEqual(await save(),initial)
  await click('#edit')
  for(const key of ['quality','past']) await page.fill('#field-'+key,limit)
  assert.equal(await page.isChecked('#field-approved'),false)
  await page.check('#field-approved')
  await click(submit)
  const corrected={...original,values:{...original.values,quality:limit,past:limit}}
  assert.deepEqual(await save(),[corrected])

  await click('#tools > button.primary')
  assert.equal(await page.inputValue('#field-previous'),original.id)
  assert.equal(await page.isChecked('#field-approved'),false)
  await page.fill('#field-title','Second version')
  await click(submit)
  const versions=await save()
  assert.equal(versions.length,2)
  assert.deepEqual(versions[0],corrected)
  assert.notEqual(versions[1].id,original.id)
  assert.equal(versions[1].values.previous,original.id)
  await click('#delete',false)
  assert.deepEqual(await save(),versions)
  await click('#delete',true)
  assert.deepEqual(await save(),[corrected])
  await history.first().click()
  await click('#delete',true)
  assert.equal(await history.count(),0)
  assert.deepEqual(await save(),[])

  await page.click('#status button')
  await load(page,initialFile)
  await page.locator('#chapters button').nth(5).click()
  await page.fill('#field-title','Offer')
  await page.selectOption('#field-strategy',original.id)
  await page.fill('#field-opportunity','Join the early choir')
  await page.selectOption('#field-choice','take')
  await click(submit)
  const linked=await save()
  assert.equal(linked.length,2)
  assert.equal(linked[1].values.strategy,original.id)
  await history.filter({hasText:'Choir'}).click()
  await click('#delete')
  assert.ok((await page.innerText('#status')).includes(linked[1].id))
  assert.deepEqual(await save(),linked)
  await click('#edit')
  await page.uncheck('#field-approved')
  await click(submit,true,true)
  assert.ok((await page.innerText('#status')).trim())
  await click('#cancel-edit',true,true)
  assert.deepEqual(await save(),linked)
  await click('#edit')
  await page.fill('#field-title','Morning choir')
  assert.equal(await page.isChecked('#field-approved'),false)
  await page.check('#field-approved')
  const prompt=await click(submit,false)
  assert.ok(prompt.includes(linked[1].id))
  assert.ok(await page.isVisible('#cancel-edit'))
  await click(submit,true)
  const updated=await download()
  assert.deepEqual(rows(updated),[{...original,values:{...original.values,title:'Morning choir'}},linked[1]])
  const second=await context.newPage()
  await second.goto(url)
  await load(second,updated)
  assert.ok((await second.innerText('#output')).includes('Morning choir'))
  if(width===1280){
    // A valid compact archive can be too large to reopen if exported with indentation.
    const limit=8*1024*1024
    const values={day:'2026-04-02',title:'Test',task:'episode',time:'short',context:'x'.repeat(4050),
      language:'',style:'',limits:'x'.repeat(4050),tools:'',memory:''}
    const archive={format:'PS-1',records:Array.from({length:1000},(_,i)=>({id:'r'+(i+1),kind:'profile',values}))}
    const input=Buffer.from(JSON.stringify(archive))
    assert.ok(input.length<limit && Buffer.byteLength(JSON.stringify(archive,null,2))>limit)
    const full=await context.newPage()
    full.setDefaultTimeout(20000)
    await full.goto(url)
    await full.setInputFiles('#file',{name:'full.json',mimeType:'application/json',buffer:input})
    await full.locator('#history button').nth(999).waitFor()
    const output=await download(full)
    assert.ok(output.length<=limit && output.equals(input))
    await full.reload()
    await full.setInputFiles('#file',{name:'saved.json',mimeType:'application/json',buffer:output})
    await full.locator('#history button').nth(999).waitFor()
    await full.locator('#chapters button').first().click()
    await full.fill('#field-title','Do not discard')
    await full.selectOption('#field-task','episode')
    await full.selectOption('#field-time','short')
    await full.click(submit)
    const [file]=await Promise.all([full.waitForEvent('download'),full.click('#status button')])
    assert.ok((await readFile(await file.path())).equals(input))
    assert.equal(await full.inputValue('#field-title'),'Do not discard')
    console.log('1000 entries · near-limit archive reopened, pending draft preserved')
  }
  assert.deepEqual(issues,[])
  await context.close()
  console.log(locale,width,'px · input, corrections, deletion and linked PS-1 round trip OK')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try { await Promise.all([run(browser,'ru-RU',360),run(browser,'en-US',1280)]) }
  finally { await browser.close() }
})().catch(err=>{console.error(err);process.exitCode=1})
