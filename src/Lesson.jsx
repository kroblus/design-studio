import { Link, useNavigate } from 'react-router-dom'
import React, { useState } from 'react'
import {
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Eye,
  Users,
  Ruler,
  ExternalLink,
  RotateCcw,
  Lightbulb,
  Clock3,
} from 'lucide-react'
import { lessons, chapters, pad, sources, observations, related } from './content'
import { Scene, Tinker, demoDisclaimer } from './Scenes'
import './lesson.css'

function Related({ l }) {
  const terms = related.filter((t) => t.id === l.id)
  if (!terms.length) return null
  return (
    <div className="related">
      <h3>换个角度观察</h3>
      {terms.map((t) => (
        <details key={t.cn}>
          <summary>
            {t.cn} <small>{t.en}</small>
          </summary>
          <p>{t.definition}</p>
          <p>{t.tip}</p>
        </details>
      ))}
    </div>
  )
}
function Sources({ l }) {
  return (
    <details className="source-note">
      <summary>依据与延伸阅读</summary>
      <p>案例中的业务和数值仅用于实验，分析是基于情境的设计判断。以下资料可用于核对适用范围。</p>
      {l.refs.map((k) => {
        const [tag, name, url, note] = sources[k]
        return (
          <div key={k}>
            <small>{tag}</small>
            <a href={url} target="_blank" rel="noreferrer">
              {name} <ExternalLink size={14} />
            </a>
            <p>{note}</p>
          </div>
        )
      })}
    </details>
  )
}
function Compare({ l, choice, choose }) {
  const [side, view] = useState(choice ?? 0)
  const start = React.useRef(null)
  function finishSwipe(e) {
    const p = start.current
    start.current = null
    if (!p || !e.changedTouches[0] || !matchMedia('(max-width:700px)').matches) return
    const dx = e.changedTouches[0].clientX - p.clientX,
      dy = e.changedTouches[0].clientY - p.clientY
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) view(dx < 0 ? 1 : 0)
  }
  return (
    <>
      <div className="question">
        <h2>{l.question}</h2>
        <p>
          <span className="wide-hint">点选更符合任务的方案，再看看各自的取舍。</span>
          <span className="small-hint">左右滑动或切换 A、B，点选更合适的方案。</span>
        </p>
      </div>
      <div className="segments compare-switch">
        {['查看 A', '查看 B'].map((x, i) => (
          <button key={i} aria-pressed={side === i} onClick={() => view(i)}>
            {x}
          </button>
        ))}
      </div>
      <div
        className="compare"
        onTouchStart={(e) => {
          start.current = e.touches.length === 1 ? e.touches[0] : null
        }}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => {
          start.current = null
        }}
      >
        {[0, 1].map((i) => (
          <button
            key={i}
            aria-label={'选择方案 ' + (i ? 'B' : 'A')}
            className={'variant stage' + (i === side ? '' : ' other')}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
          >
            <div className="row spread">
              <b>选择方案 {i ? 'B' : 'A'}</b>
              <span>{choice === i && <Check size={14} />}</span>
            </div>
            <Scene lesson={l} side={i} />
          </button>
        ))}
      </div>
      <p className="case-note">{demoDisclaimer}　·　请比较页面，内部控件仅作展示</p>
      {choice != null && (
        <div className="reveal" aria-live="polite">
          <div className="row spread">
            <span className="signal">
              <Check size={17} />
              你选择了方案 {choice ? 'B' : 'A'}
            </span>
            <button className="textbtn" onClick={() => choose(null)}>
              <RotateCcw size={15} />
              重选
            </button>
          </div>
          <h2>
            {l.cn} <small>{l.en}</small>
          </h2>
          <p>{l.definition}</p>
          <div className="why-grid">
            <p>
              <b>方案 A</b>
              {l.a}
            </p>
            <p>
              <b>方案 B</b>
              {l.b}
            </p>
          </div>
          <div className="takeaway">
            <Lightbulb size={19} />
            <p>{l.edge}</p>
          </div>
        </div>
      )}
    </>
  )
}
function Write({ l, note, updateNote, notify }) {
  const [opened, set] = useState(false)
  const [flags, tick] = useState([])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(note)
      notify('已复制你的需求')
    } catch {
      notify('请在输入框中选中文字，手动复制')
    }
  }
  return (
    <div className="write">
      <h2>把判断写成改进需求</h2>
      <p>假设你在评审「{l.scene}」。脱离选项，向开发者说明具体要改哪里，为什么，以及怎样才算改好。</p>
      <details className="prompt">
        <summary>再看一眼两版页面</summary>
        <div className="compare stage">
          <Scene lesson={l} />
          <Scene lesson={l} side={1} />
        </div>
      </details>
      <label htmlFor="writing">你的表达</label>
      <textarea
        id="writing"
        rows={5}
        value={note}
        onChange={(e) => updateNote(e.target.value)}
        placeholder="我观察到……这可能让……请保留……尝试调整……改完后这样检查……"
      />
      <div className="row spread">
        <small>
          {note ? '草稿已记录在「我的学习」' : '写下至少一句需求即可完成本课，草稿自动保存在本机'}
        </small>
        {note.trim() && (
          <button onClick={copy} className="textbtn">
            <Copy size={15} />
            复制
          </button>
        )}
      </div>
      <div className="self-check">
        <b>读一遍自己的话，逐项检查</b>
        {[
          '写出了能在页面上指出来的现象',
          '交代了影响谁、影响什么任务',
          '说明了调整方向和需保留的内容',
          '留下了能实际执行的验收方法',
        ].map((s, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={flags.includes(i)}
              onChange={() => tick(flags.includes(i) ? flags.filter((f) => f !== i) : [...flags, i])}
            />
            {s}
          </label>
        ))}
      </div>
      <button className="btn outline" aria-expanded={opened} onClick={() => set(!opened)}>
        <BookOpen size={18} />
        {opened ? '收起参考' : '看看参考写法与验收方法'}
      </button>
      {opened && (
        <div className="reference">
          <h3>一种改法</h3>
          <p>
            {observations[l.id]}
            {l.tip}
          </p>
          <h3>验收时，区分三种证据</h3>
          {[
            [Ruler, '客观测量', l.measure],
            [Eye, '人工判断', l.judge],
            [Users, '用户验证', l.test],
          ].map(([I, title, text]) => (
            <div className="checktype" key={title}>
              <b>
                <I size={18} />
                {title}
              </b>
              <p>{text}</p>
            </div>
          ))}
          <p className="fineprint">
            尺寸符合只说明该项达标。行为测试应找接近目标的用户，在同等难度的任务下比较两版，交替呈现顺序。小样本只能帮助发现问题。
          </p>
        </div>
      )}
    </div>
  )
}
export default function Lesson({ db, update, notify, param }) {
  const l = lessons[param],
    id = l.id
  const step = db.step[id] ?? 0,
    choice = db.choices[id],
    note = db.notes[id] || '',
    bookmarked = db.stars.includes(id)
  const choose = (i) => {
    update({ choices: { ...db.choices, [id]: i } })
    if (i != null)
      setTimeout(
        () =>
          document.querySelector('.reveal')?.scrollIntoView({
            block: 'nearest',
            behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
          }),
        70
      )
  }
  function go(n) {
    if (n > 0 && choice == null) {
      notify('先点选方案 A 或 B，再继续实验')
      return
    }
    update({ step: { ...db.step, [id]: n } })
    window.scrollTo({ top: 0 })
  }
  const navigate = useNavigate()
  function finish() {
    if (!note.trim() && !db.completed.includes(id)) {
      notify('先用自己的话写一句改进需求，草稿会自动保存。')
      document.getElementById('writing')?.focus()
      return
    }
    update({ completed: [...new Set([...db.completed, id])], step: { ...db.step, [id]: 0 } })
    notify('已完成「' + l.title + '」')
    navigate(id === 17 ? '/practice' : id % 3 === 2 ? '/chapter/' + (l.chapter + 1) : '/lesson/' + (id + 1))
  }
  return (
    <div className="wrap subpage slim lesson">
      <div className="row spread wrapline">
        <Link className="back" to={'/chapter/' + l.chapter}>
          第 {pad(l.chapter + 1)} 章　{chapters[l.chapter][0]}
        </Link>
        <button
          aria-pressed={bookmarked}
          className="textbtn"
          onClick={() => {
            update({ stars: bookmarked ? db.stars.filter((x) => x !== id) : [...db.stars, id] })
            notify(bookmarked ? '已取消收藏' : '已收藏到「我的学习」')
          }}
        >
          <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
          {bookmarked ? '已收藏' : '收藏'}
        </button>
      </div>
      <div className="lesson-head">
        <h1>{l.title}</h1>
        <div className="row meta">
          <span>第 {(id % 3) + 1} / 3 课</span>
          <Clock3 size={15} />约 {l.min} 分钟
        </div>
      </div>
      <nav className="steps" aria-label="本课步骤">
        {['对比观察', '动手实验', '独立表达'].map((s, i) => (
          <button key={s} aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}>
            <span>0{i + 1}</span>
            {s}
          </button>
        ))}
      </nav>
      {step === 0 ? (
        <Compare {...{ l, choice, choose }} />
      ) : step === 1 ? (
        <>
          <Tinker lesson={l} db={db} update={update} />
          <div className="takeaway">
            <Lightbulb size={20} />
            <p>
              <b>{l.cn}　</b>
              {l.edge}
            </p>
          </div>
          {l.chapter === 5 && (
            <Link className="textbtn" to="/lab/style">
              深入风格与情感专题
            </Link>
          )}
        </>
      ) : (
        <Write {...{ l, note, notify }} updateNote={(v) => update({ notes: { ...db.notes, [id]: v } })} />
      )}
      {step === 1 && <Related l={l} />}
      {choice != null && <Sources l={l} />}
      <div className="row spread lesson-actions wrapline">
        {step > 0 ? (
          <button className="textbtn" onClick={() => go(step - 1)}>
            上一步
          </button>
        ) : (
          <span />
        )}
        {choice != null && (
          <button className="btn primary" onClick={() => (step === 2 ? finish() : go(step + 1))}>
            {
              [
                '动手实验',
                '练习表达',
                id === 17 ? '完成并进入诊断' : id % 3 === 2 ? '完成并进入下一章' : '完成并进入下一课',
              ][step]
            }
          </button>
        )}
      </div>
    </div>
  )
}
