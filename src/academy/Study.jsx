import React, { useEffect, useState, useLayoutEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  CodeXml,
  FileCode,
  FlaskConical,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  NotebookPen,
  PanelLeft,
  PanelRightOpen,
  PenLine,
  ScanEye,
  SlidersHorizontal,
  Workflow,
  BookOpenText,
  Link2,
  Undo2,
  LibraryBig,
} from 'lucide-react'
import { Outline } from '../app/Shell'
import { useStudy, useRecord } from './state'
import {
  modules,
  unitById,
  units,
  moduleId,
  pad,
  products,
  reference,
  worksheetFor,
  lessonUrl,
  oldToNew,
} from './data'
import { useLearning } from '../app/learning'
import { lessons } from '../content'
import { briefs } from './cases'
import Compare from './Compare'
import audits from './labs/audits'
import studies from './labs/studies'
import { tracks } from './tracks'
import {
  UnitLink,
  Save,
  TermButton,
  Gloss,
  TermFull,
  CheckList,
  FieldFor,
  CodeBlock,
  External,
  IconButton,
  ExportBar,
} from './UIKit'

const parts = [
  ['look', '对照观察', ScanEye],
  ['reason', '原理拆解', Layers],
  ['language', '术语与语境', BookOpenText],
  ['implement', '工程实现', CodeXml],
  ['apply', '迁移练习', PenLine],
  ['more', '关联与出处', Link2],
]
function jump(id) {
  const el = document.getElementById('part-' + id)
  if (!el) return
  el.scrollIntoView({ block: 'start', behavior: 'instant' })
}
function OnThisPage({ current, setActive, small = false }) {
  return (
    <nav className={'ds-anchors' + (small ? ' ds-anchors-short' : '')} aria-label="本课导航">
      {parts.map(([key, name], index) => (
        <button
          key={key}
          type="button"
          aria-label={name}
          aria-current={current === key ? 'location' : undefined}
          onClick={() => {
            jump(key)
            setActive(key)
          }}
        >
          <span>{name}</span>
          {small && (
            <span className="ds-short-name">{['观察', '原理', '术语', '实现', '练习', '关联'][index]}</span>
          )}
        </button>
      ))}
    </nav>
  )
}
function RelatedAside({ unit, current, setActive }) {
  const { open } = useStudy()
  return (
    <aside className="ds-aside">
      <h2>本课导航</h2>
      <OnThisPage current={current} setActive={setActive} />
      <section>
        <h2>核心术语</h2>
        {unit.concepts.map((t) => (
          <TermButton name={t.cn} key={t.cn} className="ds-aside-term">
            <div>
              <b>{t.cn}</b>
              <span>{t.en}</span>
            </div>
            <PanelRightOpen size={15} />
          </TermButton>
        ))}
      </section>
      <section>
        <h2>关联课程</h2>
        {(unit.prerequisite ? [unit.prerequisite, ...unit.connects] : unit.connects)
          .slice(0, 3)
          .map(([id, why], i) => (
            <Link className="ds-aside-next" to={lessonUrl(id)} key={id} title={why}>
              <span>{pad(id)}</span>
              {unitById(id).title}
            </Link>
          ))}
      </section>
      <button type="button" className="ds-notebook" onClick={() => open({ type: 'note', uid: unit.id })}>
        <NotebookPen size={17} />
        课堂笔记
      </button>
    </aside>
  )
}
function Heading({ index }) {
  const [, title, Icon] = parts[index]
  return (
    <h2 className="ds-title2">
      <Icon size={20} strokeWidth={2} />
      {title}
    </h2>
  )
}
function Language({ unit }) {
  const [selection, set] = useState(0)
  const t = unit.concepts[selection]
  const { open } = useStudy()
  return (
    <div className="ds-language">
      <div className="ds-tags tabs" role="group" aria-label="切换本课术语">
        {unit.concepts.map((item, i) => (
          <button key={item.cn} aria-pressed={selection === i} onClick={() => set(i)}>
            {item.cn}
          </button>
        ))}
      </div>
      <div className="ds-between">
        <h3>
          {t.cn} <small>{t.en}</small>
        </h3>
        <Save area="words" id={t.cn} short />
      </div>
      <div className="ds-term-detail">
        <TermFull term={t} />
      </div>
      <button className="ds-link" onClick={() => open({ type: 'term', name: t.cn })}>
        <PanelRightOpen size={16} />
        更多产品语境与互译练习
      </button>
    </div>
  )
}
function Submission({ unit, entry, write }) {
  const { notify } = useStudy()
  const [err, error] = useState('')
  const [shown, see] = useState(!!entry.passed)
  const [history, remember] = useState(false)
  function submit() {
    for (const [name, title] of [
      ['evidence', '新情境中的观察依据'],
      ['draft', '带约束的改进建议'],
      ['measure', '能执行的验证方法'],
    ])
      if (!entry[name]?.trim()) {
        error('请先补充' + title + '。')
        const el = document.getElementById('out-' + name)
        el.focus({ preventScroll: true })
        el.scrollIntoView({ block: 'center' })
        return
      }
    const { history, when, ...record } = entry
    const last = history?.[0]
    const changed =
      !last ||
      ['draft', 'measure', 'observed', 'choice', 'evidence', 'revision'].some((k) => record[k] !== last[k])
    write({
      passed: true,
      history: changed ? [{ ...record, when: Date.now() }, ...(history || [])].slice(0, 25) : history,
    })
    error('')
    see(true)
    notify('本课练习已记录，可在「我的学习」中复盘。')
  }
  const next = unit.id + 1
  return (
    <>
      <p className="ds-prompt">{unit.challenge}</p>
      {(entry.observed?.trim() || entry.choice != null) && (
        <div className="ds-starting-point">
          <div className="ds-between">
            <b>
              回看开始时的判断
              {entry.choice != null ? ' · ' + ['倾向 A', '倾向 B', '取决于场景'][entry.choice] : ''}
            </b>
            <button type="button" className="ds-link" onClick={() => jump('look')}>
              再看原例
            </button>
          </div>
          {entry.observed && <p>{entry.observed}</p>}
          <span className="ds-muted ds-small">条件已经改变。哪些观察仍然适用？哪些推论需要重新验证？</span>
        </div>
      )}
      <FieldFor
        entry={entry}
        write={write}
        id="out-evidence"
        name="evidence"
        title="新情境中的观察依据"
        rows={3}
        placeholder="指出具体元素、数据或状态。区分能直接看到的事实和待验证的影响。"
      />
      <FieldFor
        entry={entry}
        write={write}
        id="out-draft"
        name="draft"
        title="给 Codex 的修改要求"
        rows={4}
        placeholder="为谁解决哪个问题？明确要改的组件、要保留的功能，以及这样取舍的代价。"
      />
      <FieldFor
        entry={entry}
        write={write}
        id="out-measure"
        name="measure"
        title="如何判断改动有效"
        rows={3}
        placeholder="写出测试数据、环境和预期表现。还需要找谁确认？"
      />
      {err && (
        <p className="ds-error" role="alert">
          {err}
        </p>
      )}
      <div className="ds-between ds-controls">
        <button type="button" className="ds-btn primary" onClick={submit}>
          <Check size={17} />
          {entry.passed ? '保存本次修订' : '保存练习并完成本课'}
        </button>
        <button type="button" className="ds-link" aria-expanded={shown} onClick={() => see(!shown)}>
          {shown ? '收起参考' : '先看参考与验收'}
        </button>
      </div>
      <p className="ds-muted ds-small">完成记录表示填写了三项内容。判断是否成立，需要对照证据自行复核。</p>
      {shown && (
        <div className="ds-self-review">
          <h3>一种可行的写法</h3>
          <p>{unit.example}</p>
          <CheckList items={unit.checks} />
          <FieldFor
            entry={entry}
            write={write}
            name="revision"
            title="复盘记录"
            help="你和参考方案的分歧来自哪些假设？什么证据会让你改主意？"
          />
          <ExportBar
            name={unit.title}
            value={[
              '# ' + unit.title,
              unit.challenge,
              '观察与依据',
              entry.evidence || '待补充',
              '修改要求',
              entry.draft || '待补充',
              '验收安排',
              entry.measure || '待补充',
              entry.revision,
            ]
              .filter(Boolean)
              .join('\n\n')}
          />
        </div>
      )}
      {entry.history?.length > 0 && (
        <details className="ds-prior" onToggle={(e) => remember(e.currentTarget.open)}>
          <summary>历次提交 · {entry.history.length} 份</summary>
          {history &&
            entry.history.map((v, i) => (
              <div key={v.when}>
                <b>{new Date(v.when).toLocaleString('zh-CN')}</b>
                {v.observed && <p>最初的判断　{v.observed}</p>}
                <p>{v.evidence}</p>
                <p>{v.draft}</p>
                <p>{v.measure}</p>
                <p>{v.revision}</p>
              </div>
            ))}
        </details>
      )}
      {entry.passed && (
        <Link className="ds-next" to={next <= 60 ? lessonUrl(next) : '/practice'}>
          <BookOpen size={18} />
          {next <= 60 ? '下一课 · ' + unitById(next).title : '进入独立案例训练'}
        </Link>
      )}
    </>
  )
}

