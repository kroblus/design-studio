import type { Area, Point, Trial, Round, Condition, FirstClick } from './trialRecords'

// A single, user-requested project transfer. The 8-byte prefix is followed by
// UTF-8 JSON and the original raster bytes. Blob slices avoid a base64 copy
// of large phone screenshots. Never import an id or a storage key.
const maxText = 4 * 1024 * 1024
const maxImage = 20 * 1024 * 1024
const signature = 0x44535231 // DSR1
const formats = ['image/png', 'image/jpeg', 'image/webp']

function valid(result: unknown): asserts result {
  if (!result) throw Error('无法读取这份评审备份。请使用完整的 .dsreview 文件。')
}
function record(value: unknown) {
  valid(value && typeof value === 'object' && !Array.isArray(value))
  return value as Record<string, unknown>
}
function list(value: unknown, n: number) {
  valid(Array.isArray(value) && value.length <= n)
  return value as unknown[]
}
function line(value: unknown) {
  valid(typeof value === 'string')
  return value
}
function flag(value: unknown) {
  valid(typeof value === 'boolean')
  return value
}
function integer(value: unknown, max: number) {
  valid(typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= max)
  return value
}
function percent(value: unknown) {
  valid(typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100)
  return value
}
function point(value: unknown): Point | null {
  if (value === null) return null
  const p = record(value)
  return { x: percent(p.x), y: percent(p.y) }
}
function area(value: unknown): Area {
  const a = record(value)
  const left = percent(a.left),
    right = percent(a.right),
    top = percent(a.top),
    bottom = percent(a.bottom)
  valid(left < right && top < bottom)
  return { left, right, top, bottom }
}
function trial(value: unknown): Trial {
  const t = record(value)
  valid(t.input === '指针' || t.input === '键盘' || t.input === '未选')
  const spot = point(t.point)
  valid(Boolean(spot) === (t.input !== '未选'))
  return {
    point: spot,
    invited: flag(t.invited),
    input: t.input,
    width: integer(t.width, Number.MAX_SAFE_INTEGER),
    height: integer(t.height, Number.MAX_SAFE_INTEGER),
    milliseconds: integer(t.milliseconds, Number.MAX_SAFE_INTEGER),
  }
}
function condition(value: unknown): Condition {
  const c = record(value)
  const areas = list(c.areas, 512).map(area)
  const trials = list(c.trials, 10000).map(trial)
  valid(!trials.length || areas.length)
  return { areas, trials }
}
function round(value: unknown): Round {
  const r = record(value)
  return { question: line(r.question), original: condition(r.original), revision: condition(r.revision) }
}
function activity(value: unknown): FirstClick | undefined {
  if (value === undefined) return
  return { ...round(value), past: list(record(value).past, 1000).map(round) }
}
function issue(value: unknown) {
  const i = record(value)
  const tests = list(i.tests, 3).map(line)
  valid(tests.length === 3)
  return {
    location: line(i.location),
    evidence: line(i.evidence),
    terms: Array.from(new Set(list(i.terms, 512).map(line))),
    mood: line(i.mood ?? ''),
    feeling: line(i.feeling ?? ''),
    tradeoff: line(i.tradeoff ?? ''),
    alternative: line(i.alternative ?? ''),
    verifyNote: line(i.verifyNote ?? ''),
    aim: line(i.aim),
    change: line(i.change),
    tests,
    method: integer(i.method, 2),
    pin: point(i.pin),
    checked: flag(i.checked),
  }
}
function readProject(value: unknown) {
  const p = record(value)
  const issues = list(p.issues, 1000).map(issue)
  valid(issues.length > 0)
  return {
    title: line(p.title),
    users: line(p.users),
    task: line(p.task),
    keep: line(p.keep),
    constraints: line(p.constraints ?? ''),
    example: flag(p.example),
    step: integer(p.step, 2),
    index: integer(p.index, issues.length - 1),
    issues,
    clickTest: activity(p.clickTest),
  }
}
function imageInfo(file: Blob) {
  valid(formats.includes(file.type) && file.size && file.size <= maxImage)
  return { size: file.size, type: file.type }
}
export function saveReview(value: unknown, original: Blob, after?: Blob | null) {
  const project = readProject(value)
  const template = project.example && original.type === 'image/svg+xml'
  const json = new Blob([
    JSON.stringify({
      project,
      original: template ? 'care-example-1' : imageInfo(original),
      revision: after ? imageInfo(after) : null,
    }),
  ])
  if (json.size > maxText) throw Error('评审文字和试次超过 4 MiB。请先导出文字与首点明细。')
  const prefix = new DataView(new ArrayBuffer(8))
  prefix.setUint32(0, signature)
  prefix.setUint32(4, json.size)
  return new Blob([prefix, json, ...(template ? [] : [original]), ...(after ? [after] : [])], {
    type: 'application/octet-stream',
  })
}
async function verifyHeader(image: Blob) {
  const bytes = new Uint8Array(await image.slice(0, 12).arrayBuffer())
  const head = String.fromCharCode(...bytes)
  if (image.type === 'image/png') valid(head.startsWith('\x89PNG\r\n\x1a\n'))
  else if (image.type === 'image/jpeg') valid(head.startsWith('\xff\xd8\xff'))
  else valid(head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP')
}
export async function readReview(file: Blob, builtIn: () => Blob) {
  valid(file.size > 8 && file.size <= 8 + maxText + 2 * maxImage)
  const prefix = new DataView(await file.slice(0, 8).arrayBuffer())
  valid(prefix.getUint32(0) === signature)
  const length = integer(prefix.getUint32(4), maxText)
  let cursor = length + 8
  valid(length && cursor <= file.size)
  let payload: unknown
  try {
    const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.slice(8, cursor).arrayBuffer())
    payload = JSON.parse(body)
  } catch {
    throw Error('备份中的文字无法解析。请重新导出后再试。')
  }
  const data = record(payload)
  const project = readProject(data.project)
  async function image(value: unknown) {
    const info = record(value)
    const size = integer(info.size, maxImage)
    const mime = line(info.type)
    valid(formats.includes(mime) && size && cursor + size <= file.size)
    const blob = file.slice(cursor, cursor + size, mime)
    cursor += size
    await verifyHeader(blob)
    return blob
  }
  // Built-in examples are re-created from trusted app code. No foreign SVG,
  // URLs, HTML, script, filenames or IndexedDB keys are accepted.
  const template = data.original === 'care-example-1'
  valid(!template || project.example)
  const original = template ? builtIn() : await image(data.original)
  const revision = data.revision === null ? null : await image(data.revision)
  valid(cursor === file.size)
  return { project, original, revision, template }
}

export function trialCount(record?: FirstClick) {
  return record
    ? [record, ...record.past].reduce((n, r) => n + r.original.trials.length + r.revision.trials.length, 0)
    : 0
}
