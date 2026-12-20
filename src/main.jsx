import React, { lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { lessons, chapters, terms as oldTerms } from './content'
import { LearningProvider, useLearning } from './app/learning'
import './base.css'
import './app/site.css'
import { StudyProvider, useStudy } from './academy/state'
import { unitById, terms, lessonUrl, oldToNew } from './academy/data'
import Shell from './app/Shell'
import Study from './academy/Study'
import Paths from './academy/Paths'
import Concepts from './academy/Concepts'
import './academy/design.css'
const views = {
  paths: Paths,
  chapter: lazy(() => import('./pages/Chapter')),
  lesson: lazy(() => import('./Lesson')),
  lab: lazy(() => import('./academy/Labs')),
  practice: lazy(() => import('./academy/Training')),
  review: lazy(() => import('./Review')),
  mine: lazy(() => import('./academy/Notebook')),
  concepts: Concepts,
  study: Study,
}
const titles = {
  paths: '项目研习路线',
  chapter: '基础实验',
  lesson: '旧版练习',
  lab: '设计实验室',
  practice: '案例训练',
  review: '项目评审',
  mine: '我的学习',
  concepts: '概念索引',
}
const reviewTerms = [
  ...terms.map((t) => ({ ...t, definition: t.plain, tip: t.distinguish })),
  ...oldTerms.filter((t) => !terms.some((n) => t.cn === n.cn)),
]
function Page({ view }) {
  const state = useLearning()
  const { study } = useStudy()
  const { id } = useParams()
  const param = id && /^[a-z0-9-]+$/.test(id) && !['constructor', 'prototype'].includes(id) ? id : undefined
  const numeric = /^(0|[1-9]\d*)$/.test(param)
  const valid =
    view === 'lesson'
      ? numeric && !!lessons[param]
      : view === 'chapter'
        ? numeric && !!chapters[param]
        : view === 'study'
          ? numeric && Boolean(unitById(Number(param)))
          : true
  useEffect(() => {
    if (!valid) return
    if (view === 'lesson') state.update({ last: Number(param) })
    if (
      view === 'lab' &&
      param &&
      ((numeric && lessons[param]) ||
        ['style', 'measure', 'list', 'research', 'mood', 'audit'].includes(param))
    )
      state.update({ lab: param })
    const name =
      view === 'lesson'
        ? lessons[param].title
        : view === 'chapter'
          ? chapters[param][0]
          : view === 'study'
            ? unitById(Number(param)).title
            : titles[view]
    document.title = (name ? name + ' · ' : '') + '设计力研习室'
  }, [view, param, valid, state.update])
  if (view === 'home' || !valid) return <Navigate replace to={lessonUrl(study.last)} />
  const Current = views[view]
  return <Current key={param || view} {...state} terms={reviewTerms} param={param} id={Number(param)} />
}
class Boundary extends React.Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div className="wrap subpage" role="alert">
        <h1>页面没有加载完成</h1>
        <p className="subline">请检查网络连接。重新载入不会清除本地记录。</p>
        <button className="btn" onClick={() => location.reload()}>
          重新载入
        </button>
      </div>
    ) : (
      this.props.children
    )
  }
}
createRoot(document.getElementById('root')).render(
  <Boundary>
    <LearningProvider>
      <StudyProvider>
        <HashRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Page view="home" />} />
              <Route path="home" element={<Page view="home" />} />
              <Route path="study/:id" element={<Page view="study" />} />
              <Route path="paths/:id?" element={<Page view="paths" />} />
              <Route path="concepts" element={<Page view="concepts" />} />
              <Route path="chapter/:id" element={<Page view="chapter" />} />
              <Route path="lesson/:id" element={<Page view="lesson" />} />
              <Route path="lab/:id?" element={<Page view="lab" />} />
              <Route path="practice/:id?" element={<Page view="practice" />} />
              <Route path="review" element={<Page view="review" />} />
              <Route path="mine/:id?" element={<Page view="mine" />} />
              <Route path="*" element={<Navigate replace to="/home" />} />
            </Route>
          </Routes>
        </HashRouter>
      </StudyProvider>
    </LearningProvider>
  </Boundary>
)
