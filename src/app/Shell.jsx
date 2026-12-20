import React, { useEffect, useLayoutEffect, useState, Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import {
  Search,
  BookOpen,
  NotebookPen,
  FlaskConical,
  LibraryBig,
  ScanSearch,
  ClipboardCheck,
  CircleHelp,
  ChevronDown,
  Check,
  SquareTerminal,
  Layers,
  PanelsTopLeft,
  Palette,
  MousePointer2,
  ScanEye,
  Type,
  Accessibility,
  Workflow,
  ChartNoAxesCombined,
  SwatchBook,
  Boxes,
} from 'lucide-react'
import { useStudy } from '../academy/state'
import { modules, units, moduleId, lessonUrl, inModule } from '../academy/data'
import { TrailRibbon } from '../academy/Paths'
import { Route as RouteIcon } from 'lucide-react'
import { LibraryOverlay } from '../academy/Concepts'
import { IconButton } from '../academy/UIKit'
const icons = [
  ScanEye,
  Layers,
  PanelsTopLeft,
  Type,
  Palette,
  Workflow,
  MousePointer2,
  Boxes,
  SwatchBook,
  Accessibility,
  ChartNoAxesCombined,
  SquareTerminal,
]
const nav = [
  ['study', '课程研修', '课程', BookOpen],
  ['concepts', '概念索引', '概念', LibraryBig],
  ['lab', '设计实验室', '实验', FlaskConical],
  ['practice', '案例训练', '案例', ScanSearch],
  ['review', '项目评审', '评审', ClipboardCheck],
]
function Navigation({ selected, mobile }) {
  const { study } = useStudy()
  return (
    <nav className={mobile ? 'ds-mobile' : 'ds-nav'} aria-label={mobile ? '底部导航' : '主导航'}>
      {nav.map(([key, label, short, Icon]) => (
        <Link
          key={key}
          to={key === 'study' ? lessonUrl(study.last) : '/' + key}
          aria-label={label}
          aria-current={selected === key ? 'page' : undefined}
          onClick={() => {
            if (
              selected === key &&
              location.hash === (key === 'study' ? '#' + lessonUrl(study.last) : '#/' + key)
            )
              window.scrollTo(0, 0)
          }}
        >
          {mobile && <Icon size={21} />}
          <span>{mobile ? short : label}</span>
        </Link>
      ))}
    </nav>
  )
}
export function Outline({ current, mini = false }) {
  const { study, open } = useStudy()
  const [expanded, set] = useState(() => [moduleId(current)])
  const completed = Object.values(study.course).filter((e) => e.passed).length
  useEffect(() => {
    set((prev) => (prev.includes(moduleId(current)) ? prev : [moduleId(current)]))
  }, [current])
  useLayoutEffect(() => {
    const active = document.querySelector((mini ? '.ds-navdrawer' : '.ds-sidebar') + ' [aria-current=step]')
    if (!active) return
    const scope = active.closest('.ds-sidebar, .ds-dbody')
    if (!scope) return
    const box = active.getBoundingClientRect(),
      container = scope.getBoundingClientRect()
    if (box.top < container.top + 20 || box.bottom > container.bottom - 10)
      scope.scrollTop += box.top - container.top - 105
  }, [current, expanded.length, mini])
  function close() {
    open(null)
  }
  return (
    <>
      <div className="ds-progress">
        <Link to="/mine" className="ds-between" onClick={close}>
          <strong>学习进度</strong>
          <span>
            <b>{completed}</b> / {units.length} 课
          </span>
        </Link>
        <progress max={units.length} value={completed} aria-label="已完成的新课" />
      </div>
      <div className="ds-outline-label">
        <b>课程目录</b>
        <Link className="ds-path-link" to="/paths" onClick={close}>
          <RouteIcon size={14} />
          项目路线
        </Link>
        <button
          type="button"
          onClick={() => set(expanded.length === modules.length ? [] : modules.map((_, i) => i))}
        >
          {expanded.length === modules.length ? '收起全部' : '展开全部'}
        </button>
      </div>
      <nav aria-label="课程与章节" className="ds-rail-nav">
        {modules.map(([name], i) => {
          const active = moduleId(current) === i
          const show = expanded.includes(i)
          const Icon = icons[i]
          return (
            <div key={name} className={'ds-chapter' + (active ? ' is-current' : '')}>
              <button
                type="button"
                className="ds-ch-head"
                aria-expanded={show}
                onClick={() => set(show ? expanded.filter((j) => j !== i) : [...expanded, i])}
              >
                <Icon size={17} />
                <span>{name}</span>
                <ChevronDown size={15} />
              </button>
              {show && (
                <div className="ds-ch-list">
                  {inModule(i).map((l) => (
                    <Link
                      to={lessonUrl(l.id)}
                      aria-current={l.id === current ? 'step' : undefined}
                      key={l.id}
                      onClick={() => {
                        close()
                        if (l.id === current) window.scrollTo(0, 0)
                      }}
                    >
                      {study.course[l.id]?.passed ? (
                        <Check size={14} className="ds-completed" />
                      ) : (
                        <span className="ds-step-circle" />
                      )}
                      <span>{l.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
      <button className="ds-quiet ds-index-help" onClick={() => open({ type: 'guide' })}>
        <CircleHelp size={17} />
        研习指南
      </button>
    </>
  )
}

export default function Shell() {
  const { pathname, search } = useLocation()
  const { study, open, focus, toggleFocus, from } = useStudy()
  const shortcut = /Mac|iPhone/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
  const page = pathname.split('/')[1]
  const selected = ['chapter', 'lesson', 'home', 'paths', ''].includes(page) ? 'study' : page
  const id = page === 'study' ? Number(pathname.split('/')[2]) : study.last
  useLayoutEffect(() => {
    open(null)
    window.scrollTo(0, 0)
    if (page !== 'study') {
      toggleFocus(false)
      from(null)
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, search])
  useEffect(() => {
    const key = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key?.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        open({ type: 'search' })
      }
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) toggleFocus(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <div className={'ds-shell' + (focus ? ' is-focus' : '')}>
      <button className="skip" onClick={() => document.getElementById('main').focus()}>
        跳至正文
      </button>
      <header className="ds-header">
        <div className="ds-bar">
          <Link to={lessonUrl(study.last)} className="ds-logo" aria-label="设计力研习室">
            <img src="./logo.svg" width="32" height="32" alt="" />
            设计力研习室
          </Link>
          <Navigation selected={selected} />
          <div className="ds-tools">
            <button
              className="ds-global-search"
              onClick={() => open({ type: 'search' })}
              aria-label={'搜索课程、术语和案例 ' + shortcut}
              aria-keyshortcuts="Control+k Meta+k"
              title="搜索课程、术语和案例（Ctrl / ⌘ + K）"
            >
              <Search size={17} />
              <span>搜索课程、术语和案例</span>
              <kbd>{shortcut}</kbd>
            </button>
            <IconButton className="ds-head-help" label="研习指南" onClick={() => open({ type: 'guide' })}>
              <CircleHelp size={19} />
            </IconButton>
            <Link
              to="/mine"
              aria-label="我的学习"
              className="ds-account"
              aria-current={selected === 'mine' ? 'page' : undefined}
            >
              <NotebookPen size={18} />
              <span>我的学习</span>
            </Link>
          </div>
        </div>
      </header>
      <main id="main" tabIndex="-1">
        <TrailRibbon key={'top' + pathname + search} />
        <Suspense
          key={pathname}
          fallback={
            <div role="status" className="ds-page">
              正在载入…
            </div>
          }
        >
          <Outlet />
        </Suspense>
        <TrailRibbon key={'end' + pathname + search} bottom />
      </main>
      <Navigation selected={selected} mobile />
      <LibraryOverlay menu={<Outline current={id} mini />} />
    </div>
  )
}