function FurtherWork({ id }) {
  const design = studies.map((s, i) => ({ ...s, num: i + 1 })).filter((s) => s.related.includes(id))
  const code = audits.map((s, i) => ({ ...s, num: i + 1 })).filter((s) => s.related.includes(id))
  return (
    <>
      {design.map((s) => (
        <Link key={s.num} className="ds-unit-link" to={'/lab/research?item=' + s.num}>
          <LibraryBig size={18} />
          <div>
            <b>
              {s.name} · {s.label}
            </b>
            <p>{s.title}</p>
          </div>
        </Link>
      ))}
      {code.map((s) => (
        <Link key={s.num} className="ds-unit-link" to={'/lab/audit?item=' + s.num}>
          <FileCode size={18} />
          <div>
            <b>评审 AI 改稿 · {s.label}</b>
            <p>{s.page}</p>
          </div>
        </Link>
      ))}
      {id === 54 && (
        <Link className="ds-unit-link" to="/review">
          <ScanEye size={18} />
          <div>
            <b>用自己的截图做首点测试</b>
            <p>在项目评审里导入图片，选择「首点测试」。框出合理入口，对照两种分母下的命中率。</p>
          </div>
        </Link>
      )}
      {id >= 41 && id <= 45 && (
        <Link className="ds-unit-link" to="/lab/mood">
          <SlidersHorizontal size={18} />
          <div>
            <b>同一份内容的七种风格</b>
            <p>先猜设计意图，再单独替换字体、用色或文案，检验直觉。</p>
          </div>
        </Link>
      )}
    </>
  )
}
function Connections({ unit }) {
  const related = briefs.filter((b) => b.units.includes(unit.id))
  const paths = tracks.filter((t) => t.steps.some(([p]) => p === lessonUrl(unit.id)))
  return (
    <>
      {unit.prerequisite && (
        <>
          <h3>前置知识</h3>
          <UnitLink id={unit.prerequisite[0]} why={unit.prerequisite[1]} />
        </>
      )}
      <h3>还能用在哪里</h3>
      {unit.connects.map(([id, why]) => (
        <UnitLink key={id} id={id} why={why} />
      ))}
      <h3>用陌生问题检验判断</h3>
      {related.map((b) => (
        <Link key={b.id} className="ds-unit-link" to={'/practice/' + b.id}>
          <ClipboardCheck size={17} />
          <div>
            <b>
              {products[b.product][0]} · {b.title}
            </b>
            <p>{b.prompt}</p>
          </div>
        </Link>
      ))}
      {paths.map((t) => (
        <Link key={t.id} className="ds-unit-link" to={'/paths/' + t.id}>
          <Workflow size={17} />
          <div>
            <b>项目路线 · {t.title}</b>
            <p>{t.output}</p>
          </div>
        </Link>
      ))}
      <h3>依据与延伸阅读</h3>
      <p className="ds-muted">
        以下资料支持相应的原理或规则。示例中的业务数据、样本和参数供练习，各题的产品快照和计价条件可以不同。
      </p>
      <ul className="ds-refs">
        {unit.references.map((r, i) => {
          const ref = reference(r)
          return (
            <li key={i}>
              <small>{ref.type}</small>
              <External href={ref.url}>{ref.title}</External>
              <p>{ref.scope}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}
function ReadingProgress({ uid, part, setActive }) {
  useLayoutEffect(() => {
    const key = 'studio.pos.' + uid
    let alive = true
    let frame
    const update = () => {
      const visible = parts
        .filter(([s]) => document.getElementById('part-' + s)?.getBoundingClientRect().top <= 150)
        .at(-1)
      const name = visible?.[0] ?? 'look'
      setActive(name)
      try {
        sessionStorage.setItem(
          key,
          JSON.stringify([
            name,
            Math.round(document.getElementById('part-' + name).getBoundingClientRect().top),
            window.scrollY,
          ])
        )
      } catch {}
    }
    const scroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    let pos
    try {
      pos = JSON.parse(sessionStorage.getItem(key))
    } catch {}
    // A tap on an anchor or a deliberate scroll wins over delayed position recovery.
    const events = ['pointerdown', 'wheel', 'touchstart', 'keydown']
    const listen = () => {
      update()
      window.addEventListener('scroll', scroll, { passive: true })
    }
    const cancel = () => {
      clearTimeout(t)
      stop()
      listen()
    }
    const stop = () => events.forEach((name) => window.removeEventListener(name, cancel, true))
    const restore = () => {
      stop()
      if (!alive) return
      if (parts.some(([id]) => part === id)) jump(part)
      else if (pos && pos[2] > 90) {
        const el = document.getElementById('part-' + pos[0])
        if (el) window.scrollBy(0, el.getBoundingClientRect().top - pos[1])
      }
      listen()
    }
    const t = setTimeout(restore, 110)
    events.forEach((name) => window.addEventListener(name, cancel, { passive: true, capture: true }))
    return () => {
      alive = false
      stop()
      window.removeEventListener('scroll', scroll)
      clearTimeout(t)
      cancelAnimationFrame(frame)
    }
  }, [uid, part])
  return null
}
export default function Study({ id }) {
  const u = unitById(id)
  const index = moduleId(id)
  const { study, setStudy, open, focus, toggleFocus, jumpBack, from } = useStudy()
  const [entry, write] = useRecord('course', id)
  const [active, setActive] = useState('look'),
    [marks, showMarks] = useState(false)
  const { db } = useLearning()
  const old = oldToNew.indexOf(id)
  const location = useLocation()
  const part = new URLSearchParams(location.search).get('part')
  useEffect(() => {
    setStudy((prev) => (prev.last === id ? prev : { ...prev, last: id }))
    if (!entry.seen) write({ seen: true })
  }, [id])
  const exposed = entry.analysis || marks
  function reveal() {
    if (marks) showMarks(false)
    write({ analysis: !exposed })
  }
  const supplemental = worksheetFor[id]
  return (
    <div className="ds-studio">
      <ReadingProgress uid={id} part={part} setActive={setActive} />
      <aside className="ds-sidebar">
        <Outline current={id} />
      </aside>
      <article className="ds-lesson">
        {jumpBack && (
          <Link className="ds-backlink" to={jumpBack.to} onClick={() => from(null)}>
            <Undo2 size={15} />
            {jumpBack.name}
          </Link>
        )}
        <div className="ds-between ds-crumbline">
          <div className="ds-crumb">
            <button aria-label="打开课程目录" onClick={() => open({ type: 'menu' })}>
              <PanelLeft size={17} />
              <span>课程目录</span>
            </button>
            <ChevronRight size={14} />
            <span>{modules[index][0]}</span>
            <ChevronRight size={14} />
            <b>第 {pad(id)} 课</b>
          </div>
          <div className="ds-lesson-tools">
            <IconButton label="阅读设置" onClick={() => open({ type: 'reading' })}>
              <span className="ds-aa">Aa</span>
            </IconButton>
            <Save area="course" id={id} short />
            <IconButton
              label="课堂笔记"
              className="ds-note-short"
              onClick={() => open({ type: 'note', uid: id })}
            >
              <NotebookPen size={17} />
            </IconButton>
            <IconButton
              className="ds-focus-toggle"
              label={focus ? '退出专注阅读' : '专注阅读'}
              onClick={() => toggleFocus(!focus)}
            >
              {focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </IconButton>
          </div>
        </div>
        <h1>{u.title}</h1>
        <p className="ds-lead">{u.goal}</p>
        {old >= 0 && db.notes[old]?.trim() && (
          <details className="ds-migrated">
            <summary>你在相关旧课中写过一份笔记</summary>
            <p>{db.notes[old]}</p>
            <Link to={'/lesson/' + old}>回顾原练习</Link>
          </details>
        )}
        <OnThisPage current={active} setActive={setActive} small />
        <section id="part-look" className="ds-section ds-look">
          <Heading index={0} />
          <p className="ds-task-question">{u.question}</p>
          <Compare
            unit={u}
            stress={!!entry.stress}
            change={(v) => write({ stress: v })}
            marks={marks}
            analyze={() => showMarks(!marks)}
          />
          <div className="ds-insight">
            <div className="ds-between ds-choice-line">
              <label htmlFor="ds-first">
                <PenLine size={16} />
                记录你的第一印象
              </label>
              <div className="ds-stance" role="group" aria-label="初步倾向">
                {['倾向 A', '倾向 B', '取决于场景'].map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={entry.choice === i}
                    onClick={() => write({ choice: entry.choice === i ? undefined : i })}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="ds-answer">
              <textarea
                id="ds-first"
                className="ds-input"
                rows={entry.observed?.length > 48 ? 3 : 1}
                placeholder={
                  entry.choice === 2
                    ? '哪些约束变化会让你改选另一版？'
                    : id === 1
                      ? '我先看到了…，因为…'
                      : '先描述看见了什么，再写可能的原因…'
                }
                value={entry.observed || ''}
                onChange={(e) => write({ observed: e.target.value })}
              />
              <button className="ds-btn primary" type="button" aria-expanded={!!exposed} onClick={reveal}>
                {exposed ? '收起分析' : '查看设计分析'}
              </button>
            </div>
          </div>
          {exposed && (
            <div className="ds-reveal-box">
              <div className="ds-info">
                <Lightbulb size={18} />
                <span>{u.change}</span>
              </div>
              {u.findings.map((f, i) => (
                <div className={entry.choice === i ? 'ds-voted' : ''} key={i}>
                  <b>
                    {i ? '方案 B' : '方案 A'}
                    {entry.choice === i && <small>你的初选</small>}
                  </b>
                  <p>
                    <Gloss>{f}</Gloss>
                  </p>
                </div>
              ))}
              <div>
                <b>换个条件</b>
                <p>{u.counter}</p>
                <button
                  className="ds-link"
                  onClick={() => {
                    write({ stress: !entry.stress })
                    jump('look')
                  }}
                >
                  <FlaskConical size={16} />
                  {entry.stress ? '切回常规情境' : '查看边界情境'}
                </button>
              </div>
            </div>
          )}
        </section>
        <section id="part-reason" className="ds-section">
          <Heading index={1} />
          {u.theory.map(([title, p], i) => (
            <div key={i}>
              <h3>{title}</h3>
              <p>
                <Gloss>{p}</Gloss>
              </p>
            </div>
          ))}
        </section>
        <section id="part-language" className="ds-section">
          <Heading index={2} />
          <Language unit={u} />
        </section>
        <section id="part-implement" className="ds-section">
          <Heading index={3} />
          <p>
            <Gloss>{u.engineering}</Gloss>
          </p>
          <CodeBlock code={u.code} />
          <span className="ds-muted ds-small">
            局部实现示例。按目标平台、状态和数据契约调整，不包含整个页面依赖。
          </span>
          <div className="ds-extras">
            <Link className="ds-unit-link" to={'/lab/' + supplemental}>
              <FlaskConical size={18} />
              <div>
                <b>关联实验 · {lessons[supplemental].cn}</b>
                <p>{lessons[supplemental].question}</p>
              </div>
            </Link>
            {id === 1 || id === 7 || id === 30 ? (
              <Link className="ds-unit-link" to="/lab/list">
                <Layers size={18} />
                <div>
                  <b>机构列表设计推演</b>
                  <p>改变房型、字段、间距、预算和屏宽，检查不同用户的取舍。</p>
                </div>
              </Link>
            ) : null}
            <FurtherWork id={id} />
          </div>
        </section>
        <section id="part-apply" className="ds-section">
          <Heading index={4} />
          <Submission unit={u} entry={entry} write={write} />
        </section>
        <section id="part-more" className="ds-section">
          <Heading index={5} />
          <Connections unit={u} />
        </section>
        <div className="ds-between ds-lesson-foot">
          {id > 1 && (
            <Link className="ds-btn" to={lessonUrl(id - 1)}>
              上一课
            </Link>
          )}
          <button type="button" className="ds-link" onClick={() => window.scrollTo(0, 0)}>
            回到课首
          </button>
          <Link className="ds-btn" to={id === 60 ? '/practice' : lessonUrl(id + 1)}>
            {id === 60 ? '案例训练' : '下一课'}
          </Link>
        </div>
      </article>
      <RelatedAside unit={u} current={active} setActive={setActive} />
    </div>
  )
}
