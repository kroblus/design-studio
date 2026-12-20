import React, { lazy, useState, useRef, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  Check,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  Download,
  Upload,
  NotebookPen,
  ListChecks,
  History,
  Database,
  Search,
  SlidersHorizontal,
  ClipboardList,
} from 'lucide-react'
import { unitById, products, modules, moduleId, inModule, lessonUrl, pad, getTerm, normalize } from './data'
import { briefs, projects } from './cases'
import studies from './labs/studies'
import audits from './labs/audits'
import { trackFor } from './tracks'
import { useStudy, useRecord, transferOut, parseStudy, mergeStudy, saveText, studyKey } from './state'
import { Intro, Dialog, Segments, Save, Copy, FieldFor, UnitLink } from './UIKit'
import './notebook.css'
const OldMine = lazy(() => import('../pages/Mine'))
const tabs = [
  ['overview', '学习记录', History],
  ['marks', '我的收藏', BookmarkCheck],
  ['notes', '笔记与作答', NotebookPen],
  ['skills', '能力复盘', ListChecks],
  ['storage', '记录与备份', Database],
]
const href = (id) => '/mine?tab=' + id
const areaLabel = { course: '课程', words: '术语', tasks: '训练', labs: '实验与路线' }
const allTasks = [...briefs, ...projects]
const capabilities = [
  [
    '观察界面',
    '不猜设计意图，先指出一个可验证的差异。',
    '借助对照图，能说出哪些元素最醒目、哪些挨得近。',
    '拿一张新页面，能区分任务要求与自己最先看到的东西，指出具体位置。',
    '换到陌生产品，能独立区分事实、推测和需要继续观察的行为。',
    [1, 3, 6, 11],
    'care-1',
    'observed',
    'evidence',
  ],
  [
    '诊断原因',
    '为同一现象给出两种可能解释，并设计一个能区分它们的检查。',
    '看参考后能指出导致拥挤的间距或强调问题。',
    '能主动列出多个原因，通过改变一个变量寻找反证。',
    '能把表面现象追到信息架构、接口状态或上下游任务，说明假设何时不成立。',
    [5, 12, 15, 32],
    'tool-3',
    'draft',
    'hypothesis',
  ],
  [
    '专业表达',
    '用一段自然的设计评审意见描述问题，不让术语代替证据。',
    '对照段落能把专有名词解释给同事听。',
    '能从自己的观察出发，自然用上一个术语并说出它解释不了什么。',
    '能向用户、设计师与开发者分别表达同一问题，保留约束和不确定性。',
    [6, 26, 41, 44],
    'reader-2',
    'draft',
    'hypothesis',
  ],
  [
    '测量与验证',
    '写清一个数字说明什么，再列出它无法直接回答的问题。',
    '在提示下能把可测参数、人工感受和行为指标分开。',
    '能为一个方案分别写出测量方法、评审依据与用户测试任务。',
    '换到新产品能自己定义分母、处理异常样本、解释结果边界。',
    [22, 46, 53, 54],
    'desk-1',
    'measure',
    'research',
  ],
  [
    '判断取舍',
    '面对限制变化，说明为何调整，并明确不打算优化什么。',
    '能在两个可行方案中说出自己的偏好。',
    '能按角色、风险和数据约束比较两案，指出各自的代价。',
    '能在目标冲突时修订决定，写明可逆改动、风险与撤回条件。',
    [13, 23, 30, 45],
    'care-p2',
    'revision',
    'revised',
  ],
  [
    '工程验收',
    '给 Codex 一份可以实施、复测和复核范围的需求。',
    '能把“更精致”替换为具体组件及属性变化。',
    '能注明必须保留的功能、多个状态、边界数据与预期行为。',
    '跨页核对接口、异常处理和回归结果，指出哪些结论仍需用户验证。',
    [38, 56, 57, 60],
    'shop-p2',
    'draft',
    'measure',
  ],
]
const grades = ['还没有证据', '需要提示', '能独立完成', '能迁移到新场景']
const toDate = (n) => (n ? new Date(n).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }) : '')
const toTime = (n) => (n ? new Date(n).toLocaleString('zh-CN', { hour12: false }) : '')
const hasText = (v) => typeof v === 'string' && v.trim()
function labInfo(id) {
  if (id.startsWith('trail-')) {
    const [, route, n] = id.split('-'),
      track = trackFor(route)
    return ['路线 · ' + track.short + ' · ' + track.steps[n][1], '/paths/' + route]
  }
  if (id === 'list') return ['机构列表设计推演', '/lab/list']
  if (id === 'mood') return ['七种气质，一份详情', '/lab/mood']
  const [key, n] = id.split('-')
  if (key === 'system') return [studies[n - 1].name + ' · ' + studies[n - 1].label, '/lab/research?item=' + n]
  if (key === 'audit') return ['代码评审 · ' + audits[n - 1].label, '/lab/audit?item=' + n]
  return [capabilities[n][0], href('skills')]
}
function makeRows(study) {
  const rows = []
  for (const area of Object.keys(areaLabel)) {
    for (const [id, entry] of Object.entries(study[area])) {
      if (area === 'labs' && id.startsWith('ability-')) continue
      const task = area === 'tasks' ? allTasks.find((b) => b.id === id) : null
      const unit = area === 'course' ? unitById(+id) : null
      const [label, to] = unit
        ? [pad(id) + '　' + unit.title, lessonUrl(+id)]
        : task
          ? [products[task.product][0] + ' · ' + task.title, '/practice/' + id]
          : area === 'words'
            ? [id + '　' + getTerm(id).en, null]
            : labInfo(id)
      const fields = Object.entries({
        note: unit ? '课堂笔记' : '记录',
        observed: '第一印象',
        draft: '我的需求',
        measure: '验证方法',
        revision: '复盘记录',
        translate: '日常表达',
        express: '评审表达',
        goal: '目标',
        evidence: '观察依据',
        hypothesis: '判断',
        reason: '方案取舍',
        keep: '保留与改动',
        proposal: '交付项一',
        rollout: '交付项二',
        action: '交付项三',
        revised: '修订要求',
        risk: '风险与应对',
        judge: '人工判断',
        research: '用户验证',
        choiceText: '独立判断',
      })
        .filter(([name]) => hasText(entry[name]))
        .map(([k, label]) => [label, entry[k]])
      rows.push({ id, area, label, to, entry, fields, key: area + id, unit, task })
    }
  }
  return rows.sort((a, b) => (b.entry.when || 0) - (a.entry.when || 0))
}
function inProgress(row) {
  const { entry, area } = row
  if (!entry.passed) return !!row.fields.length
  if (area === 'tasks') return entry.step < 4
  if (area === 'course' && entry.history?.[0])
    return ['draft', 'observed', 'choice', 'evidence', 'measure', 'revision'].some(
      (k) => entry.history[0][k] !== entry[k]
    )
  return false
}
function Row({ item, detail = false }) {
  const { open } = useStudy()
  const { id, to, area, entry, label, fields, unit } = item
  const [expose, show] = useState(false)
  const inner = (
    <>
      <div className="nb-row-label">
        <small>{areaLabel[area]}</small>
        <b>{label}</b>
      </div>
      <span>
        {entry.passed
          ? inProgress(item)
            ? area === 'tasks'
              ? '复练中'
              : '有修订'
            : '已提交'
          : fields.length
            ? '有作答'
            : ''}
        　{toDate(entry.when)}
        <ChevronRight size={16} />
      </span>
    </>
  )
  const value = fields.map(([k, v]) => k + '\n' + v).join('\n\n')
  return (
    <div className="nb-row">
      <div className="nb-row-link">
        {to ? (
          <Link to={to}>{inner}</Link>
        ) : (
          <button onClick={() => open({ type: 'term', name: id, tab: detail ? (entry.note ? 2 : 1) : 0 })}>
            {inner}
          </button>
        )}
        <Save area={area} id={id} short />
      </div>
      {detail && (
        <div className="nb-row-details">
          <p className={'nb-fragment' + (expose ? ' full' : '')}>{expose ? value : fields[0]?.[1]}</p>
          <div className="ds-actions">
            <button className="ds-link" onClick={() => show(!expose)} aria-expanded={expose}>
              {expose ? '收起' : '查看全部 · ' + fields.length + ' 项'}
            </button>
            {unit && entry.note && (
              <button className="ds-quiet" onClick={() => open({ type: 'note', uid: unit.id })}>
                <NotebookPen size={15} />
                编辑笔记
              </button>
            )}
            {unit && (
              <Link className="ds-quiet" to={lessonUrl(unit.id, 'apply')}>
                复盘练习
              </Link>
            )}
            {expose && <Copy value={value} />}
          </div>
        </div>
      )}
    </div>
  )
}
function Collection({ rows, mode }) {
  const [segment, pick] = useState('all'),
    [query, write] = useState('')
  const info = mode === 'notes'
  const items = rows.filter(
    (r) =>
      (segment === 'all' || r.area === segment) &&
      (info ? r.fields.length : r.entry.mark) &&
      (!query || normalize(r.label + (info ? r.fields.flat().join(' ') : '')).includes(normalize(query)))
  )
  const { study } = useStudy()
  const value = items
    .map((r) => '## ' + r.label + '\n\n' + r.fields.map(([k, v]) => '### ' + k + '\n\n' + v).join('\n\n'))
    .join('\n\n')
  return (
    <>
      <div className="ds-between">
        <h2>{info ? '笔记与作答' : '我的收藏'}</h2>
        {info && items.length > 0 && (
          <button
            className="ds-quiet"
            onClick={() => saveText('# 设计力研习室 · 当前筛选结果\n\n' + value, '研习笔记.md')}
          >
            <Download size={16} />
            导出所列笔记
          </button>
        )}
      </div>
      <div className="ds-index-filter nb-filter">
        <label className="ds-search">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => write(e.target.value)}
            aria-label="查找记录"
            placeholder={info ? '搜索笔记、作答或标题' : '搜索收藏标题'}
          />
        </label>
        <select
          className="ds-select"
          aria-label="筛选记录"
          value={segment}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="all">全部类型</option>
          {Object.entries(areaLabel).map(([key, title]) => (
            <option value={key} key={key}>
              {title}
            </option>
          ))}
        </select>
      </div>
      {items.map((r) => (
        <Row key={r.key} item={r} detail={info} />
      ))}
      {!items.length && (
        <div className="nb-empty">
          {query || segment !== 'all' ? (
            <>
              没有匹配记录。
              <button
                className="ds-link"
                onClick={() => {
                  write('')
                  pick('all')
                }}
              >
                清除筛选
              </button>
            </>
          ) : (
            <>
              {info
                ? '在课堂上写下第一印象，或在术语里尝试互译，草稿就会留在这里。'
                : '点按课名、术语、专题或训练旁的书签，方便以后回顾。'}{' '}
              <Link className="ds-link" to={lessonUrl(study.last)}>
                回到课程
              </Link>
            </>
          )}
        </div>
      )}
      {info && (
        <p className="ds-muted ds-small">
          每项显示最新草稿。历史提交可在相应练习中回看。项目评审和图片单独保存在本机。
        </p>
      )}
    </>
  )
}
function Overview({ rows }) {
  const { study } = useStudy()
  const [filter, set] = useState(0)
  const [all, see] = useState(false)
  const { last } = study
  const recent = rows.filter(
    (r) => r.entry.seen || r.entry.passed || r.fields.length || (r.area === 'labs' && !r.entry.mark)
  )
  const scores = [
    ['课程练习', Object.values(study.course).filter((e) => e.passed).length, 60],
    ['单页诊断', briefs.filter((b) => study.tasks[b.id]?.passed).length, 30],
    ['综合项目', projects.filter((b) => study.tasks[b.id]?.passed).length, 12],
  ]
  const list =
    filter === 1 ? recent.filter((r) => r.entry.passed) : filter === 2 ? recent.filter(inProgress) : recent
  return (
    <>
      <div className="nb-figures">
        {scores.map(([text, n, max]) => (
          <div key={text}>
            <span>{text}</span>
            <strong>
              {n} <small>/ {max}</small>
            </strong>
            <progress max={max} value={n} aria-label={text + '提交数'} />
          </div>
        ))}
      </div>
      <p className="ds-small ds-muted">
        每项首次完整提交后计入进度，重练会保留原记录。想判断能力变化，可以在「能力复盘」中对照早期作品。
      </p>
      <Link className="nb-next" to={lessonUrl(last)}>
        <BookOpen size={21} />
        <div>
          <span>
            {study.course[last]?.seen ? '继续研读' : '从这节开始'} · {modules[moduleId(last)][0]}
          </span>
          <b>
            {pad(last)}　{unitById(last).title}
          </b>
        </div>
        <ArrowRight size={18} />
      </Link>
      <div className="ds-between">
        <h2>最近的学习</h2>
        <Segments
          labels={['全部', '已提交', '作答中']}
          aria="按提交状态筛选"
          choose={(v) => {
            set(v)
            see(false)
          }}
          value={filter}
        />
      </div>
      {list.slice(0, all ? list.length : 6).map((row) => (
        <Row key={row.key} item={row} />
      ))}
      {!list.length && (
        <div className="nb-empty">
          这里还没有记录。
          <Link className="ds-link" to="/practice">
            选一个案例写下诊断
          </Link>
        </div>
      )}
      {list.length > 6 && (
        <button className="ds-link" onClick={() => see(!all)}>
          {all ? '收起' : '展开全部 ' + list.length + ' 项'}
        </button>
      )}
      <div className="nb-all">
        <h2>分模块回顾</h2>
        {modules.map(([label, goal, desc], i) => {
          const rows = inModule(i)
          const count = rows.filter((u) => study.course[u.id]?.passed).length
          return (
            <details key={label}>
              <summary>
                <span className="ds-num">{pad(i + 1)}</span>
                <b>{label}</b>
                <span>{count} / 5</span>
              </summary>
              <p className="ds-muted">{desc}</p>
              {rows.map((u) => (
                <Link className="nb-unit" to={lessonUrl(u.id)} key={u.id}>
                  {study.course[u.id]?.passed ? (
                    <CircleCheck size={17} />
                  ) : (
                    <span className="ds-num">{pad(u.id)}</span>
                  )}
                  <div>{u.title}</div>
                  <ChevronRight size={15} />
                </Link>
              ))}
            </details>
          )
        })}
      </div>
    </>
  )
}

