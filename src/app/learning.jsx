import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { lessons } from '../content'
import { validateCourse } from './courseRecords'
const slot = 'studio.progress.1'
const start = {
  completed: [],
  stars: [],
  notes: {},
  practice: {},
  choices: {},
  step: {},
  last: null,
  lab: null,
}
const Learning = createContext(null)
export function useLearning() {
  return useContext(Learning)
}
export function nextLesson(db) {
  return db.last != null && !db.completed.includes(db.last) && lessons[db.last]
    ? db.last
    : lessons.find((l) => !db.completed.includes(l.id))?.id
}
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(slot))
    if (data === null) return start
    validateCourse(data, false)
    if (data.practice && typeof data.practice === 'object' && !Array.isArray(data.practice))
      return { ...start, ...data }
  } catch {}
  return { ...start, warning: true }
}
function reduce(current, patch) {
  return { ...current, ...patch }
}
export function LearningProvider({ children }) {
  const [db, update] = useReducer(reduce, null, read)
  const [saveError, setError] = useState(!!db.warning)
  useEffect(() => {
    if (db.warning) return
    try {
      localStorage.setItem(slot, JSON.stringify(db))
      setError(false)
    } catch {
      setError(true)
    }
  }, [db])
  const [message, send] = useState(null)
  const notify = useCallback((text) => send({ text }), [])
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => send(null), 3000)
    return () => clearTimeout(id)
  }, [message])
  const state = useMemo(() => ({ db, update, notify }), [db, notify])
  return (
    <Learning.Provider value={state}>
      {saveError && (
        <p className="storage-warning wrap" role="alert">
          当前浏览器无法正常保存记录。请导出重要笔记。
        </p>
      )}
      {children}
      <div className="toast" role="status">
        {message?.text}
      </div>
    </Learning.Provider>
  )
}
