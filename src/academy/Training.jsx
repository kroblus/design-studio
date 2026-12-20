import React, { useState, useRef, lazy, useMemo } from 'react'
import { Link, useSearchParams, useLocation, Navigate } from 'react-router-dom'
import {
  BookOpen,
  Building2,
  Check,
  ChevronRight,
  ChevronLeft,
  ChartNoAxesCombined,
  ClipboardCheck,
  ScanSearch,
  Lightbulb,
  MessageCircle,
  PanelsTopLeft,
  ShoppingBag,
  Repeat2,
  SquareStack,
  Expand,
  MapPin,
  ArrowRight,
  LibraryBig,
  History,
  BookOpenCheck,
} from 'lucide-react'
import { products, pad, unitById } from './data'
import { briefs, projects } from './cases'
import Exhibit from './cases/Exhibit'
import Revision from './cases/Revision'
import { useStudy, useRecord } from './state'
import {
  Intro,
  Save,
  FieldFor,
  Dialog,
  IconButton,
  ExportBar,
  TermButton,
  UnitLink,
  Gloss,
  CheckList,
  Segments,
} from './UIKit'
import './training.css'
const Classic = lazy(() => import('../Diagnosis'))
const icons = {
  care: Building2,
  reader: BookOpen,
  shop: ShoppingBag,
  tool: PanelsTopLeft,
  desk: ChartNoAxesCombined,
  social: MessageCircle,
}
export const allCases = [...briefs, ...projects]
const getCase = (id) => allCases.find((b) => b.id === id)
const practiceHome = (p) => '/practice?product=' + p
const taskPath = (id) => '/practice/' + id
const choiceNames = ['方案 A', '方案 B', '组合两案', '自己提出']
const verification = [
  ['measure', '客观测量', '给出测试数据、环境、触发操作和预期结果。哪些条件能写成断言？'],
  ['judge', '人工判断', '让同事逐页检查。观察哪个区域或哪段文案，什么现象意味着仍需调整？'],
  ['research', '用户验证', '找谁、给什么任务、记录哪些行为？预先写下什么结果会推翻方案。'],
]
const evidenceFields = [
  ['evidence', '观察证据', '指出位置、原文、对比关系或状态。先写快照里能直接确认的事实。'],
  ['hypothesis', '可能的原因与另一种解释', '使用准确的设计概念。哪些推论还缺数据？什么发现会改变你的判断？'],
]
const fieldsFor = (task, n) => {
  const project = !!task.inspect
  if (n === 0)
    return project
      ? [
          ['goal', '用户、关键决定与成功条件', '区分各角色的目标。先写出最不希望发生的一次误判。'],
          ['evidence', '跨页证据链', '逐页写出关键字段、入口、状态和承诺。指出哪两处给了不同信号。'],
          ['hypothesis', '问题优先级与反证', '解释最该先修什么、为什么。列一个可能推翻这项判断的观察。'],
        ]
      : evidenceFields
  if (n === 1)
    return project
      ? task.handoff.map((desc, i) => [['proposal', 'rollout', 'action'][i], '交付项 ' + (i + 1), desc])
      : [
          ['reason', '你会如何取舍', '写出采用的方案、另一种方案成立的条件，以及你愿意承受的代价。'],
          ['keep', '具体改法与必须保留的行为', '涉及哪些字段、组件和操作路径？把改动边界说清楚。'],
        ]
  if (n === 2)
    return [
      [
        'revised',
        project ? '整合成最终实现要求' : '修订后的实现要求',
        '条件变化后，哪些决定仍然成立？给 Codex 写下改动和保持原样的部分。',
      ],
      ['risk', '遗留风险与应对', '列出容易漏掉的状态、撤回方案或需要继续核实的假设。'],
    ]
  return verification
}
const stageNames = (task) =>
  task.inspect
    ? ['跨页诊断', '设计交付', '处理冲突', '验收复盘']
    : ['独立诊断', '比较方案', '条件变化', '验收复盘']
