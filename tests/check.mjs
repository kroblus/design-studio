// Data-level regression tests. No browser, geometry, preview server or network required.
import { build } from 'vite'
import { strict as assert } from 'node:assert'
import { backup, parseTransfer, combine } from '../src/app/courseRecords.js'
import { lessons, terms, sources } from '../src/content.js'
const prior = {
  stars: [0],
  completed: [1],
  choices: { 0: 0 },
  notes: { 0: '原有' },
  step: { 0: 1 },
  last: 0,
  privatePhoto: 'private',
}
const newer = { stars: [1], completed: [0], choices: { 0: 1 }, notes: { 0: '新增' }, step: { 0: 2 }, last: 1 }
const raw = backup(prior)
assert(!raw.includes('private'))
const combined = combine(newer, parseTransfer(raw))
assert.equal(combined.completed.length, 2)
assert.match(combined.notes[0], /新增.*原有/s)
assert.equal(combined.choices[0], 1)
assert.throws(() => parseTransfer(backup({ ...prior, completed: [999] })))
assert.throws(() => parseTransfer('null'))
assert.throws(() => parseTransfer(backup({ ...prior, stars: [0, 0] })))
assert.equal(combine(combined, prior).notes[0], combined.notes[0])
assert.equal(lessons.length, 18)
assert.equal(terms.length, 38)
assert(lessons.every((l) => l.refs.every((ref) => sources[ref])))
console.log('PASS lesson data, references, export, import validation, local merge')
await build({
  configFile: false,
  logLevel: 'error',
  build: { ssr: 'tests/unit-entry.ts', outDir: '.check', emptyOutDir: true },
})
const {
  parseStudy,
  mergeStudy,
  transferOut,
  oldToNew,
  worksheetFor,
  terms: vocabulary,
  briefs,
  projects,
  units,
  audits,
  systems,
  getTerm,
  topicFor,
  termMatch,
  alternateNames,
  matches,
  unitById,
} = await import('../.check/unit-entry.js')
const sample = {
  course: {
    4: {
      mark: true,
      draft: '核对金额',
      note: '两种计费周期',
      choice: 1,
      history: [{ when: 1, measure: '环境' + 1 }],
    },
  },
  tasks: {
    'shop-4': { step: 1, pinX: 60, pinY: 12, selected: 2, evidence: '显示两种运费', history: [{ when: 2 }] },
  },
  labs: {
    list: { size: 20, order: 'efabcd', show: 'cdb', zoom: 1, width: 2 },
    mood: { skin: 6, origin: 0 },
    'system-10': { mark: true },
    'audit-12': { note: '前端回归' },
    'ability-5': { note: '先检查触发顺序', level: 3, stamped: 1 },
  },
  words: { 视觉层级: { express: '家属会先看到什么？', mark: true, translate: '让结果更显眼' } },
  settings: { density: 'compact', scale: 125 },
  last: 4,
}
const exportV3 = transferOut({ ...sample, project: { image: 'private', evidence: 'secret' } })
assert(!exportV3.includes('private') && !exportV3.includes('secret'))
assert.deepEqual(parseStudy(exportV3), sample)
const imported = JSON.parse(exportV3)
function reject(patch) {
  assert.throws(() => parseStudy(JSON.stringify({ ...imported, ...patch })), JSON.stringify(patch))
}
for (const last of [null, 0, 61, 2.5, '1', 'constructor']) reject({ last })
for (const course of [
  [],
  null,
  { 100: {} },
  { '03': {} },
  { 5: { mark: 42 } },
  { 1: { history: [null] } },
  { 5: { note: {} } },
])
  reject({ course })
for (const tasks of [
  { 'shop-0': {} },
  { 'reader-p3': {} },
  { 'care-1': { step: 999 } },
  { 'care-1': { pinX: -1 } },
  { 'care-1': { evidence: [] } },
])
  reject({ tasks })