function Skills({ rows }) {
  const { study, notify } = useStudy()
  const [at, go] = useState(0)
  const [entry, write] = useRecord('labs', 'ability-' + at)
  const [name, question, prompt, independent, transfer, related, task, courseField, taskField] =
    capabilities[at]
  const samples = rows.flatMap((r) => {
    const text =
      r.area === 'tasks'
        ? r.entry[taskField]
        : r.area === 'course'
          ? r.entry[courseField]
          : at === 2 && r.area === 'words'
            ? r.entry.express || r.entry.translate
            : null
    return hasText(text) ? [{ ...r, text }] : []
  })
  const old = samples.at(-1),
    latest = samples[0]
  const levels = ['先做下面的迁移任务，留下一份可复查的作品。', prompt, independent, transfer]
  const changed =
    !entry.history?.length || entry.history[0].note !== entry.note || entry.history[0].level !== entry.level
  function save() {
    const when = Date.now()
    write({
      stamped: when,
      history: [{ when, note: entry.note, level: entry.level }, ...(entry.history || [])].slice(0, 25),
    })
    notify('已保存这次能力复盘。')
  }
  return (
    <div className="nb-skills ds-prose">
      <h2>能力复盘</h2>
      <p>
        选择一项能力，对照作品找证据。这里的标准用于自查，取决于任务难度和是否借助提示，不能换算成审美分数。
      </p>
      <div className="ds-tags nb-skills-nav" role="group" aria-label="选择复盘能力">
        {capabilities.map(([name], i) => (
          <button type="button" key={name} aria-pressed={at === i} onClick={() => go(i)}>
            {name}
            {study.labs['ability-' + i]?.stamped && <Check size={15} />}
          </button>
        ))}
      </div>
      <div key={at}>
        <p className="ds-prompt">{question}</p>
        <h3>对照你写过的内容</h3>
        {latest ? (
          <>
            {[latest, old !== latest ? old : null].filter(Boolean).map((s, i) => (
              <div className="nb-sample" key={s.key}>
                <div className="ds-between">
                  <span>
                    {i ? '较早一份' : '最近一份'}　{toDate(s.entry.when)}
                  </span>
                  <b>{s.label}</b>
                </div>
                <p>{s.text}</p>
                {s.to && (
                  <Link className="ds-link" to={s.to}>
                    回到这项练习
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            ))}
            <p className="ds-small ds-muted">
              按记录最近改动排序，摘取与该能力有关的作答。若任务不同，请分别说明难度和提示条件。
            </p>
          </>
        ) : (
          <p>
            还没有能摘录的作答。先做一次「{allTasks.find((b) => b.id === task).title}
            」，也可以引用你自己的项目经验。
          </p>
        )}
        <Link className="ds-link" to={'/practice/' + task}>
          <ClipboardCheck size={16} />
          试一次迁移任务
          <ArrowRight size={16} />
        </Link>
        <h3>目前的证据支持哪一项</h3>
        <div className="nb-rubric" role="radiogroup" aria-label={name + '自查'}>
          {grades.map((title, i) => (
            <label key={i}>
              <input
                type="radio"
                name="ability"
                checked={entry.level === i}
                onChange={() => write({ level: i })}
              />
              <div>
                <b>{title}</b>
                <span>{levels[i]}</span>
              </div>
            </label>
          ))}
        </div>
        <FieldFor
          entry={entry}
          write={write}
          name="note"
          title="复盘依据与下一次目标"
          help="引用一个具体观察。你用了什么提示，还有哪个新场景能验证自己的判断？"
        />
        <button
          className="ds-btn primary"
          disabled={entry.level == null || !entry.note?.trim() || !changed}
          onClick={save}
        >
          <Check size={16} />
          保存这次复盘
        </button>
        {entry.stamped && <span className="nb-time">已记录　{toTime(entry.stamped)}</span>}
        {entry.history?.length > 0 && (
          <details className="ds-prior">
            <summary>成长记录 · {entry.history.length} 份</summary>
            {entry.history.map((v) => (
              <div key={v.when}>
                <b>
                  {toTime(v.when)}　{grades[v.level]}
                </b>
                <p>{v.note}</p>
              </div>
            ))}
          </details>
        )}
        <h3>用这些课程补充练习</h3>
        {related.map((uid) => (
          <UnitLink id={uid} key={uid} />
        ))}
      </div>
    </div>
  )
}
function TransferData() {
  const { study, setStudy, error } = useStudy()
  const input = useRef(null)
  const [candidate, show] = useState(null),
    [msg, say] = useState('')
  const counts = (c) => [c.course, c.words, c.tasks, c.labs].map((x) => Object.keys(x).length)
  const [a, b, c, d] = counts(study)
  function download() {
    saveText(transferOut(study), '设计力研习室-学习档案-v3.json', 'application/json')
    say('已发起下载。请妥善保管含有个人作答的 JSON 文件。')
  }
  async function pick(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    show(null)
    try {
      if (file.size > 16 * 1024 * 1024) {
        say('文件超过 16 MB。请检查是否选中了正确的档案。')
        return
      }
      const raw = await file.text()
      if (JSON.parse(raw)?.format === 'design-studio/course-backup/v1') {
        say('这是原版的课程记录，请在下方「原版记录」中导入。')
        return
      }
      show(parseStudy(raw))
      say('')
    } catch {
      say('无法导入。请选用研习室导出的完整 v3 学习档案。现有记录没有改动。')
    }
  }
  function merge() {
    try {
      const next = mergeStudy(study, candidate)
      delete next.broken
      const raw = transferOut(next)
      parseStudy(raw)
      if (study.broken && localStorage.getItem(studyKey))
        localStorage.setItem(studyKey + '.unreadable.' + Date.now(), localStorage.getItem(studyKey))
      localStorage.setItem(studyKey, raw)
      setStudy(next)
      show(null)
      say('已合并到本机。可以在学习记录中查看。')
    } catch {
      say('未能合并。现有记录已保留，请检查浏览器可用空间或导出档案。')
      show(null)
    }
  }
  return (
    <div className="ds-prose nb-storage">
      <h2>记录与备份</h2>
      <p>
        学习记录和截图默认存放在当前浏览器。更换浏览器、访问不同域名或清除站点数据后，原记录不会自动出现在新环境中。
      </p>
      <h3>学习档案</h3>
      <p>
        {a} 条课程记录，{b} 条术语记录，{c} 条训练记录，{d}{' '}
        条专题、路线与自查记录。包括收藏、笔记、作答、阅读设置，以及每项最近 25 份已存版本。
      </p>
      <p className="ds-muted">
        不含项目评审、截图、原版练习与参数实验。导出的 JSON 未加密，请避免在作答中写入个人隐私。
      </p>
      <div className="ds-actions">
        <button className="ds-btn primary" onClick={download}>
          <Download size={16} />
          导出学习档案
        </button>
        <button className="ds-btn" onClick={() => input.current?.click()}>
          <Upload size={16} />
          导入学习档案
        </button>
      </div>
      <input
        type="file"
        aria-label="学习档案 JSON"
        accept=".json,application/json"
        hidden
        ref={input}
        onChange={pick}
      />
      {msg && (
        <p className="ds-info" role="status">
          {msg}
        </p>
      )}
      {candidate && (
        <Dialog title="确认合并学习档案" close={() => show(null)} mode="popup">
          <div className="ds-prose">
            <p>
              即将合并 {Object.keys(candidate.course).length} 条课程记录、
              {Object.keys(candidate.words).length} 条术语、{Object.keys(candidate.tasks).length} 条训练和{' '}
              {Object.keys(candidate.labs).length} 条专题、路线与自查记录。
            </p>
            <p>
              同一项的不同文字会一起保留，同名设置与选项优先使用本机已有值。历史按时间合并，每项保留最近 25
              份。继续学习将定位到第 {pad(candidate.last)} 课。
            </p>
            {error && <p>原数据若无法解析，会先在本机另存副本。写入失败将停止合并。</p>}
            <div className="ds-actions">
              <button type="button" className="ds-btn primary" onClick={merge}>
                确认合并
              </button>
              <button className="ds-btn" onClick={() => show(null)}>
                取消
              </button>
            </div>
          </div>
        </Dialog>
      )}
      <h3>原版记录</h3>
      <p>
        原站的 18 节练习、4
        个引导案例和笔记继续保存。初次进入新版会带入有关联的收藏，课堂笔记能回查原文。新旧课程任务不同，分别记录进度。
      </p>
      <Link className="ds-link" to="/mine/legacy">
        查看原版记录与导入旧备份
        <ArrowRight size={16} />
      </Link>
      <h3>项目评审</h3>
      <p>
        截图与标注单独保存在本机的 IndexedDB
        中。打开单个项目点「备份项目」可保存含截图、复核与首点记录的文件。到另一台设备的「项目评审」导入副本。学习备份不会复制项目资料。
      </p>
      <Link className="ds-link" to="/review">
        管理项目评审 <ArrowRight size={16} />
      </Link>
    </div>
  )
}
export default function Notebook(props) {
  const { study, open } = useStudy()
  const [params] = useSearchParams()
  const current = tabs.find(([id]) => params.get('tab') === id)?.[0] || 'overview'
  const rows = useMemo(() => makeRows(study), [study])
  if (props.param === 'legacy') return <OldMine {...props} />
  return (
    <div className="ds-page nb-page">
      <Intro
        title="我的学习"
        extra={
          <button className="ds-quiet" onClick={() => open({ type: 'reading' })}>
            <SlidersHorizontal size={17} />
            阅读设置
          </button>
        }
      >
        回到上次读过的页面，重看自己的判断，再用新的任务检验它。
      </Intro>
      <div className="nb-layout">
        <aside>
          <nav className="nb-nav" aria-label="个人学习档案">
            {tabs.map(([id, title, Icon]) => (
              <Link key={id} to={href(id)} aria-current={current === id ? 'page' : undefined}>
                <Icon size={18} />
                {title}
              </Link>
            ))}
          </nav>
          <div className="nb-shortcuts">
            <Link to="/paths">
              <ListChecks size={17} />
              项目研习路线
            </Link>
            <Link to="/review">
              <ClipboardList size={17} />
              项目评审记录
            </Link>
            <Link to="/mine/legacy">
              <History size={17} />
              原版学习记录
            </Link>
            <p>记录保存在本机。更换设备前，记得导出备份。</p>
          </div>
        </aside>
        <section className="nb-body" key={current}>
          {current === 'overview' ? (
            <Overview rows={rows} />
          ) : current === 'skills' ? (
            <Skills rows={rows} />
          ) : current === 'storage' ? (
            <TransferData />
          ) : (
            <Collection rows={rows} mode={current} />
          )}
        </section>
      </div>
    </div>
  )
}