const time = (when) => new Date(when).toLocaleString('zh-CN', { hour12: false })
const valuePresent = (entry, key) => Boolean(entry[key]?.trim())
const done = (task, step, record) =>
  fieldsFor(task, step).every(([key]) => valuePresent(record, key)) &&
  (step !== 1 || task.inspect || !!choiceNames[record.selected])
function TaskList({ items, project }) {
  const { study } = useStudy()
  const [peek, view] = useState(null)
  const [tab, change] = useState(0)
  return (
    <section className="tr-list">
      <h3>
        {project ? <SquareStack size={19} /> : <ScanSearch size={19} />}
        {project ? '综合项目' : '单页诊断'}
      </h3>
      {items.map((b, i) => {
        const e = study.tasks[b.id] || {}
        const reviewing = e.passed && e.step < 4
        const current = reviewing
          ? '继续复练'
          : e.passed
            ? '已提交'
            : e.step || e.evidence || e.goal
              ? '继续'
              : '开始'
        return (
          <div key={b.id} className="tr-row">
            <Link to={taskPath(b.id)}>
              <span className="ds-num">{project ? 'P' + (i + 1) : pad(i + 1)}</span>
              <div>
                <b>{b.title}</b>
                <p>
                  {project ? b.inspect.map((id) => getCase(id).page).join(' → ') : b.page + ' · ' + b.role}
                </p>
              </div>
              <span className={'tr-status ' + (e.passed && !reviewing ? 'done' : '')}>
                {e.passed && !reviewing && <Check size={15} />}
                {current}
                <ChevronRight size={16} />
              </span>
            </Link>
            <div className="ds-actions">
              <IconButton
                label={'看快照 · ' + b.title}
                onClick={() => {
                  view(b)
                  change(0)
                }}
              >
                <Expand size={16} />
              </IconButton>
              <Save area="tasks" id={b.id} short />
            </div>
          </div>
        )
      })}
      {peek && (
        <Dialog title={peek.title} mode="popup" close={() => view(null)}>
          {peek.inspect && <PageTabs inspect={peek.inspect} active={tab} choose={change} />}
          <Exhibit id={peek.inspect ? peek.inspect[tab] : peek.id} />
          <p className="ds-muted ds-small">静态教学快照，业务数据为虚构。</p>
          <p className="ds-prompt">{peek.task || peek.prompt}</p>
          <Link className="ds-btn primary" to={taskPath(peek.id)}>
            进入训练
            <ArrowRight size={16} />
          </Link>
        </Dialog>
      )}
    </section>
  )
}
function Directory() {
  const { study } = useStudy()
  const [params] = useSearchParams()
  const chosen = params.get('product')
  const p = Object.hasOwn(products, chosen) ? chosen : 'care'
  const [name, label, desc] = products[p]
  const items = briefs.filter((b) => b.product === p),
    combos = projects.filter((b) => b.product === p)
  const recent = allCases
    .filter((b) => {
      const e = study.tasks[b.id]
      return e && (!e.passed || e.step < 4) && (e.goal || e.evidence || e.step || e.passed)
    })
    .sort((a, b) => study.tasks[b.id].when - study.tasks[a.id].when)[0]
  return (
    <div className="ds-page tr-page">
      <Intro
        title="案例训练"
        extra={
          <Link className="ds-btn" to="/practice/quick">
            <BookOpenCheck size={17} />
            引导式练习
          </Link>
        }
      >
        先给出自己的诊断，再比较两种改法。遇到临时新增的限制，重新决定要保留什么、怎样验收。
      </Intro>
      {recent && (
        <Link className="tr-resume" to={taskPath(recent.id)}>
          <History size={17} />
          继续上次草稿　{products[recent.product][0]} · {recent.title}
          <ArrowRight size={16} />
        </Link>
      )}
      <div className="tr-directory">
        <div className="tr-chooser">
          <nav aria-label="选择训练产品">
            {Object.entries(products).map(([id, [brand, type]]) => {
              const Icon = icons[id]
              return (
                <Link key={id} aria-current={id === p ? 'page' : undefined} to={practiceHome(id)}>
                  <Icon size={18} />
                  <b>{type}</b>
                  <span>
                    {allCases.filter((b) => b.product === id && study.tasks[b.id]?.passed).length} / 7
                  </span>
                </Link>
              )
            })}
          </nav>
          <p>6 个虚构产品，30 次独立诊断与 12 个跨页项目。数字表示已提交份数，不代表能力评级。</p>
        </div>
        <div className="tr-content">
          <div className="ds-between">
            <h2>
              {name} <span>{label}</span>
            </h2>
            {p === 'care' && (
              <Link to="/lab/list" className="ds-link">
                动手改机构列表 <ArrowRight size={16} />
              </Link>
            )}
          </div>
          <p>{desc}</p>
          <TaskList items={items} />
          <TaskList items={combos} project />
          <p className="ds-muted ds-small">
            每题是一份独立的教学快照。可直接挑战综合项目，也可以先写单页诊断，再带入自己的判断。
          </p>
        </div>
      </div>
    </div>
  )
}

