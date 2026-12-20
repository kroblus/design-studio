// Only allow the small, explicitly listed study fields across origins.
// Project reviews, screenshots and their storage keys never enter a transfer.
import { lessons } from '../content.js'
const format = 'design-studio/course-backup/v1'
const lessonId = (n) => Number.isInteger(n) && n >= 0 && n < lessons.length
export function backup({ completed, stars, notes, choices, step, last }) {
  return JSON.stringify({ format, completed, stars, notes, choices, step, last }, null, 2)
}
export function parseTransfer(raw) {
  return validateCourse(JSON.parse(raw))
}
export function validateCourse(data, checkFormat = true) {
  if (!data || (checkFormat && data.format !== format) || !(data.last === null || lessonId(data.last)))
    throw Error()
  for (const key of ['stars', 'completed']) {
    if (
      !Array.isArray(data[key]) ||
      data[key].length > lessons.length ||
      new Set(data[key]).size !== data[key].length ||
      !data[key].every(lessonId)
    )
      throw Error()
  }
  const checks = {
    notes: (v) => typeof v === 'string',
    step: (v) => [0, 1, 2].includes(v),
    choices: (v) => [0, 1, null].includes(v),
  }
  for (const [k, check] of Object.entries(checks)) {
    if (!data[k] || Array.isArray(data[k]) || typeof data[k] !== 'object') throw Error()
    for (const [id, value] of Object.entries(data[k]))
      if (!lessonId(+id) || String(+id) !== id || !check(value)) throw Error()
  }
  return data
}
export function combine(current, incoming) {
  const merged = { last: incoming.last ?? current.last }
  for (const k of ['stars', 'completed']) merged[k] = Array.from(new Set([...current[k], ...incoming[k]]))
  for (const k of ['choices', 'step']) merged[k] = { ...incoming[k], ...current[k] }
  for (const [id, step] of Object.entries(merged.step))
    if (step && merged.choices[id] == null) merged.step[id] = 0
  merged.notes = { ...current.notes }
  for (const [id, text] of Object.entries(incoming.notes)) {
    const existing = current.notes[id]
    if (!existing?.trim()) merged.notes[id] = text
    else if (text.trim()) {
      const divider = '\n\n另一个设备的笔记\n'
      merged.notes[id] = Array.from(new Set([...existing.split(divider), ...text.split(divider)])).join(
        divider
      )
    }
  }
  return merged
}
