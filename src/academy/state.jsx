import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { trackFor } from './tracks'
import { useLearning } from '../app/learning'
import { units, getTerm, oldToNew } from './data'

export const studyKey = 'studio.study.3'
const StudyContext = createContext(null)
const pages = new Set(units.map((u) => String(u.id)))
function pathRecord(id) {
  const m = /^trail-([a-z]+)-([0-7])$/.exec(id)
  return !!(m && trackFor(m[1])?.steps[Number(m[2])])
}
const validId = (group, id) =>
  group === 'course'
    ? pages.has(id)
    : group === 'words'
      ? !!getTerm(id)
      : group === 'labs'
        ? pathRecord(id) || /^(list|mood|audit-([1-9]|1[0-2])|system-([1-9]|10)|ability-[0-5])$/.test(id)
        : /^(care|desk|social|tool|reader|shop)-(p[12]|[1-5])$/.test(id)
const start = {
  course: {},
  words: {},
  tasks: {},
  labs: {},
  settings: { density: 'standard', scale: 100 },
  last: 1,
}
const labNumbers = {
  plan: [0, 2],
  goal: [0, 2],
  size: [14, 22],
  gap: [4, 24],
  picture: [0, 2],
  emphasis: [0, 2],
  edge: [0, 6],
  cta: [0, 2],
  width: [0, 3],
  zoom: [0, 2],
  badge: [0, 3],
  skin: [0, 6],
  focus: [0, 7],
  origin: [0, 6],
  level: [0, 3],
  stamped: [0, Number.MAX_SAFE_INTEGER],
  selected: [0, 12],
}
const safeFields = {
  labs: [
    ...Object.keys(labNumbers),
    'order',
    'show',
    'draft',
    'choiceText',
    'snapshot',
    'note',
    'risk',
    'revision',
    'when',
    'mark',
    'passed',
    'stress',
    'analysis',
  ],
  course: [
    'draft',
    'evidence',
    'mark',
    'note',
    'choice',
    'analysis',
    'strategy',
    'measure',
    'revision',
    'explain',
    'handoff',
    'when',
    'passed',
    'stress',
    'seen',
    'plan',
    'ideas',
    'observed',
  ],
  words: ['draft', 'note', 'mark', 'revision', 'translate', 'express', 'when'],
  tasks: [
    'locate',
    'note',
    'mark',
    'evidence',
    'hypothesis',
    'decision',
    'reason',
    'risk',
    'revised',
    'step',
    'draft',
    'measure',
    'judge',
    'research',
    'keep',
    'goal',
    'proposal',
    'users',
    'task',
    'rollout',
    'when',
    'passed',
    'impact',
    'record',
    'pinX',
    'pinY',
    'baseline',
    'scope',
    'limitation',
    'action',
    'selected',
    'verified',
  ],
}
function cleanObject(k, value, version = false) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('object')
  const out = {}
  for (const field of safeFields[k]) {
    const x = value[field]
    if (x === undefined) continue
    if (!['string', 'boolean', 'number'].includes(typeof x) || (typeof x === 'number' && !Number.isFinite(x)))
      throw Error('field')
    if (k === 'labs' && Object.hasOwn(labNumbers, field)) {
      const [min, max] = labNumbers[field]
      if (!Number.isSafeInteger(x) || x < min || x > max) throw Error(field)
    } else if (k === 'labs' && ['order', 'show'].includes(field)) {
      if (
        typeof x !== 'string' ||
        !/^[abcdef]{0,6}$/.test(x) ||
        (field === 'order' && x.length !== 6) ||
        new Set(x).size !== x.length
      )
        throw Error(field)
    } else if (['mark', 'passed', 'stress', 'seen', 'analysis'].includes(field)) {
      if (typeof x !== 'boolean') throw Error(field)
    } else if (['when', 'step', 'pinX', 'pinY', 'choice', 'selected'].includes(field)) {
      if (
        !Number.isSafeInteger(x) ||
        x < 0 ||
        x > ({ step: 4, selected: 3, choice: 2, pinX: 100, pinY: 100 }[field] ?? Number.MAX_SAFE_INTEGER)
      )
        throw Error(field)
    } else if (typeof x !== 'string') throw Error(field)
    out[field] = x
  }
  if (!version && Array.isArray(value.history))
    out.history = value.history.slice(0, 25).map((v) => cleanObject(k, v, true))
  return out
}
export function parseStudy(input) {
  const data = JSON.parse(input)
  if (
    data?.format !== 'design-studio/study/v3' ||
    !pages.has(String(data.last)) ||
    !Number.isInteger(data.last)
  )
    throw Error('version')
  const next = { ...start, last: data.last }
  for (const k of ['course', 'words', 'tasks', 'labs']) {
    if (k === 'labs' && data[k] === undefined) continue
    if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) throw Error(k)
    const entries = Object.entries(data[k])
    if (!entries.every(([id]) => validId(k, id))) throw Error('unrecognized id')
    next[k] = Object.fromEntries(entries.map(([id, v]) => [id, cleanObject(k, v)]))
  }
  const settings = data.settings
  if (
    settings &&
    ['compact', 'standard', 'relaxed'].includes(settings.density) &&
    [100, 112, 125].includes(settings.scale)
  )
    next.settings = { density: settings.density, scale: settings.scale }
  return next
}
export function transferOut(study) {
  return JSON.stringify({
    format: 'design-studio/study/v3',
    course: study.course,
    words: study.words,
    tasks: study.tasks,
    labs: study.labs,
    last: study.last,
    settings: study.settings,
  })
}
export function mergeStudy(current, incoming) {
  const fresh = ['course', 'tasks', 'labs', 'words'].every(
    (k) =>
      !Object.values(current[k]).some(
        (e) => e.mark || e.note || e.draft || e.evidence || e.observed || e.passed
      )
  )
  const next = { ...current, last: incoming.last, settings: fresh ? incoming.settings : current.settings }
  for (const k of ['course', 'words', 'tasks', 'labs']) {
    next[k] = { ...current[k] }
    for (const [id, other] of Object.entries(incoming[k])) {
      const local = current[k][id]
      if (!local) {
        next[k][id] = other
        continue
      }
      const value = { ...other, ...local }
      for (const [field, x] of Object.entries(other)) {
        if (
          typeof x === 'string' &&
          x.trim() &&
          !(k === 'labs' && ['order', 'show', 'snapshot'].includes(field))
        ) {
          const divider = '\n\n另一份记录\n'
          value[field] = !local[field]?.trim()
            ? x
            : [...new Set([...local[field].split(divider), ...x.split(divider)])].join(divider)
        }
      }
      for (const f of ['mark', 'passed', 'analysis', 'seen']) if (other[f]) value[f] = true
      value.when = Math.max(other.when || 0, local.when || 0)
      if (k === 'tasks') value.step = Math.max(other.step || 0, local.step || 0)
      if (local.history || other.history) {
        const both = [...(local.history || []), ...(other.history || [])]
        value.history = [...new Map(both.map((v) => [v.when, v])).values()]
          .sort((a, b) => b.when - a.when)
          .slice(0, 25)
      }
      next[k][id] = value
    }
  }
  return next
}
function initial(old) {
  try {
    const raw = localStorage.getItem(studyKey)
    if (raw !== null) return parseStudy(raw)
    const first = { ...start, course: {}, last: oldToNew[old.last] || 1 }
    for (const index of old.stars || []) first.course[oldToNew[index]] = { mark: true }
    // Keep old notes and completions under their original task. Reading different
    // material with similar concepts shouldn't silently complete a new assessment.
    return first
  } catch {
    return { ...start, broken: true }
  }
}
export function StudyProvider({ children }) {
  const { db, notify } = useLearning()
  const [study, setStudy] = useState(() => initial(db))
  const [error, setError] = useState(!!study.broken)
  const [overlay, open] = useState(null)
  const [focus, toggleFocus] = useState(false)
  const [jumpBack, from] = useState(null)
  useEffect(() => {
    if (study.broken) return
    try {
      localStorage.setItem(studyKey, transferOut(study))
      setError(false)
    } catch {
      setError(true)
    }
  }, [study])
  useEffect(() => {
    function refresh(e) {
      if (e.key === studyKey && e.newValue)
        try {
          setStudy(parseStudy(e.newValue))
        } catch {
          setError(true)
        }
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  const patch = useCallback((k, id, change) => {
    setStudy((prev) => {
      const current = prev[k][id] || {}
      const p = typeof change === 'function' ? change(current) : change
      return { ...prev, [k]: { ...prev[k], [id]: { ...current, ...p, when: Date.now() } } }
    })
  }, [])
  const mark = useCallback(
    (k, id) => {
      const value = !study[k][id]?.mark
      patch(k, id, { mark: value })
      notify(value ? '已收藏到「我的学习」' : '已取消收藏')
    },
    [patch, notify, study]
  )
  const settings = study.settings
  useEffect(() => {
    const el = document.documentElement
    el.dataset.density = settings.density
    el.style.setProperty('--reading-scale', settings.scale + '%')
  }, [settings])
  const state = useMemo(
    () => ({
      study,
      setStudy,
      patch,
      mark,
      settings,
      notify,
      overlay,
      open,
      focus,
      toggleFocus,
      jumpBack,
      from,
      error,
    }),
    [study, patch, mark, settings, notify, overlay, focus, jumpBack, error]
  )
  return (
    <StudyContext.Provider value={state}>
      {error && (
        <p className="storage-warning wrap" role="alert">
          本地记录无法保存或读取。现有数据已保留，请及时在「我的学习」导出本次练习。
        </p>
      )}
      {children}
    </StudyContext.Provider>
  )
}
export const useStudy = () => useContext(StudyContext)
const empty = Object.freeze({})
export function useRecord(k, id) {
  const { study, patch } = useStudy()
  const write = useCallback((change) => patch(k, id, change), [patch, k, id])
  return [study[k][id] || empty, write]
}
export function saveText(text, name, type = 'text/markdown;charset=utf-8') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
