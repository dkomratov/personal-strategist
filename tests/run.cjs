// Run only the trusted, numbered modules from the source distribution.
globalThis.crypto ??= require('node:crypto').webcrypto
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8')
const minor = Number(read('VERSION').split('.')[1])
const en = (a, b) => a, ru = (a, b) => b
const chapters = new Set()
for (let i=2; i<=minor; i++) {
  const number = String(i).padStart(2, '0')
  let spec
  Function('register', '"use strict";\n'+read('studio/chapters/'+number+'.js'))(chapter=>{
    assert.equal(spec, undefined)
    spec=chapter
  })
  assert.ok(spec.id && !chapters.has(spec.id))
  chapters.add(spec.id)
  const used = new Set(['title','day'])
  for (const [name, label, type] of spec.fields) {
    assert.ok(!used.has(name) && /^[a-z][a-zA-Z0-9_]*$/.test(name), name)
    used.add(name)
    assert.ok(label.length === 2 && label.every(Boolean))
    if (Array.isArray(type)) {
      assert.ok(type.length && type.every(row=>row.length===3 && row.every(Boolean)))
      assert.equal(new Set(type.map(row=>row[0])).size, type.length)
    } else if (type.startsWith('ref:')) assert.ok(chapters.has(type.slice(4)))
    else assert.ok(['line','text','check','date'].includes(type))
  }
  require('./modes/'+number+'.cjs')({assert,spec,en,ru})
  console.log('ok', spec.id)
}
