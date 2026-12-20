import { readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { sources } from '../src/content.js'
const units = []
for (const p of readdirSync('src/academy/units').filter((p) => p.endsWith('.ts')))
  units.push(...(await import('../src/academy/units/' + p)).default)
units.sort((a, b) => a.id - b.id)
const ids = new Set(units.map((l) => l.id)),
  names = new Set(),
  urls = new Set(),
  errors = []
assert.equal(units.length, 60)
function check(ok, description) {
  if (!ok) errors.push(description)
}
for (const l of units) {
  const n = l.id
  check(l.id === units.indexOf(l) + 1, 'ID ' + n)
  check(l.concepts.length >= 2, 'terms ' + n)
  if (n > 1) check(l.prerequisite && l.prerequisite[0] < n && ids.has(l.prerequisite[0]), 'prereq ' + n)
  check(
    l.connects.length >= 2 && l.connects.some(([id]) => Math.ceil(n / 5) !== Math.ceil(id / 5)),
    'connections ' + n
  )
  check(
    l.checks.length === 3 &&
      l.theory.length >= 2 &&
      l.findings.length === 2 &&
      l.references.length &&
      l.code &&
      l.challenge &&
      l.example,
    'structure ' + n
  )
  for (const [id, r] of l.connects) check(ids.has(id) && id !== n && r, 'broken ' + n + ' to ' + id)
  for (const t of l.concepts) {
    const label = n + ' ' + t.cn
    check(!names.has(t.cn), 'duplicate ' + label)
    names.add(t.cn)
    check(t.paragraph.includes(t.cn), 'missing original term ' + label)
    check(t.plain && t.en && t.unpack.length >= 2 && t.distinguish && t.request, 'missing detail ' + label)
    for (const [text, why] of t.unpack)
      check(t.paragraph.includes(text) && why, 'quote mismatch ' + label + ' ' + text)
  }
  for (const r of l.references) {
    const ref = typeof r === 'string' ? sources[r]?.[2] : r.url
    check(ref?.startsWith('https://'), 'invalid source ' + n + ' ' + r)
    urls.add(ref)
  }
}
for (const p of ['care', 'reader', 'shop', 'tool', 'desk', 'social']) {
  const lib = await import('../src/academy/cases/' + p + '.ts')
  const briefs = lib[p + 'Briefs'],
    projects = lib[p + 'Projects']
  assert.equal(briefs.length, 5)
  assert.equal(projects.length, 2)
  for (const [i, b] of briefs.entries())
    check(
      b.product === p &&
        b.id === p + '-' + (i + 1) &&
        b.units.every((n) => ids.has(n)) &&
        b.acceptance.length === 3 &&
        b.evidence.length &&
        b.proposals.length === 2 &&
        b.surprise &&
        b.response,
      'brief ' + b.id
    )
  for (const [i, t] of projects.entries())
    check(
      t.product === p &&
        t.id === p + '-p' + (i + 1) &&
        t.inspect.length >= 2 &&
        t.inspect.every((k) => briefs.some((b) => b.id === k)) &&
        t.verify.length === 3 &&
        t.sample,
      'project ' + t.id
    )
}
if (process.env.URL_LIST) writeFileSync(process.env.URL_LIST, [...urls].join('\n'))
console.log({
  units: units.length,
  terms: names.size,
  connections: units.map((l) => l.connects.length).reduce((a, b) => a + b),
  sources: urls.size,
  briefs: 30,
  projects: 12,
  errors,
})
if (errors.length) process.exitCode = 1
const contexts = {}
for (const p of readdirSync('src/academy/contexts').filter((p) => p.endsWith('.ts')))
  Object.assign(contexts, (await import('../src/academy/contexts/' + p)).default)
for (const t of names) {
  assert.ok(contexts[t]?.length === 2, t)
  assert.notEqual(contexts[t][0][0], contexts[t][1][0], t)
  for (const [name, p] of contexts[t]) assert.ok(name && p.includes(t), t)
}
console.log('PASS additional product contexts', Object.values(contexts).flat().length)