for (const labs of [
  { 'audit-13': {} },
  { 'system-0': {} },
  { mood: { skin: 7 } },
  { list: { order: 'aaaaaa' } },
  { list: { order: 'abcdefg' } },
  { list: { show: 'caac' } },
  { list: { gap: -1 } },
  { list: { size: '20' } },
  { list: { width: 10 } },
])
  reject({ labs })
reject({ words: { 未知概念: { note: 'x' } } })
reject({ format: 'design-studio/study/v4' })
assert.throws(() => parseStudy(raw))
assert.throws(() => parseStudy('not-json'))
assert.deepEqual(
  parseStudy(
    JSON.stringify({ ...imported, course: { 1: { photo: 'secret', unknown: 'raw' } }, labs: undefined })
  ).course[1],
  {}
)
const v = structuredClone(sample)
v.last = 5
v.course[4] = {
  observed: '旧追加',
  when: 1300,
  draft: '核对预算',
  note: '旧笔记',
  history: [{ when: 1400, note: '新纪录' }],
}
v.tasks['shop-4'].step = 2
v.settings.scale = 112
const merged = mergeStudy(sample, v)
assert.equal(merged.course[4].history.length, 2)
assert.equal(merged.course[4].choice, 1)
assert.equal(merged.course[4].mark, true)
assert.match(merged.course[4].note, /两种计费周期.*旧笔记/s)
assert.equal(merged.tasks['shop-4'].step, 2)
assert.equal(merged.settings.scale, 125)
assert.deepEqual(mergeStudy(merged, v), merged)
assert.deepEqual(parseStudy(transferOut(merged)), merged)
console.log(
  'PASS archive, corruption handling, version validation, field allow-list, local-first merge, deduplication'
)
assert(oldToNew.length === 18 && oldToNew.every((id) => unitById(id)))
assert.equal(new Set(oldToNew).size, 18)
const used = new Set(briefs.flatMap((b) => b.units))
for (const u of units) {
  assert(lessons[worksheetFor[u.id]], 'missing legacy lab ' + u.id)
  assert(used.has(u.id), 'no case for unit ' + u.id)
  assert.equal(new Set(u.connects.map(([id]) => id)).size, u.connects.length, 'duplicate link ' + u.id)
}
assert.equal(projects.length, 12)
const ids = briefs.map((b) => b.id)
assert.equal(new Set(projects.flatMap((p) => p.inspect)).size, ids.length)
assert(
  projects.every((p) => p.handoff.length === 3 && p.conflict && p.inspect.every((id) => ids.includes(id)))
)
assert.equal(systems.length, 10)
assert.equal(audits.length, 12)
for (const item of [...systems, ...audits]) {
  assert(item.checks.length === 3 && item.checks.every((s) => s.length > 5))
  assert(item.related.every((n) => unitById(n)))
  if (item.href) assert(new URL(item.href).protocol === 'https:' && item.limit && item.applies)
  if (item.snippets) assert(item.snippets[0] !== item.snippets[1] && item.risk)
}
assert.equal(getTerm('视觉层级').uid, 6)
assert.equal(vocabulary.length, new Set(vocabulary.map((t) => t.cn)).size)
assert(matches(unitById(6), 'HIERARCHY'))
assert.equal(topicFor('感觉太像 AI 生成的页面了。')[0], '像 AI 生成的')
assert(topicFor('这页面太乱了！')[2].length > 2)
assert.equal(topicFor('我觉得这个页面很乱。')[0], '太乱')
assert.equal(topicFor('这个网站的信息密度太低了')[0], '信息太少')
for (const [cn, synonyms] of Object.entries(alternateNames)) {
  assert(getTerm(cn), cn)
  for (const s of synonyms) assert(termMatch(getTerm(cn), s), cn + ' / ' + s)
}
console.log(
  'PASS every course linked to a case and extra lab, every brief leads to a project, 10 systems, 12 audits, search'
)