function PageTabs({ inspect, active, choose }) {
  return (
    <div className="ds-tags tr-tabs" role="group" aria-label="关联页面">
      {inspect.map((id, i) => (
        <button key={id} aria-pressed={active === i} onClick={() => choose(i)}>
          {getCase(id).page}
        </button>
      ))}
    </div>
  )
}
function CompareDrafts({ task, close }) {
  const [side, set] = useState(0)
  return (
    <Dialog title="比较初版改稿" close={close} mode="wide">
      <p className="ds-wide-goal">{task.role}</p>
      <div className="tr-duel">
        <Segments
          aria="查看不同改稿"
          value={side}
          choose={set}
          labels={['改稿 A', '改稿 B']}
          className="tr-duel-swap"
        />
        <div className="tr-duel-pair">
          {task.proposals.map((proposal, i) => (
            <section key={i} className={i === side ? '' : 'tr-duel-hidden'}>
              <h3>方案 {i === 0 ? 'A' : 'B'}</h3>
              <div className="tr-plate-in">
                <Revision id={task.id} side={i + 1} />
              </div>
              <p>{proposal}</p>
            </section>
          ))}
        </div>
      </div>
      <p className="ds-small ds-muted">
        仅展示主要改动，补充数据为虚构。两种初稿都基于最初的约束，请自行检查新增条件下的风险。
      </p>
    </Dialog>
  )
}
function Plate({ task, entry, write, large = false, canCompare = false, side = 0, preview }) {
  const { study } = useStudy()
  const [tab, change] = useState(0)
  const id = task.inspect?.[tab] || task.id
  const label = getCase(id).page
  const prev = study.tasks[id]
  const canPin = !task.inspect && !large && !side
  const pin = canPin && entry.pinX != null && entry.pinY != null
  const bound = (n) => Math.round(Math.max(0, Math.min(100, n)))
  function mark(e) {
    const box = e.currentTarget.getBoundingClientRect()
    if (!e.detail && !e.clientX && !e.clientY) write({ pinX: 50, pinY: 50 })
    else
      write({
        pinX: bound(((e.clientX - box.left) * 100) / box.width),
        pinY: bound(((e.clientY - box.top) * 100) / box.height),
      })
  }
  function move(e) {
    const v = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (v) {
      e.preventDefault()
      const d = e.shiftKey ? 5 : 1
      write({ pinX: bound((entry.pinX ?? 50) + v[0] * d), pinY: bound((entry.pinY ?? 50) + v[1] * d) })
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      clear()
    }
  }
  function clear() {
    write({ pinX: undefined, pinY: undefined })
  }
  return (
    <div className="tr-plate">
      {task.inspect ? (
        <PageTabs inspect={task.inspect} active={tab} choose={change} />
      ) : (
        <b className="tr-plate-title">{label}</b>
      )}
      {canCompare && (
        <Segments
          aria="对照原图与改稿"
          value={side}
          choose={preview}
          className="tr-view-change"
          labels={['原图', '改稿 A', '改稿 B']}
        />
      )}
      <div className="tr-plate-in">
        {side ? <Revision id={id} side={side} /> : <Exhibit id={id} />}
        {canPin && (
          <button
            type="button"
            onKeyDown={move}
            onClick={mark}
            className="tr-pinboard"
            aria-label="在案例上标记观察位置"
            aria-describedby="pin-note"
          >
            {pin && (
              <span style={{ left: entry.pinX + '%', top: entry.pinY + '%' }}>
                <MapPin size={26} fill="#b93813" />
              </span>
            )}
          </button>
        )}
      </div>
      {canPin && (
        <div className="ds-between tr-pin-label">
          <span id="pin-note" role="status">
            {pin
              ? '相对位置　横向 ' + entry.pinX + '% · 纵向 ' + entry.pinY + '%'
              : '点快照或用方向键标出观察位置（可选）'}
          </span>
          {pin && (
            <button className="ds-quiet" onClick={clear}>
              清除标记
            </button>
          )}
        </div>
      )}
      <div className="ds-muted ds-small">
        {side ? '初版局部改稿 · 示例数据为虚构，尚未考虑新增限制' : '静态教学快照 · 业务数据为虚构'}
      </div>
      {task.inspect && (
        <details key={id} className="ds-prior">
          <summary>回看「{label}」的单页诊断</summary>
          {prev?.evidence ? (
            <div>
              <b>我的证据</b>
              <p>{prev.evidence}</p>
              <b>判断</b>
              <p>{prev.hypothesis}</p>
              <p>{prev.revised}</p>
            </div>
          ) : (
            <p>这个页面还没有诊断记录。可以直接在本项目中写下判断。</p>
          )}
          <Link className="ds-link" to={taskPath(id) + '?back=' + task.id}>
            进入单页诊断
            <ArrowRight size={16} />
          </Link>
        </details>
      )}
    </div>
  )
}
function LessonClues({ task }) {
  const { from } = useStudy()
  const { pathname, search } = useLocation()
  const ids = useMemo(
    () => Array.from(new Set(task.units || task.inspect.flatMap((id) => getCase(id).units))),
    [task]
  )
  return (
    <details className="tr-clues">
      <summary>
        <LibraryBig size={16} />
        查阅关联课程与术语
      </summary>
      <p className="ds-muted ds-small">
        可以从不同角度解释同一现象。点术语查看用法，进入课程后可返回当前草稿。
      </p>
      {ids.map((id) => (
        <div className="tr-clue" key={id}>
          <UnitLink id={id} onClick={() => from({ to: pathname + search, name: '返回这次训练' })} />
          <div className="ds-actions">
            {unitById(id).concepts.map((t) => (
              <TermButton key={t.cn} name={t.cn} />
            ))}
          </div>
        </div>
      ))}
    </details>
  )
}

