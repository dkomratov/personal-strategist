// Optional Chromium acceptance test. Run from the root with playwright-core available.
const assert = require('node:assert/strict')
const {readFile} = require('node:fs/promises')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')
const fixture = require('./journey.cjs')
async function run(browser, locale, width){
  const context = await browser.newContext({locale, viewport:{width,height:850},offline:true})
  const page = await context.newPage()
  page.setDefaultTimeout(3500)
  const issues=[]
  page.on('pageerror',err=>issues.push(err.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  const url=pathToFileURL('STUDIO.html').href
  await page.goto(url)
  const count=await page.locator('#chapters button').count()
  assert.equal(count,Number((await readFile('VERSION','utf8')).split('.')[1])-1)
  assert.equal(await page.locator('html').getAttribute('lang'),locale.slice(0,2))
  const fits = async () => assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await fits()
  if(process.env.SCREEN) await page.screenshot({path:process.env.SCREEN+width+'.png'})
  await page.click('#launch summary')
  const readme=await readFile(locale.startsWith('ru')?'README.ru.md':'README.md','utf8')
  const prompts=[...readme.matchAll(/^```text\n([\s\S]*?)\n```$/gm)].map(m=>m[1])
  assert.equal(await page.inputValue('#launch-text'),prompts[0])
  await page.selectOption('#launch-host','local')
  await page.selectOption('#launch-mode','quick')
  assert.equal(await page.inputValue('#launch-text'),prompts[1])
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:null}))
  await page.click('#launch-copy')
  assert.ok(await page.locator('#launch-status').innerText())
  assert.equal(await page.locator('#launch-text').evaluate(e=>e.selectionEnd-e.selectionStart),prompts[1].length)
  await fits()
  await page.click('#launch summary')
  const download = async locator=>{
    const [file] = await Promise.all([locator.page().waitForEvent('download'),locator.click()])
    return readFile(await file.path())
  }
  const marker='<img src=x onerror=alert(1)>'
  let total=0
  for (const [chapter, values, after] of fixture) {
    await page.locator('#chapters button').nth(chapter-2).click()
    for (const [name,val] of Object.entries({day:'2026-04-02',title:marker+chapter,...values})){
      const control=page.locator('#field-'+name)
      if(typeof val==='boolean')await control.setChecked(val)
      else if(await control.evaluate(el=>el.tagName==='SELECT'))await control.selectOption(val)
      else await control.fill(val)
    }
    await fits()
    await page.locator('button[type=submit]').click()
    if(await page.locator('#form').isVisible()) throw Error('Chapter '+chapter+' '+await page.locator('#status').innerText()+' '+await page.locator('form :invalid').evaluateAll(els=>els.map(e=>e.name)))
    assert.ok(await page.locator('#output h2').count())
    assert.equal(await page.locator('img').count(),0)
    assert.equal(await page.locator('#history button').count(),++total)
    await fits()
    if(process.env.SCREEN && chapter>=5 && width===1280)
      await page.screenshot({path:process.env.SCREEN+'result-'+chapter+'.png'})
    if(after) await after({assert,page,download,locale,width})
  }
  assert.equal(fixture.at(-1)[0],count+1)
  const saved=await download(page.locator('#export'))
  assert.ok(await page.locator('#status button').isVisible())
  await page.locator('#status button').click()
  await page.locator('#tools button').first().click()
  assert.equal(await page.locator('#form input:checked').count(),0)
  const file={name:'notes.json',mimeType:'application/json',buffer:saved}
  const second=await context.newPage()
  second.on('pageerror',err=>issues.push(err.message))
  await second.goto(url)
  assert.equal(await second.locator('#history button').count(),0)
  await second.setInputFiles('#file',file)
  await second.locator('#history button').first().waitFor({timeout:3000})
  assert.equal(await second.locator('#history button').count(),total)
  // A legacy workbook can contain just the first chapter. Opening it must
  // neither require new fields nor change the active tab on a cancelled import.
  const old=JSON.parse(saved)
  old.records.length=1
  const legacy={...file,buffer:Buffer.from(JSON.stringify(old))}
  const cancel=second.waitForEvent('dialog').then(d=>d.dismiss())
  await second.setInputFiles('#file',legacy)
  await cancel
  assert.equal(await second.locator('#history button').count(),total)
  const broken=JSON.parse(saved)
  broken.records[0].values.day='2026-02-30'
  await second.setInputFiles('#file',{...file,buffer:Buffer.from(JSON.stringify(broken))})
  await second.locator('#status:not(:empty)').waitFor({timeout:3000})
  assert.equal(await second.locator('#history button').count(),total)
  await second.click('#lang')
  for(let i=0;i<total;i++) await second.locator('#history button').nth(i).click()
  assert.equal(await second.locator('img').count(),0)
  assert.deepEqual(await download(second.locator('#export')),saved)
  const accept=second.waitForEvent('dialog').then(d=>d.accept())
  await second.setInputFiles('#file',legacy)
  await accept
  await second.waitForFunction(()=>document.querySelectorAll('#history button').length===1)
  assert.equal(await second.locator('#title').textContent(),old.records[0].values.title)
  assert.deepEqual(JSON.parse(await download(second.locator('#export'))),old)
  assert.deepEqual(issues,[])
  await context.close()
  console.log(locale,width,'px ·',total,'entries · offline roundtrip OK')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try { await Promise.all([run(browser,'ru-RU',360),run(browser,'en-US',1280)]) }
  finally { await browser.close() }
})().catch(err=>{console.error(err);process.exitCode=1})