export function taskReport(task, e) {
  const project = !!task.inspect
  const lines = [
    '# ' + products[task.product][0] + ' · ' + task.title,
    '设计整改要求（教学项目，业务数据为虚构）',
    '## 用户与任务',
    task.task || task.role,
    project
      ? '涉及页面　' + task.inspect.map((id) => getCase(id).page).join(' → ')
      : '涉及页面　' + task.page,
    '## 必须保留的约束',
    task.constraints.map((s) => '- ' + s).join('\n'),
  ]
  for (let n = 0; n < 4; n++) {
    lines.push('## ' + stageNames(task)[n])
    if (n === 1 && !project && choiceNames[e.selected])
      lines.push(
        '初步选择　' + choiceNames[e.selected] + (e.selected < 2 ? '　' + task.proposals[e.selected] : '')
      )
    if (n === 2) lines.push(task.surprise || task.conflict)
    for (const [key, label, help] of fieldsFor(task, n))
      lines.push('### ' + (n === 1 && project ? help : label), e[key]?.trim() || '待补充')
  }
  if (e.note?.trim()) lines.push('## 复盘与追加说明', e.note.trim())
  lines.push(
    '请基于修订后的实现要求落地。若早期方案与最终约束冲突，以最终要求为准。分别汇报已验证、待人工复核和仍需找目标用户验证的项目。'
  )
  return lines.join('\n\n')
}
function TaskHistory({ task, entry }) {
  return entry.history?.length ? (
    <details className="ds-prior tr-history">
      <summary>已提交的历史版本 · {entry.history.length} 份</summary>
      {entry.history.map((v, i) => {
        const report = taskReport(task, v)
        return (
          <details key={v.when || i}>
            <summary>
              {time(v.when)}　{i === 0 ? '最近一次' : ''}
            </summary>
            <p className="tr-export-text">{report}</p>
            <ExportBar value={report} name={task.title + '-版本' + (entry.history.length - i)} />
          </details>
        )
      })}
    </details>
  ) : null
}

function EvidenceResult({ task, entry, write, preview, compare }) {
  const project = !!task.inspect
  return (
    <>
      {project ? (
        <>
          <h3>对照三份交付要求</h3>
          <p>
            将你在上一阶段找到的跨页问题落到组件、接口和测试任务里。可使用 Markdown、伪代码和箭头画出路径。
          </p>
        </>
      ) : (
        <>
          <h3>对照观察</h3>
          <div className="tr-written">
            <b>你的初判</b>
            <p>{entry.hypothesis}</p>
          </div>
          {task.evidence.map((s, i) => (
            <p className="tr-evidence" key={i}>
              <span>{pad(i + 1)}</span>
              <span>
                <Gloss>{s}</Gloss>
              </span>
            </p>
          ))}
          <div className="ds-info">
            <Lightbulb size={18} />
            <p>
              <Gloss>{task.hypothesis}</Gloss>
            </p>
          </div>
          <div className="ds-between tr-compare-head">
            <h3>选择暂时支持的方向</h3>
            <button type="button" className="ds-link" onClick={compare}>
              <Expand size={16} />
              对照两种改稿
            </button>
          </div>
          <div className="tr-choices" id="tr-selected" role="group" aria-label="你的设计选择" tabIndex="-1">
            {choiceNames.map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={entry.selected === i}
                onClick={() => {
                  write({ selected: i })
                  if (i < 2) preview(i + 1)
                }}
              >
                <b>
                  {label}
                  {entry.selected === i && <Check size={16} />}
                </b>
                {i < 2 && <span>{task.proposals[i]}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
function Workbench({ task }) {
  const { notify } = useStudy()
  const [entry, write] = useRecord('tasks', task.id)
  const [params] = useSearchParams()
  const origin = getCase(params.get('back'))
  const [dialog, open] = useState(null)
  const [err, error] = useState('')
  const [n, go] = useState(() =>
    Number.isInteger(entry.step) && entry.step >= 0 && entry.step <= 4 ? entry.step : 0
  )
  const [level, unlock] = useState(n)
  const [side, preview] = useState(() => (entry.selected < 2 ? entry.selected + 1 : 0))
  const section = useRef(null)
  const project = !!task.inspect
  const names = stageNames(task)
  const [brand, type] = products[task.product]
  const fields = fieldsFor(task, n)
  const lineup = allCases.filter((b) => b.product === task.product)
  const next = lineup[lineup.findIndex((b) => b.id === task.id) + 1]
  const back = origin?.inspect?.includes(task.id)
  const report = taskReport(task, entry)
  const last = entry.history?.[0]
  const changed = !last || taskReport(task, last) !== report
  function view(stage) {
    go(stage)
    error('')
    write({ step: stage })
    requestAnimationFrame(() => {
      if (!section.current) return
      section.current.focus({ preventScroll: true })
      section.current.scrollIntoView({ block: 'start' })
    })
  }
  function alertAt(key, msg) {
    error(msg)
    const el = document.getElementById('tr-' + key)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'center' })
  }
  function advance() {
    if (n === 1 && !project && !choiceNames[entry.selected])
      return alertAt('selected', '请选择一个方向。没有合适的，可以用「自己提出」。')
    for (const [k, label] of fields)
      if (!valuePresent(entry, k)) return alertAt(k, '请补充「' + label + '」。')
    if (n === 3) return submit()
    unlock(Math.max(level, n + 1))
    view(n + 1)
  }
  function submit() {
    const missing = names.findIndex((_, i) => !done(task, i, entry))
    if (missing >= 0) {
      view(missing)
      error('这一项仍有空白，请补齐后再提交。')
      return
    }
    const { history = [], ...copy } = entry
    write({
      passed: true,
      step: 4,
      history: changed ? [{ ...copy, when: Date.now() }, ...history].slice(0, 25) : history,
    })
    unlock(4)
    view(4)
    notify(changed ? '已存入「我的学习」与版本记录。' : '已保存，目前内容与上次相同。')
  }
  function reset() {
    const fields = Object.fromEntries(
      Object.keys(entry)
        .filter((k) => !['history', 'mark'].includes(k))
        .map((k) => [k, undefined])
    )
    write({ ...fields, passed: !!entry.history?.length, step: 0 })
    unlock(0)
    open(null)
    preview(0)
    view(0)
  }
  const canCompare = n > 0 && !project
  const plateProps = { task, entry, write, canCompare, side: canCompare ? side : 0, preview }
  const panel = <Plate {...plateProps} />
  return (
    <div className="ds-page tr-space">
      <div className="ds-between tr-crumb">
        <div className="ds-actions">
          <Link className="ds-quiet" to={practiceHome(task.product)}>
            <ChevronLeft size={16} />
            {brand} · {type}
          </Link>
          {back && (
            <Link className="ds-link" to={taskPath(origin.id)}>
              返回综合项目
            </Link>
          )}
          <span>
            {project ? '综合项目' : '单页诊断'} {task.id.slice(-1)}
          </span>
        </div>
        <Save area="tasks" id={task.id} />
      </div>
      <h1>{task.title}</h1>
      <p className="tr-role">{task.role || task.task}</p>
      <div className="tr-split">
        <aside className="tr-stage">
          {panel}
          <LessonClues task={task} />
        </aside>
        <article className="tr-assignment ds-prose" ref={section} tabIndex={-1}>
          <nav className="tr-progress" aria-label="训练步骤">
            {names.map((label, i) => (
              <button
                key={label}
                type="button"
                disabled={i > level}
                aria-current={n === i ? 'step' : undefined}
                onClick={() => view(i)}
              >
                <span>{i < n && done(task, i, entry) ? <Check size={14} /> : i + 1}</span>
                {label}
              </button>
            ))}
          </nav>
          <div className="tr-mobile-see">
            <button className="ds-link" onClick={() => open('preview')}>
              <Expand size={16} />
              随时回看快照
            </button>
            <button className="ds-quiet" onClick={() => open('course')}>
              <LibraryBig size={16} />
              关联课程
            </button>
          </div>
          <details key={n} open={!n} className="tr-boundary">
            <summary>本次迭代的边界</summary>
            <ul>
              {task.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
          {n === 0 ? (
            <>
              <h2>{project ? '沿页面追踪同一个决定' : '先写独立判断'}</h2>
              <p className="ds-prompt">
                {task.prompt ||
                  '切换上方标出的关联页面，从用户进入到作出决定，找出最有代价的一次误解。再按优先级列出你的证据。'}
              </p>
            </>
          ) : null}
          {n === 1 && (
            <EvidenceResult
              task={task}
              entry={entry}
              write={write}
              preview={preview}
              compare={() => open('compare')}
            />
          )}
          {n === 2 && (
            <>
              <h2>{project ? '出现目标冲突' : '现在，条件变了'}</h2>
              <p className="ds-prompt">{task.conflict || task.surprise}</p>
              <div className="tr-written">
                <b>你先前的方案</b>
                <p>{entry.keep || entry.proposal}</p>
                <p>{entry.rollout}</p>
                <p>{entry.action}</p>
              </div>
            </>
          )}
          {n === 3 && (
            <>
              <h2>把验收分成三部分</h2>
              <p>先写哪些现象可以测，再区分需要人工评审和用户参与的部分。提交后，对照一份可执行的安排。</p>
              <div className="tr-written">
                <b>本次修订</b>
                <p>{entry.revised}</p>
              </div>
            </>
          )}
          {n < 4 ? (
            <>
              {fields.map(([key, label, help]) => (
                <FieldFor
                  key={key}
                  id={'tr-' + key}
                  name={key}
                  title={label}
                  help={help}
                  rows={project && n === 1 ? 5 : 3}
                  entry={entry}
                  write={write}
                />
              ))}
              {err && (
                <p className="ds-error" role="alert">
                  {err}
                </p>
              )}
              <div className="ds-between tr-control">
                {n > 0 ? (
                  <button className="ds-quiet" type="button" onClick={() => view(n - 1)}>
                    <ChevronLeft size={16} />
                    上一步
                  </button>
                ) : (
                  <span className="ds-muted ds-small">草稿保存在本机</span>
                )}
                <button className="ds-btn primary" type="button" onClick={advance}>
                  {['对照参考并继续', '带入新约束', '制定验收方法', '提交并复盘'][n]}
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="tr-done">
                <ClipboardCheck size={21} />
                已提交，回看分歧
              </h2>
              <p className="ds-muted ds-small">
                这里只记录你的作答。以下是基于这组约束的一种解法，不能替代真实测试。
              </p>
              <div className="tr-written">
                <b>你的修订</b>
                <p>{entry.revised}</p>
              </div>
              <h3>{project ? '一份交付范例' : '如何回应变化'}</h3>
              <p>
                <Gloss>{task.sample || task.response}</Gloss>
              </p>
              <CheckList items={task.verify || task.acceptance} heading="对照这份验收安排" />
              <details className="ds-prior" open>
                <summary>对照你提出的验证方法</summary>
                {verification.map(([key, name]) => (
                  <div key={key}>
                    <b>{name}</b>
                    <p>{entry[key]}</p>
                  </div>
                ))}
              </details>
              <FieldFor
                name="note"
                title="复盘与追加说明（可选）"
                help="你和参考方案基于哪些不同假设？如果上线后数据相反，先排查什么？"
                entry={entry}
                write={write}
              />
              <div className="tr-control ds-actions">
                <button className="ds-btn" onClick={submit}>
                  <Check size={16} />
                  保存复盘版本
                </button>
                <button type="button" className="ds-quiet" onClick={() => open('reset')}>
                  <Repeat2 size={16} />
                  重新训练
                </button>
              </div>
              <details className="ds-prior">
                <summary>预览发给 Codex 的需求</summary>
                <p className="tr-export-text">{report}</p>
              </details>
              <ExportBar value={report} name={brand + '-' + task.title} />
              <div className="tr-follow">
                <Link
                  className="ds-link"
                  to={back ? taskPath(origin.id) : next ? taskPath(next.id) : '/review'}
                >
                  {back ? '回到综合项目' : next ? '下一项 · ' + next.title : '导入自己项目的截图'}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </>
          )}
          <TaskHistory task={task} entry={entry} />
        </article>
      </div>
      {dialog === 'reset' && (
        <Dialog mode="popup" title="重新训练" close={() => open(null)}>
          <p>将清空本次草稿。已提交的版本和收藏仍然保留。{changed ? '还有未存为版本的更改。' : ''}</p>
          <div className="ds-actions tr-control">
            <button className="ds-btn primary" onClick={() => open(null)}>
              先保留
            </button>
            <button type="button" className="ds-btn" onClick={reset}>
              清空草稿重练
            </button>
          </div>
        </Dialog>
      )}
      {dialog === 'compare' && <CompareDrafts task={task} close={() => open(null)} />}
      {dialog === 'preview' && (
        <Dialog title="回看页面" mode="drawer" close={() => open(null)}>
          <Plate {...plateProps} large />
        </Dialog>
      )}
      {dialog === 'course' && (
        <Dialog title="训练提示" mode="drawer" close={() => open(null)}>
          <LessonClues task={task} />
        </Dialog>
      )}
    </div>
  )
}
export default function Training(props) {
  const { param } = props
  if (!param) return <Directory />
  if (param === 'quick' || /^[0-3]$/.test(param)) return <Classic {...props} />
  const task = getCase(param)
  return task ? <Workbench task={task} /> : <Navigate replace to="/practice" />
}
